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
  `User-agent: *`. All 231 enabled sources allowed the feed when checked on
  2026-12-16. The run report stores `robotsStatus` and `robotsAllowed` for each
  source.
- Product data stays on the linked product page and store terms apply. The
  catalogue stores only name, brand, model, category, activity tags, listed
  weight, a short weight note, a type label, and the product URL.
-   Sources checked but not added are disabled in `sources.json` with their
  status and reason. Screening checked 455 candidate domains before this round
  and 296 more this round (216 fresh plus 80 retries, including
  coastportland.com). This round added 31 accepted sources and recorded 265
  rejected sources: 23 allowed feeds were rejected after review for missing,
  placeholder, or shipping weights, low usable yield, or out-of-scope products;
  40 feeds returned HTTP 403 (11 fresh, 29 on retry); 41 returned non-JSON HTTP
  200 (15 fresh, 26 on retry); 52 fresh feeds returned HTTP 404; 39 robots.txt
  checks returned HTTP 403 (24 fresh, 15 on retry); 27 robots.txt checks failed
  with a network TypeError; 12 returned HTTP 404; 6 terms pages returned HTTP
  404; 5 robots.txt checks timed out; 11 robots.txt files disallowed
  `/products.json` (6 fresh, 5 on retry); coastportland.com still returned HTTP
  429; the remaining feeds returned HTTP 400/500/410 or 530/400/406 robots
  checks. HTTP 403, 402, 429, and non-JSON responses were not bypassed. The 23
  allowed feeds dropped after review were adventurereadybrands.com,
  atkbindings.com, atomic.com, cedaero.com, dpsskis.com, duckworthco.com,
  jaxgoods.com, knollybikes.com, lightmyfire.com, lionenergy.com,
  mastgeneralstore.com, megabetaclimbing.com, naturehike.co.za,
  oldmanmountain.com, orangemud.com, oupes.com, probikeshop.com, skiwest.ca,
  solgear.com, ucogear.com, uswe.com, vtoman.com and xopoutdoors.com. Earlier
  blocked sources include ortovox.com, hanwag.com, vivobarefoot.com, teva.com,
  inov-8.com, msrgear.com, thermarest.com, fjallraven.com, wrightsock.com,
  riteintherain.com, kelty.com, rticoutdoors.com, ledlenser.com, armytek.com,
  sofirnlight.com, revelatedesigns.com, modernbike.com, jensonusa.com,
  skis.com, buckmans.com, alpineshop.com, sunnysports.com, rockandsnow.com,
  summithut.com, mec.ca, hammockgear.com, dutchwaregear.com,
  outdoorgearexchange.com, nitecoreoutdoor.com, skilhunt.com, pelican.com,
  eagletac.com, firstaidstore.com, firstaidcanada.com, firstaidworld.com,
  tractoptics.com, octaneone.com and ridenow.com. sogknives.com and
  giant-bicycles.com returned HTTP 200 with a non-JSON response. Some earlier
  allowed feeds were dropped after review because weights were placeholders or
  shipping weights, or the products were not outdoor gear: mont.com.au,
  preppersshop.co.uk, v12outdoor.com, 3riversoutdoorco.com, eriksbikeshop.com,
  skiessentials.com, skiisandbiikes.com, snowgum.com.au and kailasgear.com.
  Silca was dropped after review because its variant weights were shipping
  increments, and Redfora and Meindl USA were dropped for the same reason.
  Brunton returned HTTP 429 in an earlier round; its feed worked later and is
  included. No enabled source in `sources.json` blocked the harvester this
  round.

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
| Alpkit | alpkit.com | variant | 947 | [Terms](https://alpkit.com/policies/terms-of-service) |
| Finisterre | finisterre.com | variant | 328 | [Terms](https://finisterre.com/policies/terms-of-service) |
| Mountain Equipment | mountainequipment.com | body | 923 | [Terms](https://mountainequipment.com/policies/terms-of-service) |
| Outdoor Gear Essentials | outdoorgearessentials.co.uk | body | 201 | [Terms](https://outdoorgearessentials.co.uk/policies/terms-of-service) |
| Keela | keelaoutdoors.com | variant | 132 | [Terms](https://keelaoutdoors.com/policies/terms-of-service) |
| KETL Mtn | ketlmtn.com | variant | 65 | [Terms](https://ketlmtn.com/policies/terms-of-service) |
| World of Camping | worldofcamping.co.uk | body | 349 | [Terms](https://worldofcamping.co.uk/policies/terms-of-service) |
| Ascent Outdoors | ascentoutdoors.com | body | 211 | [Terms](https://ascentoutdoors.com/policies/terms-of-service) |
| ThruDark | thrudark.com | variant | 306 | [Terms](https://thrudark.com/policies/terms-of-service) |
| Oveja Negra | ovejanegrabikepacking.com | variant | 111 | [Terms](https://ovejanegrabikepacking.com/policies/terms-of-service) |
| Jottnar | jottnar.com | variant | 46 | [Terms](https://jottnar.com/policies/terms-of-service) |
| Naturehike | naturehike.com | body | 143 | [Terms](https://naturehike.com/policies/terms-of-service) |
| Road ID | roadid.com | variant | 95 | [Terms](https://roadid.com/policies/terms-of-service) |
| Attaquer | attaquercycling.com | variant | 388 | [Terms](https://attaquercycling.com/policies/terms-of-service) |
| Cimalp | cimalp.com | variant | 803 | [Terms](https://cimalp.com/policies/terms-of-service) |
| NearZero | nearzero.co | body | 49 | [Terms](https://nearzero.co/policies/terms-of-service) |
| Endura | endurasport.com | variant | 436 | [Terms](https://endurasport.com/policies/terms-of-service) |
| KingCamp | kingcampoutdoors.com | body | 354 | [Terms](https://kingcampoutdoors.com/policies/terms-of-service) |
| Flextail | flextail.com | variant | 43 | [Terms](https://flextail.com/policies/terms-of-service) |
| Rock+Run | rockrun.com | body | 1,621 | [Terms](https://rockrun.com/policies/terms-of-service) |
| Counter Assault | counterassault.com | variant | 11 | [Terms](https://counterassault.com/policies/terms-of-service) |
| UDAP | udap.com | variant | 26 | [Terms](https://udap.com/policies/terms-of-service) |
| Nomadix | nomadix.co | variant | 290 | [Terms](https://nomadix.co/policies/terms-of-service) |
| HybridLight | hybridlight.com | body | 10 | [Terms](https://hybridlight.com/policies/terms-of-service) |
| GPS Training | gpstraining.co.uk | body | 81 | [Terms](https://gpstraining.co.uk/policies/terms-of-service) |
| Fenix Lighting | fenixlighting.com | variant | 302 | [Terms](https://fenixlighting.com/policies/terms-of-service) |
| Outdoor GPS Shop | outdoorgpsshop.co.uk | body | 71 | [Terms](https://outdoorgpsshop.co.uk/policies/terms-of-service) |
| Knog | knog.com | variant | 84 | [Terms](https://knog.com/policies/terms-of-service) |
| Rocky Talkie | rockytalkie.com | variant | 28 | [Terms](https://rockytalkie.com/policies/terms-of-service) |
| Klean Kanteen | kleankanteen.com | variant | 85 | [Terms](https://kleankanteen.com/policies/terms-of-service) |
| Outsiders Store | outsidersstore.com | body | 255 | [Terms](https://outsidersstore.com/policies/terms-of-service) |
| Teravail | teravail.com | variant | 82 | [Terms](https://teravail.com/policies/terms-of-service) |
| Swift Industries | builtbyswift.com | variant | 35 | [Terms](https://builtbyswift.com/policies/terms-of-service) |
| WTB | wtb.com | body | 39 | [Terms](https://wtb.com/policies/terms-of-service) |
| Portland Design Works | ridepdw.com | variant | 165 | [Terms](https://ridepdw.com/policies/terms-of-service) |
| Arkel | arkel.ca | variant | 100 | [Terms](https://arkel.ca/policies/terms-of-service) |
| Spurcycle | spurcycle.com | variant | 16 | [Terms](https://spurcycle.com/policies/terms-of-service) |
| Outbound Lighting | outboundlighting.com | variant | 18 | [Terms](https://outboundlighting.com/policies/terms-of-service) |
| Magicshine | magicshine.com | variant | 52 | [Terms](https://magicshine.com/policies/terms-of-service) |
| Next Adventure | nextadventure.net | body | 266 | [Terms](https://nextadventure.net/policies/terms-of-service) |
| Cripple Creek Backcountry | cripplecreekbc.com | body | 379 | [Terms](https://cripplecreekbc.com/policies/terms-of-service) |
| LUNA Sandals | lunasandals.com | variant | 85 | [Terms](https://lunasandals.com/policies/terms-of-service) |
| Flylow | flylowgear.com | variant | 236 | [Terms](https://flylowgear.com/policies/terms-of-service) |
| Strafe Outerwear | strafeouterwear.com | variant | 135 | [Terms](https://strafeouterwear.com/policies/terms-of-service) |
| tentree | tentree.com | variant | 535 | [Terms](https://tentree.com/policies/terms-of-service) |
| EcoFlow | ecoflow.com | body | 18 | [Terms](https://ecoflow.com/policies/terms-of-service) |
| Jackery | jackery.com | body | 18 | [Terms](https://jackery.com/policies/terms-of-service) |

| Facewest | facewest.co.uk | body | 912 | [Terms](https://facewest.co.uk/policies/terms-of-service) |
| Ultralight Gear | ultralightgear.com.au | body | 1,725 | [Terms](https://ultralightgear.com.au/policies/terms-of-service) |
| Miyar Adventures | store.miyaradventures.com | body | 340 | [Terms](https://store.miyaradventures.com/policies/terms-of-service) |
| Cambria Bike | cambriabike.com | body | 616 | [Terms](https://cambriabike.com/policies/terms-of-service) |
| Half Moon Outfitters | halfmoonoutfitters.com | body | 368 | [Terms](https://halfmoonoutfitters.com/policies/terms-of-service) |
| PAST Outdoors | pastoutdoors.com | body | 72 | [Terms](https://pastoutdoors.com/policies/terms-of-service) |
| Off Trail Market | offtrailmarket.com | body | 116 | [Terms](https://offtrailmarket.com/policies/terms-of-service) |
| Maxpedition | maxpedition.com | body | 46 | [Terms](https://maxpedition.com/policies/terms-of-service) |
| The Gear Cottage | thegearcottage.com | body | 15 | [Terms](https://thegearcottage.com/policies/terms-of-service) |
| Alpine Luddites | alpineluddites.com | body | 26 | [Terms](https://alpineluddites.com/policies/terms-of-service) |
| Yama Mountain Gear | yamamountaingear.com | body | 72 | [Terms](https://yamamountaingear.com/policies/terms-of-service) |
| Otso Cycles | otsocycles.com | body | 25 | [Terms](https://otsocycles.com/policies/terms-of-service) |
| The Mountain Air | themountainair.com | body | 13 | [Terms](https://themountainair.com/policies/terms-of-service) |
| Stoked | stokeddsm.com | body | 167 | [Terms](https://stokeddsm.com/policies/terms-of-service) |
| Ramblers Way | ramblersway.com | variant | 32 | [Terms](https://ramblersway.com/policies/terms-of-service) |
| Lifesystems | lifesystems.co.uk | variant | 205 | [Terms](https://lifesystems.co.uk/policies/terms-of-service) |
| MFASCO Health & Safety | mfasco.com | variant | 155 | [Terms](https://mfasco.com/policies/terms-of-service) |
| Dakine | dakine.com | variant | 490 | [Terms](https://dakine.com/policies/terms-of-service) |
| EVOC | evocsports.com | variant | 287 | [Terms](https://evocsports.com/policies/terms-of-service) |
| Black Crows | black-crows.com | variant | 87 | [Terms](https://black-crows.com/policies/terms-of-service) |
| Lynx Gear Store | lynxgearstore.com | variant | 107 | [Terms](https://lynxgearstore.com/policies/terms-of-service) |
| Mad Rock | madrock.com | variant | 78 | [Terms](https://madrock.com/policies/terms-of-service) |
| Rock Exotica | rockexotica.com | variant | 96 | [Terms](https://rockexotica.com/policies/terms-of-service) |
| Feedback Sports | feedbacksports.com | variant | 262 | [Terms](https://feedbacksports.com/policies/terms-of-service) |
| Vittoria | vittoria.com | variant | 122 | [Terms](https://vittoria.com/policies/terms-of-service) |
| Art's Cyclery | artscyclery.com | variant | 588 | [Terms](https://artscyclery.com/policies/terms-of-service) |
| Blackstone Products | blackstoneproducts.com | variant | 97 | [Terms](https://blackstoneproducts.com/policies/terms-of-service) |
| Ride GG | ridegg.com | variant | 6 | [Terms](https://ridegg.com/policies/terms-of-service) |
| Nathan Sports | nathansports.com | variant | 97 | [Terms](https://nathansports.com/policies/terms-of-service) |
| Raidlight | raidlight.com | variant | 161 | [Terms](https://raidlight.com/policies/terms-of-service) |
| Thermos | thermos.com | variant | 217 | [Terms](https://thermos.com/policies/terms-of-service) |

Totals: 231 sources, 40,582 items. The 31 sources added in the latest round were checked on 2026-12-16. The full feed, robots check date, rejection status, and skip rules for each source are in `sources.json`. Exact run counts are in `report.json`.
