# Kitnest

Kitnest is a local-first web app for planning outdoor gear setups. It separates **requirements** (what a setup needs, such as Sleeping bag or Shelter) from **products** (the real gear that fills them, such as a specific sleeping bag), then connects the two.

Everything stays in your browser. There is no account, server, or tracking. You can download a JSON backup at any time.

## Application structure

Kitnest has three record types:

```text
Setup (3-season backpacking)
└── Requirement (Sleeping bag)
    └── Product in My Gear (a real sleeping bag)
```

### Setups (My Setups)

- A setup is one personal equipment list for an activity or trip style, such as Day hike or Winter backpacking.
- You can keep several setups for the same activity when you need different versions.
- Each setup has a **name**, an **activity**, an optional **description**, an optional **container**, and a creation time.
- Setups can be renamed, edited, duplicated, and deleted. Deleting a setup removes its requirements. Products stay in My Gear.
- Duplicating a setup copies its requirements and product links. Products themselves are not copied.
- A **container** is the pack, duffel, gear bin, or other item that carries a setup. Open **Choose container** in the Container section at the top of a setup to pick a product from My Gear or type a name. It is not a requirement and does not count toward readiness or weight.

### Requirements

Requirements are the functional roles a setup needs. They appear as `requirements` in saved data.

Each requirement has:

- **Name**: the functional role, such as Sleeping bag. It is never replaced by a product name.
- **Category**: a text label used to group rows inside the setup. The form suggests standard category names and existing categories, and accepts custom text.
- **Description**: what the role does in the setup.
- **Required or Optional**: optional requirements never lower readiness.
- **Quantity**: whole number from 1 to 999.
- **Note**: advice for this setup.
- **Suggested criteria**: labelled values such as `R-value: 3 to 4`. These are guidance, not product specifications.
- **Assigned products**: zero or more product ids. The same product can fill several requirements and setups.

Requirements can be added, edited, and removed directly in a setup. Removing a requirement never removes products from My Gear.

### Products (My Gear)

Products are real gear records shared by every setup. Each product has:

- **Name**, and optional **brand** and **model**.
- **Category**: free text. Catalogue items use their own product categories, such as `Packs`, `Water`, or `Kitchen`; these are separate from requirement categories.
- **Weight per unit** in grams. Display uses the chosen unit.
- **Quantity** from 1 to 999. This is the number of units owned or planned.
- **Ownership status**: Owned, Need, Want, or Replace.
- **Notes**.
- Optional **source name**, **source URL**, and **image URL**.
- **Specifications**: labelled values with an origin tag (`source` or `user`).
- **Weight origin**: `source` when filled from a catalogue preset, `user` when typed or edited.

My Gear supports search across name, brand, model, category, notes, and specifications. It has category and status filters, shows products grouped by category, and shows which setups use each product with links back to them. It also finds possible duplicate products (same brand and model) and can merge them into one record.

Deleting a product unassigns it from every requirement. Requirements and setups stay. Editing a product updates every requirement and setup that references it.

## Starting points

A **starting point** is a complete, ready-made setup. There are 13 starting points:

| Starting point | Activity | What it covers |
| --- | --- | --- |
| Day hike | Hiking | Water, filter, layers, rain jacket, navigation, light, whistle, emergency blanket |
| 3-season backpacking | Backpacking | Tent, sleep system, stove and cook kit, water filter, clothing, navigation, optional power bank, emergency blanket, bear canister |
| Winter backpacking | Backpacking | 4-season tent, winter sleep system, stove and cook kit, cold-weather clothing, navigation, optional foam pad, gaiters, emergency blanket, avalanche kit |
| Camping | Camping | Tent or hammock, sleep system, camp stove and cook kit, water, light, optional water filter, lantern, bear canister |
| Bouldering | Climbing | Shoes, chalk bag, crash pad, water, optional brush and finger tape |
| Sport and top-rope climbing | Climbing | Rope, harness, belay gear, quickdraws, helmet, shoes, water, optional anchor sling and headlamp |
| Trad and multi-pitch climbing | Climbing | Rope, trad rack, nut tool, quickdraws, anchor material, harness, helmet, shoes, light, water, optional approach shoes, belay jacket, emergency blanket |
| Via ferrata | Climbing | Lanyard set, harness, helmet, gloves, approach shoes, rain jacket, water, whistle, optional fleece, headlamp, emergency blanket |
| Alpine mountaineering | Mountaineering | Boots, crampons, ice axe, rope, rescue gear, avalanche kit, storm layers, navigation, water, optional gaiters, ice screws, trekking poles, satellite messenger |
| Caving | Caving | Helmet, three lights, coveralls, knee pads, gloves, boots, water, map, whistle, emergency blanket, optional elbow pads and cow's tail |
| Bikepacking | Bikepacking | Bike, helmet, lights, repair kit, multi-tool, water, tent and sleep kit, layers, navigation, optional lock, filter, stove, warm layers, power bank, emergency blanket |
| Paddling | Paddling | Boat, paddle, life jacket, water, water shoes, jacket, sun hat, navigation, light, emergency blanket, optional spray skirt, pump, bilge pump, wetsuit, filter, phone case, throw bag, repair kit |
| Ski touring | Ski touring | Skis or splitboard, boots, skins, poles, helmet and goggles, avalanche kit, layers, water, navigation, emergency blanket, optional neck gaiter, power bank, repair kit, glacier kit |

