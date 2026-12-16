# Catalogue harvester

`harvest.mjs` builds the `src/data/catalog/harvested/*.ts` presets from public
Shopify `/products.json` feeds. It reads `sources.json`, checks each source's
`robots.txt` before it downloads products, filters to real outdoor gear with a
source link and a weight in grams, removes brand + model duplicates against the
existing catalogue and earlier sources, and writes preset files in the existing
`CatalogItem` format.

## Run

```bash
node scripts/catalog-harvester/harvest.mjs
node scripts/catalog-harvester/harvest.mjs --cache /tmp/catalog-cache
node scripts/catalog-harvester/validate.mjs
npm run build
```

`--cache <dir>` reuses downloaded feed JSON files from an earlier run. It still
checks `robots.txt` for every source on each run. The script uses a descriptive
user agent, waits 250 ms between page requests, stores no product images, and
records the result of each run in `report.json`.

## Source policy and terms

- Every source in `sources.json` records its domain, product feed, terms page
  (`termsUrl`), a `termsNote` with the `robots.txt` check date, the weight mode,
  category mapping, and skip rules.
- A source is used only when its `robots.txt` allows `/products.json` for
  `User-agent: *`. All 153 enabled sources allowed the feed when checked on
  2026-12-16. The run report stores `robotsStatus` and `robotsAllowed` for each
  source.
- Product data stays on the linked product page and store terms apply. The
  catalogue stores only name, brand, model, category, activity tags, listed
  weight, a short weight note, a type label, and the product URL.
- Sources checked but not added were rejected because weights looked like
  shipping weights or were missing, or because the store refused the feed.
  Screening checked 455 candidate domains. Feeds that returned HTTP 403 or 429
  were not retried with workarounds: ortovox.com, hanwag.com, vivobarefoot.com,
  teva.com, inov-8.com, msrgear.com, thermarest.com, fjallraven.com,
  wrightsock.com, riteintherain.com, kelty.com, rticoutdoors.com, ledlenser.com,
  armytek.com, sofirnlight.com, revelatedesigns.com, modernbike.com,
  jensonusa.com, skis.com, buckmans.com, alpineshop.com, sunnysports.com,
  rockandsnow.com, summithut.com, mec.ca, hammockgear.com, dutchwaregear.com,
  outdoorgearexchange.com, coastportland.com (HTTP 429), nitecoreoutdoor.com,
  skilhunt.com, pelican.com, eagletac.com, firstaidstore.com,
  firstaidcanada.com, firstaidworld.com, tractoptics.com, octaneone.com and
  ridenow.com. Silca was dropped after review because its variant weights were
  shipping increments, and Redfora and Meindl USA were dropped for the same
  reason. Brunton returned HTTP 429 in the previous round; its feed worked
  this round and is included. No source in `sources.json` blocked the
  harvester this round.

## Weight modes

- `variant`: uses the first positive Shopify variant `grams` value. Used only
  for brand stores where variant weights matched real product weights.
- `body`: reads an explicit weight from the product description with
  `weights.mjs`. Used where Shopify variant grams looked like shipping or
  packaging weights, or where the description has clearer published weights.

Weights are listed values, not measured values. Size, colour, and included
items can change the number on the product page. Every harvested item has a
`weightNote` that says where the weight came from.

## Filters and category rules

- Skips consumables by title: sunscreen, lip care, insect repellent, sanitizer,
  toothpaste, wipes, chalk (but not chalk bags, pots, or buckets), fuel, gas,
  lighters, matches, gauze, and similar. Bundles are skipped. Each source can add
  its own `skipTitle` regexes, `requireTitle` regexes, `titleCategories` rules,
  `stripModel` rules, `skipWeightValues` placeholder values, and `minGrams`
  floor.
- Products must map through `sources.json` `titleCategories` or
  `typeCategories`, or through the keyword rules in `classify.mjs`, and the
  weight must fit `CATEGORY_LIMITS`. Listings whose weight is stated per piece
  while the title sells a pack are skipped as ambiguous weights.
