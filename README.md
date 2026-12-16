# Kitnest

Kitnest is a local-first web app for building outdoor gear systems. It separates **components** (what a configuration needs, such as Sleeping bag or Shelter) from **products** (the real gear that fills them, such as a specific sleeping bag), then connects the two.

Everything stays in your browser. There is no account, server, or tracking. You can download a JSON backup at any time.

## What a system is

A **system** is a broad job made of several parts that work together. Good examples are Sleep, Clothing, and Climbing. Each system holds **configurations**: versions of that system for a season, trip, or style.

A system is **not** a single product or gear type. Trekking poles are one piece of gear, so "Trekking Pole System" is not a system. Keep trekking poles as a product in My Gear, and add them as a component inside a kit template where needed (for example, Tarp shelter).

The app starts with 8 standard systems. Each one covers a multi-part job and has active templates:

| System | Id | What it covers | Templates |
| --- | --- | --- | ---: |
| Sleep | `sleep` | Sleeping bags, quilts, pads, liners, pillows, pad repair | 3 |
| Shelter | `shelter` | Tents, hammocks, tarps, stakes, guylines, ground sheets, bug nets | 4 |
| Clothing | `clothing` | Base layers, midlayers, insulation, shells, trousers, gloves, hats, socks, boots | 4 |
| Cooking | `cooking` | Stoves, pots, fuel, sporks, windscreens, no-cook options | 3 |
| Hydration | `hydration` | Bottles, filters, treatment, cleaning, winter water carry | 2 |
| Navigation & Electronics | `navigation` | Maps, compass, phone, power banks, charging, headlamps, lanterns | 3 |
| Climbing | `climbing` | Bouldering, sport, top rope, trad, via ferrata, glacier travel | 6 |
| Safety & Repair | `safety` | First aid, repair kits, avalanche rescue, day safety | 4 |

Three earlier defaults were removed from new libraries because they were gear categories, not multi-part jobs:

- **Personal & Comfort**: mostly a mix of camp extras and personal care items, not one job.
- **Packs & Carry**: a pack is one product, and the templates were mostly a pack plus add-ons.
- **Footwear**: a gear type, not a job.

Existing saved libraries keep those systems and their configurations. Users can still add custom systems. Use the same rule: create a system for a multi-part job, not for one item.

## Application structure

Kitnest has four record types:

```text
System (Sleep)
└── Configuration (Winter sleep system)
    └── Component (Sleeping bag)
        └── Product in My Gear (a real sleeping bag)
```

### Systems

- Top-level groups such as Sleep and Climbing.
- Each system holds zero or more configurations.
- Systems can be renamed and deleted. Deleting a system removes its configurations and components. Products stay in My Gear.
- The 8 standard systems use fixed ids such as `sys_sleep`. Custom systems and old saved systems keep their ids.
- The New system dialog suggests Caving, Packrafting, and Winter travel as examples of multi-part systems.

### Configurations

- Editable versions inside one system, such as Bouldering kit or 3-season layering system.
- Can be renamed, duplicated, and deleted.
- New, duplicate, and template configurations get a unique name inside a system with a numeric suffix when needed, such as `2`.
- Duplicating copies the configuration and its components, including product links. Products themselves are not copied. The copy does not keep `templateId`, so it is independent from the template.
- Creating a configuration from scratch starts with no components.
- Applying a template sets an optional `templateId` on the new configuration. Renaming or editing the configuration keeps that link. Deleting it frees the template.
- Older configurations made from a template before `templateId` existed are linked on load when their name matches an active template in the matching system and that template is not already claimed.
- When a linked template has slots missing from its configuration, **Update** adds only those missing components. Existing components, edits, quantities, and product links stay as they are.

### Components

Components are the functional roles a configuration needs. They appear as `requirements` in saved data.

Each component has:

- **Name**: the functional role, such as Sleeping pad. It is never replaced by a product name.
- **Category**: a text label used to group rows inside the configuration. The form suggests standard system names and existing categories, and accepts custom text.
- **Description**: what the role does in the configuration.
- **Required or Optional**: optional components never lower readiness.
- **Quantity**: whole number from 1 to 999.
- **Note**: advice for this configuration.
- **Suggested criteria**: labelled values such as `R-value: 3 to 4`. These are guidance, not product specifications.
- **Assigned products**: zero or more product ids. The same product can fill several components and configurations.