- Applying a starting point creates a new setup with its activity, description, and generic requirements. Every requirement can be edited or removed.
- Starting points never add products to My Gear and never change products in My Gear.
- Starting points do not add a pack, bag, or other carry item. Pick the container in the **Container** section at the top of the setup: a pack, duffel, gear bin, or any other container.
- Starting points mark each requirement as **Required** or **Optional** and include realistic quantities, suggested criteria, and notes for the conditions where an item is needed.
- Starting points list core, non-perishable gear only. They do not include food, fuel, first-aid supplies, sunscreen, toiletries, or other consumables and comfort extras. Add those as requirements if you want them.
- Starting points contain generic requirement names, descriptions, suggested criteria, and notes. They contain no brands, product records, or weights.
- In **Create a setup**, you can use a suggested starting point, start from scratch, or duplicate an existing setup.

Kitnest used to store gear in **systems** and **configurations** (version 4 and earlier). Version 5 libraries store **setups** and **requirements** instead. Old data upgrades on load and on import. Old version 3 template placeholder products become generic requirements using a small legacy lookup table, and links to real products become requirement product links.

## Assignment and readiness

### Assigning products

A requirement can be fulfilled from three places:

1. **My Gear**: choose an existing product.
2. **Catalogue**: search the built-in catalogue, fill a new product form from a preset, then add it to My Gear and assign it.
3. **New product**: create a product from scratch, add it to My Gear, and assign it.

A requirement can reference more than one product. Products remain in My Gear and can be reassigned or removed from a requirement at any time. Removing an assignment does not delete the product.

### Readiness calculation

Readiness is calculated per setup from its required requirements:

- Only requirements marked Required count toward required units.
- Each required requirement needs its full quantity.
- Assigned products fill a requirement's quantity in this order: **Owned**, **Replace**, **Need**, **Want**.
- Each product can contribute up to its own quantity in units.
- Owned units count as owned and covered.
- Replace units count as not owned and are reported as "to replace" and still needed.
- Need and Want units count as not owned and "to get".
- Required units with no product assigned count as "unassigned" and still needed.
- A setup is **Ready** when it has at least one required unit and no required units are still needed.
- A setup with no required requirements shows "No requirements yet" and is not marked Ready.
- Optional requirements never lower completion and never count as still needed.
- Assigning products or checking readiness never changes a product's ownership status.

### Weight calculation

- Product weight is stored in grams per unit.
- A requirement's weight is the sum of allocated assigned units times each product's weight per unit. Unassigned units have no weight.
- The setup's **Estimated weight** includes assigned products from both required and optional requirements. Units assigned beyond a requirement's quantity are ignored.
- The **Weight to get** amount includes assigned products that are not owned: Replace, Need, and Want units, including those on optional requirements. Unassigned units have no weight.
- Optional requirements count toward the optional quantity shown, even when unfilled.
- Weight estimates stay per setup. A shared product contributes to each setup that uses it; totals are not summed across setups.
- My Gear shows total owned weight per category as weight times quantity for Owned products.

### Weight input and display

The weight field accepts values such as:

- `450`
- `450 g`
- `1.2 kg`
- `1,000 g`
- `2,4 kg`
- `12 oz`
- `1 lb 2 oz`

A bare number uses the current display unit. A blank weight is stored as 0 g. The maximum accepted weight is 10,000,000 g.

Display formats:

- **Grams (`g`)**: grams below 1,000, otherwise kilograms.
- **Ounces (`oz`)**: ounces below 16, otherwise pounds.
- **Pounds (`lb`)**: pounds.

The selected weight unit is saved in the library. Weights are always stored in grams.

## Gear catalogue

The catalogue contains 44,188 source-linked presets:

