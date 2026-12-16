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
  `User-agent: *`. All 41 enabled sources returned `HTTP 200` and allowed the
  feed when checked on 2026-12-16. The run report stores `robotsStatus` and
  `robotsAllowed` for each source.
- Product data stays on the linked product page and store terms apply. The
  catalogue stores only name, brand, model, category, activity tags, listed
  weight, a short weight note, a type label, and the product URL.
- Sources checked but not added were rejected because weights looked like
  shipping weights or were missing (for example Trango, Alpkit, Keen, Xero,
  Bedrock, Metolius, Fenix, Grayl, LifeStraw, Casstrom, Cedaero, Klean Kanteen,
  Silva, Outdoor Research, Montane, Kammok, Luna, Cascade Designs, Eagle Creek,
  Peak Design, Duckworth, Smartwool) or because the feed was rate limited
  (Brunton returned HTTP 429).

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
  toothpaste, wipes, chalk (but not chalk bags), fuel canisters, gas, lighters,
  and similar. Bundles are skipped. Each source can add its own `skipTitle`
  regexes and `stripModel` rules.
- Products must map through `sources.json` `typeCategories` or the keyword rules
  in `classify.mjs`, and the weight must fit `CATEGORY_LIMITS`.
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
| Zpacks | zpacks.com | variant | 241 | [Terms](https://zpacks.com/policies/terms-of-service) |
| Hyperlite Mountain Gear | hyperlitemountaingear.com | variant | 84 | [Terms](https://hyperlitemountaingear.com/policies/terms-of-service) |
| Big Agnes | bigagnes.com | variant | 136 | [Terms](https://bigagnes.com/policies/terms-of-service) |
| Sea to Summit | seatosummit.com | body | 29 | [Terms](https://seatosummit.com/policies/terms-of-service) |
| Durston | durstongear.com | body | 7 | [Terms](https://durstongear.com/policies/terms-of-service) |
| Gossamer Gear | gossamergear.com | body | 11 | [Terms](https://gossamergear.com/policies/terms-of-service) |
| Katabatic Gear | katabaticgear.com | variant | 29 | [Terms](https://katabaticgear.com/policies/terms-of-service) |
| TOAKS | toaksoutdoor.com | body | 85 | [Terms](https://toaksoutdoor.com/policies/terms-of-service) |
| Six Moon Designs | sixmoondesigns.com | body | 31 | [Terms](https://sixmoondesigns.com/policies/terms-of-service) |
| Outdoor Vitals | outdoorvitals.com | body | 91 | [Terms](https://outdoorvitals.com/policies/terms-of-service) |
| HydraPak | hydrapak.com | variant | 65 | [Terms](https://hydrapak.com/policies/terms-of-service) |
| DMM | dmmwales.com | variant | 173 | [Terms](https://dmmwales.com/policies/terms-of-service) |
| Benchmade | benchmade.com | variant | 243 | [Terms](https://benchmade.com/policies/terms-of-service) |
| Leatherman | leatherman.com | variant | 46 | [Terms](https://leatherman.com/policies/terms-of-service) |
| Morakniv | morakniv.se | variant | 133 | [Terms](https://morakniv.se/policies/terms-of-service) |
| GSI Outdoors | gsioutdoors.com | variant | 283 | [Terms](https://gsioutdoors.com/policies/terms-of-service) |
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
| Atom Packs | atompacks.co.uk | body | 19 | [Terms](https://atompacks.co.uk/policies/terms-of-service) |
| Pa'lante Packs | palantepacks.com | body | 17 | [Terms](https://palantepacks.com/policies/terms-of-service) |
| Nashville Pack | nashvillepack.com | body | 12 | [Terms](https://nashvillepack.com/policies/terms-of-service) |
| Restrap | restrap.com | body | 58 | [Terms](https://restrap.com/policies/terms-of-service) |
| Wolf Tooth | wolftoothcomponents.com | body | 109 | [Terms](https://wolftoothcomponents.com/policies/terms-of-service) |
| OneUp Components | oneupcomponents.com | body | 8 | [Terms](https://oneupcomponents.com/policies/terms-of-service) |
| Rogue Panda | roguepanda.com | variant | 44 | [Terms](https://roguepanda.com/policies/terms-of-service) |
| Hilltop Packs | hilltoppacks.com | body | 109 | [Terms](https://hilltoppacks.com/policies/terms-of-service) |
| Chicken Tramper Gear | chickentrampergear.com | body | 9 | [Terms](https://chickentrampergear.com/policies/terms-of-service) |
| Garage Grown Gear | garagegrowngear.com | body | 708 | [Terms](https://garagegrowngear.com/policies/terms-of-service) |

Totals: 41 sources, 4,664 items. The full feed, robots check date, and skip rules for each source are in `sources.json`. Exact run counts are in `report.json`.