Components can be added, edited, and removed directly in a configuration. Removing a component never removes products from My Gear.

### Products (My Gear)

Products are real gear records shared by every configuration. Each product has:

- **Name**, and optional **brand** and **model**.
- **Category**: free text. Catalogue items use their own product categories, such as `Packs`, `Water`, or `Kitchen`; these are separate from component categories.
- **Weight per unit** in grams. Display uses the chosen unit.
- **Quantity** from 1 to 999. This is the number of units owned or planned.
- **Ownership status**: Owned, Need, Want, or Replace.
- **Notes**.
- Optional **source name**, **source URL**, and **image URL**.
- **Specifications**: labelled values with an origin tag (`source` or `user`).
- **Weight origin**: `source` when filled from a catalogue preset, `user` when typed or edited.

My Gear supports search across name, brand, model, category, notes, and specifications. It has category and status filters and shows products grouped by category. Each product shows which configurations use it and links back to them.

Deleting a product unassigns it from every component. Components stay and become unfulfilled. Editing a product updates every component and configuration that references it.

## Systems, configurations, and templates

### System rules

- A system is a multi-part job, such as Sleep, Clothing, or Climbing.
- A single product or gear type is not a system. Use a product in My Gear instead.
- A **configuration** is one kit or version inside a system.
- A **component** is one role inside a configuration. A component's category only groups rows in the configuration view. It does not move the configuration to another system.
- A **template** belongs to one system through `systemId`. Applying it creates a configuration in that system plus its components. It never adds or changes products in My Gear.
- If the template's system does not exist, applying the template creates it from the matching standard system seed. Existing configurations with the same name get a numeric suffix.

### Cross-system component categories

Templates can use another system's name or a retired category as a component category. For example, Bouldering kit sits in Climbing and has an optional **Pack or bouldering bag** component in the **Packs & Carry** category. Pack categories remain plain grouping labels even though Packs & Carry is no longer a default system.

- The category is only a grouping label inside the configuration.
- Product categories in My Gear and the catalogue are separate labels.
- Any product can fill any component; assignment is not limited by category.
- One product can fill components in several configurations at the same time.
- Readiness and weight estimates stay per configuration.

In configuration and template views, the kit's own system group appears first. Other groups follow the standard system order: Sleep, Shelter, Clothing, Cooking, Hydration, Navigation & Electronics, Climbing, Safety & Repair. Unknown categories and retired labels such as Packs & Carry or Footwear follow in alphabetical order.

### Templates

There are 29 active templates across the 8 standard systems. Every template has 4 to 13 components and at least 2 required components. Applying a template adds a configuration and its components only.

**Sleep (3)**

- 3-season backpacking sleep system
- Winter sleep system
- Ultralight sleep system

**Shelter (4)**

- Backpacking tent shelter
- Hammock shelter
- Tarp shelter
- Winter shelter

**Clothing (4)**

- Summer clothing system
- Cold-weather clothing system
- Mountaineering clothing system
- 3-season layering system

**Cooking (3)**

- Solo cooking system
- Two-person cooking system
- No-cook system

**Hydration (2)**

- Filter and bottles
- Winter hydration

**Navigation & Electronics (3)**

- Day hike navigation kit
- Offline navigation kit
- Headlamp and power kit

**Climbing (6)**

- Sport climbing kit
- Bouldering kit
- Top rope climbing kit
- Multipitch trad climbing kit
- Via ferrata kit
- Glacier travel kit

**Safety & Repair (4)**

- Day kit
- Backcountry repair kit
- First aid kit
- Avalanche safety kit

Templates contain generic component names, descriptions, suggested criteria, and notes. They contain no brands, product records, or weights. Template components also carry legacy names used only when migrating old libraries and backups.

### Using templates