- Colourways of one model merge into one base model. The entry from the trusted
  source wins the weight, and all known colours go in the `Colours`
  specification and weight note. Sources marked `newThisRound` merge colourways
  even when listed weights differ; earlier sources merge colourways only when
  the listed weights are equal.
- Dedupe key is normalised `brand|model` (lowercase, accents and punctuation
  removed, `&` becomes `and`). Existing catalogue items win. Sources run in the
  order listed in `sources.json`, with brand-direct stores before the Garage
  Grown Gear shop. Duplicate listings are skipped.
- A verified item stays even if it is sold out on the product page. Items with
  no real source or no usable weight are skipped.

## Adding a source

1. Check the store's `robots.txt` and terms page. Confirm `/products.json` is
   allowed for `User-agent: *` and that normal catalogue use fits the terms.
2. Add an entry to `sources.json` with `id`, `name`, `domain`, `termsUrl`, a
   `termsNote` with the check date, `weightMode` (`body` or `variant`), brand
   mode, `typeCategories`, `unmappedTypes`, and any `skipTitle` rules.
3. Run the harvester with `--cache` and inspect sample items per category.
4. Run `validate.mjs` and `npm run build`, then commit the generated
   `src/data/catalog/harvested/` files with `sources.json` and `report.json`.

## Harvested sources (checked 2026-12-16)