- 1,189 from [HikeLoad's public gear weight database](https://hikeload.com/gear/database).
- 2,007 from [HikeLab's public gear database](https://hikelab.io/en/categories).
- 270 curated items from brand catalogues covering water carry, pack covers, camp comfort, radios, hygiene, climbing, avalanche safety, mountaineering, caving, and water treatment.
- 140 climbing presets sourced from REI product pages. This is a starter set for REI's climbing assortment, not every product REI sells. It covers harnesses, helmets, chalk and chalk bags, crash pads, carabiners, quickdraws, belay and rappel devices, pulleys, ascenders, ropes, cams, nuts, slings, ice and snow anchors, climbing and approach shoes, crag and alpine packs, ice axes, crampons, and avalanche rescue gear. Brands include Black Diamond, Petzl, La Sportiva, Edelrid, Mammut, Metolius, CAMP, Scarpa, Evolv, Tenaya, Butora, Ocun, Five Ten, Wild Country, DMM, Trango, Sterling, Beal, BlueWater, Blue Ice, Grivel, Ortovox, and Backcountry Access. Weights come from REI Technical Specs (or grams per meter for ropes) and can vary by size or package.
- 40,582 harvested presets from 231 public brand and shop product feeds (Shopify `/products.json`), collected by `scripts/catalog-harvester/harvest.mjs` on 2026-12-16. Each source, its terms page, `robots.txt` check, and weight policy is recorded in `scripts/catalog-harvester/sources.json`. This round screened 296 candidate domains (216 fresh and 80 retries), added 31 feeds and grew the catalogue by 7,568 items: Clothing +1,750, Bike Gear +1,164, Packs +897, Accessories +564, Water +461, Kitchen +377, Climbing +319, Footwear +319, Repair +228, Shelter +221, Safety +193, Sleep +170, Tools +151, Lighting +142, First Aid +141, Bikes +134, Electronics +113, Trekking +87, Mountaineering +68, Navigation +38, Hygiene +31. The full harvested catalogue by category is Clothing 10,761, Bike Gear 5,349, Accessories 3,675, Packs 3,004, Climbing 2,373, Kitchen 2,072, Footwear 1,617, Lighting 1,517, Sleep 1,329, Shelter 1,217, Water 1,165, Electronics 1,056, Tools 952, Hygiene 810, Navigation 781, Bikes 566, First Aid 532, Safety 488, Repair 480, Mountaineering 474, Trekking 364. Every harvested item has a real source link and a listed weight in grams; perishables such as chalk, fuel, gas, food, and sunscreen are skipped, and brand + model duplicates are removed against the whole catalogue. Colourways of one model merge into one base model, with the trusted weight kept and the colours listed in the weight note and `Colours` specification.

Each preset has a name, brand, model, category, weight, activity tags, searchable specifications, and a direct source link. The catalogue search index includes name, brand, model, category, activity labels, and specifications.

Behaviour:

- Search starts at two characters and returns the 10 best matches, with a total match count.
- Presets are sorted by relevance, then name, then weight.
- Selecting a preset opens the product form with its name, brand, model, category, weight, source, and specifications filled in. Those values are marked as from the source.
- A new product created from the catalogue defaults to Owned status.
- The catalogue is loaded lazily, so it stays out of the first page load.
- Weights are listed specifications, not measured values. Check the linked source before buying or relying on a number for a real trip.

## Settings and backups

### Settings

- **Weight units**: Grams, Ounces, or Pounds.
- **Appearance**: System follows the device setting, or force Light or Dark.
- **Backup & restore**: shows counts of products, setups, and requirements; download or import a backup.

### Local storage and autosave

- The current library is saved under the browser's `localStorage` key `feather.library.v3`. The key keeps the older `feather` prefix on purpose; it now stores version 5 data.
- The older `feather.library.v1` key is still read on first load when no current library exists.
- If saving fails because storage is full or blocked, the app shows "Not saved" and keeps working in memory for the session.
- If the saved library cannot be read, Kitnest starts fresh and keeps the original raw copy under `feather.library.v3.recovery` when possible.

The version 5 library shape is:

```ts
{
  version: 5,
  unit: "metric" | "imperial" | "pounds",
  theme: "system" | "light" | "dark",
  gear: Gear[],
  setups: Setup[],
  requirements: Requirement[]
}
```

### Download backup

Download backup creates `kitnest-backup-YYYY-MM-DD.json` with `app`, `version: 5`, `exportedAt`, `unit`, `theme`, `gear`, `setups`, and `requirements`.

### Import backup

- Import reads version 5, version 4, version 3, and version 1 and 2 backups.
- Import merges records and never deletes local records.
- The current unit and appearance settings stay as they are after import.
- Version 5 backups match products by id, then by name, brand, and model; setups by id or name and activity; requirements by id or setup and name.
- Version 4 backups upgrade on import: each configuration becomes a setup. Systems are not kept.
- Version 3 backups upgrade on import. Real products stay in My Gear once each. Generic placeholder records from old templates become requirements with suggested criteria, and links to real products become requirement product links.
- Version 1 and 2 backups bring in their products only. Old packs and lists are not turned into setups.
- Import reports added and updated counts.

## Routes and layout

Kitnest uses hash routes, so it works as a static site without server rewrites:

- `#/setups`: My Setups
- `#/setups/:setupId`: one setup
- `#/gear`: My Gear
- `#/settings`: settings and backups

Old links such as `#/discover`, `#/templates`, `#/systems`, and `#/systems/:systemId/configs/:configId` open My Setups or the matching setup.

Desktop uses a left sidebar. Small screens use a top brand bar and bottom tab bar. Dialogs use accessible sheets and confirmation prompts. The My Setups and My Gear tabs show their counts.

## Project structure

```text
index.html                 HTML entry and Google Fonts links
public/favicon.svg         App icon
src/
  App.tsx                  Routes, library state, local autosave, and actions
  main.tsx                 React entry
  types.ts                 Shared TypeScript types
  styles.css               Main layout, components, and theme styles
  requirements.css         Setup and requirement styles
  components/
    MySetupsView.tsx       Setup cards with readiness
    SetupDetailView.tsx    One setup, readiness, groups, requirements
    SetupDetailsSheet.tsx  Edit setup name, activity, and description
    CreateSetupSheet.tsx   Create from starting point, scratch, or duplicate
    ContainerSheet.tsx     Choose a pack, duffel, gear bin, or other container
    RequirementSheet.tsx   Add/edit a requirement and assign products
    MyGearView.tsx         Product inventory, filters, usage, duplicates
    GearForm.tsx           Add/edit a product form
    GearDialog.tsx         Product dialog wrapper
    CatalogPicker.tsx      Lazy-loads catalogue search
    CatalogSearch.tsx      Catalogue search UI and selected preset
    SettingsView.tsx       Units, appearance, backup and import
    StatusBadge.tsx        Status labels
    QuantityStepper.tsx    Quantity control
    ConfirmDialog.tsx      Confirmation dialog
    Sheet.tsx              Modal sheet wrapper
    icons.tsx              Inline SVG icons
  data/
    startingPoints.ts      13 complete starting points for setups
    legacyPlaceholders.ts  Old version 3 placeholder names for migration
    systems.ts             Standard requirement category order
    catalog/
      types.ts             Catalogue item type
      index.ts             Catalogue data merge, count, search index
      hikeload.ts          HikeLoad presets
      hikelab-*.ts         HikeLab presets
      curated-*.ts         Curated presets
      rei-climbing-*.ts    140 REI-sourced climbing presets
      specialty.ts         Curated specialty presets
      harvested/           Generated harvested presets (do not edit by hand)
  lib/
    activities.ts          Activity ids and labels
    duplicates.ts          Duplicate product detection and merge
    factories.ts           Validated record creation helpers
    ids.ts                 Id generator
    library.ts             Storage, normalization, migration, import/export
    recommend.ts           Product suggestion helpers
    systems.ts             Readiness, weight, usage, setup actions
    weight.ts              Weight parsing and formatting
scripts/
  catalog-harvester/
    harvest.mjs            Rebuild harvested presets from sources.json
    weights.mjs            Weight parsing helpers
    classify.mjs           Keyword category rules and limits
    colorways.mjs          Colourway parsing and merge helpers
    sources.json           Source registry: feeds, terms, robots checks, weight policy
    validate.mjs           Catalogue, dedupe, source, starting point, and README checks
    README.md              How the harvester works and how to add a source
    report.json            Last harvest run summary
```

## Development

Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:3000` on `0.0.0.0`.

```bash
npm run build
npm run preview
```

- `npm run build` runs `tsc --noEmit` and `vite build`.
- The production bundle is written to `dist/`.
- `npm run preview` serves the built bundle on port 3000.

There is no automated test script in `package.json`. Run `node scripts/catalog-harvester/validate.mjs` for the catalogue, duplicate, source, starting point, legacy placeholder, setup lifecycle, and README checks. To rebuild the harvested presets, run `node scripts/catalog-harvester/harvest.mjs` (or add `--cache <dir>` to reuse downloaded feeds). See `scripts/catalog-harvester/README.md` for the source policy and how to add a source.

## Deployment

Kitnest is a static Vite app and can deploy to Vercel from the `main` branch:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: none
- Routing: hash routes only, so no rewrite rules are needed

The app stores all user data in the browser. Clearing site storage deletes the local library unless you downloaded a backup.