- On the Systems page, an empty system card shows its active templates as `+` chips. The system detail page shows the same template chips when it has no configurations. Clicking a chip applies that template and opens its new configuration.
- On the Templates page, a template stays linked to the configuration made from it and shows a **Used** badge plus a link to that configuration.
- If the linked configuration is missing any template slots, the template shows an **Update** button on the card and in the preview. Update adds only the missing slots. It does not overwrite, rename, or remove existing components or product assignments.
- When the linked configuration has every template slot, the template shows **Open configuration** instead of Update.
- Retired templates stay in `ALL_TEMPLATES` (not in active `TEMPLATES`) only so old version 3 backups still map their placeholder products during migration. Retired templates are: Summer sleep system, Ultralight shelter, Water bladder setup, Camp comfort kit, Personal care kit, Ultralight comfort kit, Day hike pack system, Multi-day backpacking pack system, Ultralight backpacking pack system, Crag pack, Trail running footwear, Hiking boot system, Mountaineering boots system, and Camp shoes.

## Assignment and readiness

### Assigning products

A component can be fulfilled from three places:

1. **My Gear**: choose an existing product.
2. **Catalogue**: search the built-in catalogue, fill a new product form from a preset, then add it to My Gear and assign it.
3. **New product**: create a product from scratch, add it to My Gear, and assign it.

A component can reference more than one product. Products remain in My Gear and can be reassigned or removed from a component at any time. Removing an assignment does not delete the product.

### Readiness calculation

Readiness is calculated per configuration from its required components:

- Only components marked Required count toward required units.
- Each required component needs its full quantity.
- Assigned products fill a component's quantity in this order: **Owned**, **Replace**, **Need**, **Want**.
- Each product can contribute up to its own quantity in units.
- Owned units count as owned and covered.
- Replace units count as not owned and are reported as "to replace" and still needed.
- Need and Want units count as not owned and "to get".
- Required units with no product assigned count as "unassigned" and still needed.
- A configuration is **Ready** when it has at least one required unit and no required units are still needed.
- A configuration with no required components shows "No required components yet" and is not marked Ready.
- Optional components never lower completion and never count as still needed. The readiness bar shows why a kit is or is not ready.
- Assigning products or checking readiness never changes a product's ownership status.

### Weight calculation

- Product weight is stored in grams per unit.
- A component's weight is the sum of allocated assigned units times each product's weight per unit. Unassigned units have no weight.
- The configuration's **Estimated weight** includes assigned products from both required and optional components. Units assigned beyond a component's quantity are ignored.
- The **Weight to get** amount includes assigned products that are not owned: Replace, Need, and Want units, including those on optional components. Unassigned units have no weight.
- Optional components count toward the optional quantity shown, even when unfilled.
- Weight estimates stay per configuration. A shared product contributes to each configuration that uses it; totals are not summed across configurations.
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
- **Backup & restore**: shows counts of products, components, systems, and configurations; download or import a backup.

### Local storage and autosave

- The current library is saved under the browser's `localStorage` key `feather.library.v3`. The key keeps the older `feather` prefix on purpose; it now stores version 4 data.
- The older `feather.library.v1` key is still read on first load when no current library exists.
- If saving fails because storage is full or blocked, the app shows "Not saved" and keeps working in memory for the session.
- If the saved library cannot be read, Kitnest starts fresh and keeps the original raw copy under `feather.library.v3.recovery` when possible.

The version 4 library shape is:

```ts
{
  version: 4,
  unit: "metric" | "imperial" | "pounds",
  theme: "system" | "light" | "dark",
  gear: Product[],
  systems: System[],
  configurations: Configuration[],
  requirements: Component[]
}
```

Each configuration may include an optional `templateId` that links it to the template that created it. Older libraries and backups without `templateId` still load; same-name template configurations link on load when possible. Backups include `templateId` inside each configuration.

### Download backup

Download backup creates `kitnest-backup-YYYY-MM-DD.json` with `app`, `version: 4`, `exportedAt`, `unit`, `theme`, `gear`, `systems`, `configurations`, and `requirements`.

### Import backup