| Source | Domain | Weight mode | Items kept | Terms |
| --- | --- | --- | ---: | --- |
| Zpacks | zpacks.com | variant | 243 | [Terms](https://zpacks.com/policies/terms-of-service) |
| Hyperlite Mountain Gear | hyperlitemountaingear.com | variant | 84 | [Terms](https://hyperlitemountaingear.com/policies/terms-of-service) |
| Big Agnes | bigagnes.com | variant | 125 | [Terms](https://bigagnes.com/policies/terms-of-service) |
| Sea to Summit | seatosummit.com | body | 29 | [Terms](https://seatosummit.com/policies/terms-of-service) |
| Durston | durstongear.com | body | 7 | [Terms](https://durstongear.com/policies/terms-of-service) |
| Gossamer Gear | gossamergear.com | body | 10 | [Terms](https://gossamergear.com/policies/terms-of-service) |
| Katabatic Gear | katabaticgear.com | variant | 29 | [Terms](https://katabaticgear.com/policies/terms-of-service) |
| TOAKS | toaksoutdoor.com | body | 84 | [Terms](https://toaksoutdoor.com/policies/terms-of-service) |
| Six Moon Designs | sixmoondesigns.com | body | 33 | [Terms](https://sixmoondesigns.com/policies/terms-of-service) |
| Outdoor Vitals | outdoorvitals.com | body | 91 | [Terms](https://outdoorvitals.com/policies/terms-of-service) |
| HydraPak | hydrapak.com | variant | 65 | [Terms](https://hydrapak.com/policies/terms-of-service) |
| DMM | dmmwales.com | variant | 174 | [Terms](https://dmmwales.com/policies/terms-of-service) |
| Benchmade | benchmade.com | variant | 225 | [Terms](https://benchmade.com/policies/terms-of-service) |
| Leatherman | leatherman.com | variant | 46 | [Terms](https://leatherman.com/policies/terms-of-service) |
| Morakniv | morakniv.se | variant | 133 | [Terms](https://morakniv.se/policies/terms-of-service) |
| GSI Outdoors | gsioutdoors.com | variant | 282 | [Terms](https://gsioutdoors.com/policies/terms-of-service) |
| Decathlon | decathlon.com | variant | 493 | [Terms](https://decathlon.com/policies/terms-of-service) |
| Cotopaxi | cotopaxi.com | body | 62 | [Terms](https://cotopaxi.com/policies/terms-of-service) |
| Darn Tough | darntough.com | variant | 290 | [Terms](https://darntough.com/policies/terms-of-service) |
| Minus33 | minus33.com | body | 66 | [Terms](https://minus33.com/policies/terms-of-service) |
| Farm to Feet | farmtofeet.com | variant | 108 | [Terms](https://farmtofeet.com/policies/terms-of-service) |
| Woolx | woolx.com | variant | 265 | [Terms](https://woolx.com/policies/terms-of-service) |
| Ibex | ibex.com | variant | 86 | [Terms](https://ibex.com/policies/terms-of-service) |
| Voormi | voormi.com | variant | 68 | [Terms](https://voormi.com/policies/terms-of-service) |
| Helinox | helinox.com | variant | 64 | [Terms](https://helinox.com/policies/terms-of-service) |
| Goal Zero | goalzero.com | body | 188 | [Terms](https://goalzero.com/policies/terms-of-service) |
| Fire Maple | firemaplegear.com | variant | 116 | [Terms](https://firemaplegear.com/policies/terms-of-service) |
| Matador | matadorup.com | variant | 33 | [Terms](https://matadorup.com/policies/terms-of-service) |
| Rumpl | rumpl.com | variant | 23 | [Terms](https://rumpl.com/policies/terms-of-service) |
| Shamma Sandals | shammasandals.com | variant | 13 | [Terms](https://shammasandals.com/policies/terms-of-service) |
| Vapur | vapur.us | variant | 9 | [Terms](https://vapur.us/policies/terms-of-service) |
| Atom Packs | atompacks.co.uk | body | 15 | [Terms](https://atompacks.co.uk/policies/terms-of-service) |
| Pa'lante Packs | palantepacks.com | body | 17 | [Terms](https://palantepacks.com/policies/terms-of-service) |
| Nashville Pack | nashvillepack.com | body | 13 | [Terms](https://nashvillepack.com/policies/terms-of-service) |
| Restrap | restrap.com | body | 58 | [Terms](https://restrap.com/policies/terms-of-service) |
| Wolf Tooth | wolftoothcomponents.com | body | 108 | [Terms](https://wolftoothcomponents.com/policies/terms-of-service) |
| OneUp Components | oneupcomponents.com | body | 8 | [Terms](https://oneupcomponents.com/policies/terms-of-service) |
| Rogue Panda | roguepanda.com | variant | 44 | [Terms](https://roguepanda.com/policies/terms-of-service) |
| Hilltop Packs | hilltoppacks.com | body | 91 | [Terms](https://hilltoppacks.com/policies/terms-of-service) |
| Chicken Tramper Gear | chickentrampergear.com | body | 9 | [Terms](https://chickentrampergear.com/policies/terms-of-service) |
| Garage Grown Gear | garagegrowngear.com | body | 710 | [Terms](https://garagegrowngear.com/policies/terms-of-service) |
| Brunton | brunton.com | variant | 64 | [Terms](https://brunton.com/policies/terms-of-service) |
| Sun Company | suncompany.com | variant | 58 | [Terms](https://suncompany.com/policies/terms-of-service) |
| Cammenga | cammenga.com | variant | 6 | [Terms](https://cammenga.com/policies/terms-of-service) |
| Adventure Medical Kits | adventuremedicalkits.com | variant | 44 | [Terms](https://adventuremedicalkits.com/policies/terms-of-service) |
| MyMedic | mymedic.com | variant | 38 | [Terms](https://mymedic.com/policies/terms-of-service) |
| Coghlan's | coghlans.com | variant | 216 | [Terms](https://coghlans.com/policies/terms-of-service) |
| Nitecore Store | nitecorestore.com | body | 107 | [Terms](https://nitecorestore.com/policies/terms-of-service) |
| LifeStraw | lifestraw.com | variant | 52 | [Terms](https://lifestraw.com/policies/terms-of-service) |
| Hiplok | hiplok.com | variant | 62 | [Terms](https://hiplok.com/policies/terms-of-service) |
| Outdoor Research | outdoorresearch.com | variant | 223 | [Terms](https://outdoorresearch.com/policies/terms-of-service) |
| Montane | montane.com | variant | 374 | [Terms](https://montane.com/policies/terms-of-service) |
| Xero Shoes | xeroshoes.com | variant | 113 | [Terms](https://xeroshoes.com/policies/terms-of-service) |
| Bedrock Sandals | bedrocksandals.com | variant | 11 | [Terms](https://bedrocksandals.com/policies/terms-of-service) |
| Metolius | metoliusclimbing.com | variant | 155 | [Terms](https://metoliusclimbing.com/policies/terms-of-service) |
| Grivel | grivel.com | variant | 155 | [Terms](https://grivel.com/policies/terms-of-service) |
| Blue Ice | blueice.com | variant | 131 | [Terms](https://blueice.com/policies/terms-of-service) |
| Klymit | klymit.com | variant | 28 | [Terms](https://klymit.com/policies/terms-of-service) |
| Grand Trunk | grandtrunk.com | body | 38 | [Terms](https://grandtrunk.com/policies/terms-of-service) |
| ENO | eaglesnestoutfittersinc.com | variant | 52 | [Terms](https://eaglesnestoutfittersinc.com/policies/terms-of-service) |
| Campingmoon | campingmoon.com | variant | 264 | [Terms](https://campingmoon.com/policies/terms-of-service) |
| GORUCK | goruck.com | variant | 204 | [Terms](https://goruck.com/policies/terms-of-service) |
| Hazard 4 | hazard4.com | variant | 112 | [Terms](https://hazard4.com/policies/terms-of-service) |
| BioLite | bioliteenergy.com | variant | 35 | [Terms](https://bioliteenergy.com/policies/terms-of-service) |
| LuminAID | luminaid.com | variant | 27 | [Terms](https://luminaid.com/policies/terms-of-service) |
| Silva | silva.se | variant | 179 | [Terms](https://silva.se/policies/terms-of-service) |
| Black Diamond | blackdiamondequipment.com | variant | 872 | [Terms](https://blackdiamondequipment.com/policies/terms-of-service) |
| LightHeart Gear | lightheartgear.com | variant | 86 | [Terms](https://lightheartgear.com/policies/terms-of-service) |
| Gear Aid | gearaid.com | variant | 17 | [Terms](https://gearaid.com/policies/terms-of-service) |
| First Aid Only | firstaidonly.com | variant | 276 | [Terms](https://firstaidonly.com/policies/terms-of-service) |
| Wildbounds | wildbounds.com | body | 1,126 | [Terms](https://wildbounds.com/policies/terms-of-service) |
| Campmor | campmor.com | body | 1,302 | [Terms](https://www.campmor.com/policies/terms-of-service) |
| Stanley | stanley1913.com | variant | 166 | [Terms](https://stanley1913.com/policies/terms-of-service) |
| Avalanche Safety Solutions | avalanchesafety.ca | body | 98 | [Terms](https://avalanchesafety.ca/policies/terms-of-service) |
| Colorado Kayak Supply | coloradokayak.com | body | 88 | [Terms](https://coloradokayak.com/policies/terms-of-service) |
| High Mountain Gear | highmtngear.com | variant | 32 | [Terms](https://highmtngear.com/policies/terms-of-service) |
| Kifaru | kifaru.net | variant | 122 | [Terms](https://kifaru.net/policies/terms-of-service) |
| Stone Glacier | stoneglacier.com | body | 93 | [Terms](https://stoneglacier.com/policies/terms-of-service) |
| Feathered Friends | featheredfriends.com | body | 639 | [Terms](https://featheredfriends.com/policies/terms-of-service) |
| Paria Outdoor Products | pariaoutdoorproducts.com | variant | 41 | [Terms](https://pariaoutdoorproducts.com/policies/terms-of-service) |
| Sierra Designs | sierradesigns.com | variant | 31 | [Terms](https://sierradesigns.com/policies/terms-of-service) |
| Mountainsmith | mountainsmith.com | variant | 59 | [Terms](https://mountainsmith.com/policies/terms-of-service) |
| Vargo Outdoors | vargooutdoors.com | variant | 74 | [Terms](https://vargooutdoors.com/policies/terms-of-service) |
| Cascade Mountain Tech | cascademountaintech.com | variant | 56 | [Terms](https://cascademountaintech.com/policies/terms-of-service) |
| Crazy Creek | crazycreek.com | variant | 18 | [Terms](https://crazycreek.com/policies/terms-of-service) |
| Ursack | ursack.com | body | 13 | [Terms](https://ursack.com/policies/terms-of-service) |
| BearVault | bearvault.com | variant | 5 | [Terms](https://bearvault.com/policies/terms-of-service) |
| Smelly Proof | smellyproof.com | variant | 12 | [Terms](https://smellyproof.com/policies/terms-of-service) |
| Aquamira | aquamira.com | variant | 12 | [Terms](https://aquamira.com/policies/terms-of-service) |
| Survive Outdoors Longer | surviveoutdoorslonger.com | variant | 39 | [Terms](https://surviveoutdoorslonger.com/policies/terms-of-service) |
| Kula Cloth | kulacloth.com | variant | 82 | [Terms](https://kulacloth.com/policies/terms-of-service) |
| Slowtide | slowtide.co | variant | 215 | [Terms](https://slowtide.co/policies/terms-of-service) |
| Dock & Bay | dockandbay.com | variant | 111 | [Terms](https://dockandbay.com/policies/terms-of-service) |
| Tesalate | tesalate.com | variant | 88 | [Terms](https://tesalate.com/policies/terms-of-service) |
| Maven | mavenbuilt.com | variant | 81 | [Terms](https://mavenbuilt.com/policies/terms-of-service) |
| Optics4Birding | optics4birding.com | body | 235 | [Terms](https://optics4birding.com/policies/terms-of-service) |
| Aquapac | aquapac.net | variant | 71 | [Terms](https://aquapac.net/policies/terms-of-service) |
| Nocs Provisions | nocsprovisions.com | variant | 14 | [Terms](https://nocsprovisions.com/policies/terms-of-service) |
| Davis Instruments | davisnet.com | variant | 38 | [Terms](https://davisnet.com/policies/terms-of-service) |
| Uniden | uniden.com | variant | 167 | [Terms](https://uniden.com/policies/terms-of-service) |
| Radioddity | radioddity.com | body | 364 | [Terms](https://radioddity.com/policies/terms-of-service) |
| Midland | midlandusa.com | variant | 116 | [Terms](https://midlandusa.com/policies/terms-of-service) |
| Wuben | wubenlight.com | variant | 25 | [Terms](https://wubenlight.com/policies/terms-of-service) |
| RovyVon | rovyvon.com | variant | 58 | [Terms](https://rovyvon.com/policies/terms-of-service) |
| Kogalla | kogalla.com | variant | 9 | [Terms](https://kogalla.com/policies/terms-of-service) |
| Exposure Lights | exposurelights.com | body | 17 | [Terms](https://exposurelights.com/policies/terms-of-service) |
| NiteRider | niterider.com | variant | 129 | [Terms](https://niterider.com/policies/terms-of-service) |
| Ledlenser | ledlenserusa.com | variant | 128 | [Terms](https://ledlenserusa.com/policies/terms-of-service) |
| Nextorch | nextorch.com | variant | 100 | [Terms](https://nextorch.com/policies/terms-of-service) |
| J2 LED Flashlights | j2ledflashlight.com | body | 151 | [Terms](https://j2ledflashlight.com/policies/terms-of-service) |
| JetBeam | jetbeamshop.com | body | 21 | [Terms](https://jetbeamshop.com/policies/terms-of-service) |
| Sofirn | us.sofirnlight.com | variant | 51 | [Terms](https://us.sofirnlight.com/policies/terms-of-service) |
| Speras | sperasflashlight.com | variant | 45 | [Terms](https://sperasflashlight.com/policies/terms-of-service) |
| SkyFire | shopskyfire.com | variant | 5 | [Terms](https://shopskyfire.com/policies/terms-of-service) |
| Dark Energy | darkenergy.com | variant | 14 | [Terms](https://darkenergy.com/policies/terms-of-service) |
| Pecron | pecron.com | variant | 11 | [Terms](https://pecron.com/policies/terms-of-service) |
| Celestron | celestron.com | body | 9 | [Terms](https://celestron.com/policies/terms-of-service) |
| Mike's Bikes | mikesbikes.com | body | 734 | [Terms](https://mikesbikes.com/policies/terms-of-service) |
| Kent Bicycles | kent.bike | body | 110 | [Terms](https://kent.bike/policies/terms-of-service) |
| State Bicycle Co. | statebicycle.com | variant | 11 | [Terms](https://statebicycle.com/policies/terms-of-service) |
| Pure Cycles | purecycles.com | variant | 163 | [Terms](https://purecycles.com/policies/terms-of-service) |
| Box Components | boxcomponents.com | variant | 199 | [Terms](https://boxcomponents.com/policies/terms-of-service) |
| Spank | spank-ind.com | variant | 91 | [Terms](https://spank-ind.com/policies/terms-of-service) |
| Cane Creek | canecreek.com | variant | 73 | [Terms](https://canecreek.com/policies/terms-of-service) |
| Tannus | tannusamerica.com | variant | 28 | [Terms](https://tannusamerica.com/policies/terms-of-service) |
| CushCore | cushcore.com | variant | 6 | [Terms](https://cushcore.com/policies/terms-of-service) |
| Huffy | huffy.com | variant | 130 | [Terms](https://huffy.com/policies/terms-of-service) |
| Retrospec | retrospec.com | variant | 15 | [Terms](https://retrospec.com/policies/terms-of-service) |
| GT Bicycles | gtbicycles.com | body | 33 | [Terms](https://gtbicycles.com/policies/terms-of-service) |
| ENGWE | engwe.com | body | 30 | [Terms](https://engwe.com/policies/terms-of-service) |
| Mongoose | mongoose.com | variant | 8 | [Terms](https://mongoose.com/policies/terms-of-service) |
| Rivendell | rivbike.com | body | 18 | [Terms](https://rivbike.com/policies/terms-of-service) |
| Velo Orange | velo-orange.com | body | 71 | [Terms](https://velo-orange.com/policies/terms-of-service) |
| King Cage | kingcage.com | variant | 23 | [Terms](https://kingcage.com/policies/terms-of-service) |
| Phil Wood | philwood.com | variant | 82 | [Terms](https://philwood.com/policies/terms-of-service) |
| Chris King | chrisking.com | variant | 140 | [Terms](https://chrisking.com/policies/terms-of-service) |
| Industry Nine | industrynine.com | variant | 1 | [Terms](https://industrynine.com/policies/terms-of-service) |
| Wheels Manufacturing | wheelsmfg.com | variant | 1,255 | [Terms](https://wheelsmfg.com/policies/terms-of-service) |
| Pedro's | pedros.com | variant | 181 | [Terms](https://pedros.com/policies/terms-of-service) |
| Chromag | chromagbikes.com | variant | 235 | [Terms](https://chromagbikes.com/policies/terms-of-service) |
| Crankbrothers | crankbrothers.com | variant | 152 | [Terms](https://crankbrothers.com/policies/terms-of-service) |
| Outer Shell | outershell.com | variant | 29 | [Terms](https://outershell.com/policies/terms-of-service) |
| Second Ascent | secondascent.com | body | 1,021 | [Terms](https://secondascent.com/policies/terms-of-service) |
| Neptune Mountaineering | neptunemountaineering.com | body | 928 | [Terms](https://neptunemountaineering.com/policies/terms-of-service) |
| Sports Basement | sportsbasement.com | body | 571 | [Terms](https://sportsbasement.com/policies/terms-of-service) |
| Outdoor Play | outdoorplay.com | body | 20 | [Terms](https://outdoorplay.com/policies/terms-of-service) |
| Worldwide Cyclery | worldwidecyclery.com | body | 197 | [Terms](https://worldwidecyclery.com/policies/terms-of-service) |
| Evo | evogear.com | variant | 53 | [Terms](https://evogear.com/policies/terms-of-service) |
| 686 | 686.com | variant | 219 | [Terms](https://686.com/policies/terms-of-service) |
| DUER | duer.com | variant | 13 | [Terms](https://duer.com/policies/terms-of-service) |
| Point6 | point6.com | variant | 86 | [Terms](https://point6.com/policies/terms-of-service) |
| ThirtyTwo | thirtytwo.com | variant | 8 | [Terms](https://thirtytwo.com/policies/terms-of-service) |
| Earth Runners | earthrunners.com | variant | 22 | [Terms](https://earthrunners.com/policies/terms-of-service) |

Totals: 153 sources, 21,953 items. The full feed, robots check date, and skip rules for each source are in `sources.json`. Exact run counts are in `report.json`.