- Import reads version 4, version 3, version 1, and version 2 backups.
- Import merges records and never deletes local records.
- Version 4 backups match products by id, then by name, brand, and model; systems by id or name; configurations by id or system and name; components by id or configuration and name.
- The current unit and appearance settings stay as they are after import.
- Version 3 backups upgrade on import. Real products stay in My Gear once each. Generic placeholder records from version 3 templates become components with suggested criteria, and links to real products become component product links.
- Version 1 and 2 backups bring in their products only. Old packs are not turned into systems or configurations, and old pack data is skipped.
- Import reports added and updated counts.

## Routes and layout

Kitnest uses hash routes, so it works as a static site without server rewrites:

- `#/systems`: all systems and their configurations
- `#/systems/:systemId`: one system and its configurations
- `#/systems/:systemId/configs/:configId`: one configuration
- `#/gear`: My Gear
- `#/templates`: template library
- `#/settings`: settings and backups

Desktop uses a left sidebar. Small screens use a top brand bar and bottom tab bar. Dialogs use accessible sheets and confirmation prompts. The My Gear tab shows the product count.

## Project structure

```text
index.html                 HTML entry and Google Fonts links
public/favicon.svg         App icon
src/
  App.tsx                  Routes, library state, local autosave, and actions
  main.tsx                 React entry
  types.ts                 Shared TypeScript types
  styles.css               Main layout, components, and theme styles
  requirements.css         Configuration and requirement styles
  components/
    SystemsView.tsx         System list, totals, template chips on empty systems
    SystemView.tsx          One system, its configurations, and template chips
    ConfigurationView.tsx   One configuration, readiness, groups, components
    RequirementSheet.tsx    Add/edit a component and assign products
    GearForm.tsx            Add/edit a product form
    GearDialog.tsx          Product dialog wrapper
    CatalogPicker.tsx       Lazy-loads catalogue search
    CatalogSearch.tsx       Catalogue search UI and selected preset
    MyGearView.tsx          Product inventory, filters, usage links
    TemplatesView.tsx       Templates grouped by system, Used state, Update action
    TemplatePreview.tsx     Template component preview, apply and update actions
    SettingsView.tsx        Units, appearance, backup and import
    StatusBadge.tsx         Status labels
    QuantityStepper.tsx     Quantity control
    NameDialog.tsx          Name prompt dialog
    ConfirmDialog.tsx       Confirmation dialog
    Sheet.tsx               Modal sheet wrapper
    icons.tsx               Inline SVG icons
  data/
    systems.ts              8 standard systems and suggested configuration names
    templates.ts            29 active templates, retired templates for legacy migration, legacy names
    catalog/
      types.ts              Catalogue item type
      index.ts              Catalogue data merge, count, search index
      hikeload.ts           HikeLoad presets
      hikelab-*.ts          HikeLab presets
      curated-*.ts          Curated presets
      rei-climbing-*.ts     140 REI-sourced climbing presets
      specialty.ts          Curated specialty presets
      harvested/            Generated harvested presets (do not edit by hand)
  lib/
    activities.ts           Activity ids and labels for catalogue search
    factories.ts            Validated record creation helpers
    ids.ts                  Id generator
    library.ts              Storage, normalization, migration, import/export
    systems.ts              Readiness, weight, usage, template apply and update actions
        weight.ts              Weight parsing and formatting
scripts/
  catalog-harvester/
    harvest.mjs            Rebuild harvested presets from sources.json
    weights.mjs            Weight parsing helpers
    classify.mjs           Keyword category rules and limits
    colorways.mjs          Colourway parsing and merge helpers
    sources.json           Source registry: feeds, terms, robots checks, weight policy
    validate.mjs           Catalogue, dedupe, source, template, and README checks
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

There is no automated test script in `package.json`. Run `node scripts/catalog-harvester/validate.mjs` for the catalogue, duplicate, source, template, and README checks. To rebuild the harvested presets, run `node scripts/catalog-harvester/harvest.mjs` (or add `--cache <dir>` to reuse downloaded feeds). See `scripts/catalog-harvester/README.md` for the source policy and how to add a source.

## Deployment

Kitnest is a static Vite app and can deploy to Vercel from the `main` branch:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: none
- Routing: hash routes only, so no rewrite rules are needed

The app stores all user data in the browser. Clearing site storage deletes the local library unless you downloaded a backup.
