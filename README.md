# Kitnest

A local-first workspace for building outdoor gear systems. Kitnest separates **requirements** (what a configuration needs, like Pillow or Shelter) from **products** (the real gear that fills them, like NEMO Fillo Elite), then connects the two.

Everything stays in your browser. No account, no server, no tracking. Download a JSON backup whenever you want a copy.

## Features

- **Systems** for Sleep, Shelter, Clothing, Footwear, Cooking, Hydration, Navigation & Electronics, Packs & Carry, Climbing, Safety & Repair, and Personal & Comfort, plus custom systems
- **Configurations** inside each system, with rename, duplicate, and delete
- **Components (requirements)**: generic functional roles with a name, category, description, required/optional setting, quantity, note, and suggested criteria. A component can stay unassigned.
- **Products (My Gear)**: one shared inventory of real products with brand, model, category, weight, quantity, ownership status, notes, specifications, source link, and an optional image
- **Simple assignment**: assign products to a component from My Gear, search the catalogue, or create a new product in the same step. A component can reference more than one product.
- **Shared product records**: edit a product once and every configuration that uses it updates. Deleting a product unassigns it; the components stay.
- **Readiness at a glance**: required units owned, to get, to replace, unassigned, optional items, and estimated weight from assigned products
- **My Gear**: search, category and status filters, shared usage links, and a source-backed catalogue of 3,400 presets
- **Templates**: 43 starting configurations across all eleven systems. Templates define components only. Nothing is added to My Gear.
- **Source vs your entry**: catalogue presets fill what they have and mark those specs and weights as from the source. Anything you edit or add is marked as yours. Manual products leave missing specs blank.
- **Fast weight entry**: `450`, `1.2 kg`, `1,000 g`, `2,4 kg`, `12 oz`, or `1 lb 2 oz`, with gram, ounce, or pound display
- **Local autosave**, JSON export and import, and light, dark, or system appearance

## Run locally

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:3000`.

## Build

```bash
npm run build
npm run preview
```

The production bundle is written to `dist/`.

## Data model

Kitnest stores a version 4 library under the `localStorage` key `feather.library.v3` (the old key is kept so existing saved data still loads). It has four record types:

- **Products** (`gear`): shared inventory records with name, brand, model, category, weight per unit, quantity, ownership status, notes, source name and URL, specs, optional image URL, and provenance for the weight and each spec (`source` or `user`)
- **Systems**: top-level groups such as Sleep and Shelter
- **Configurations**: editable versions inside a system
- **Components** (`requirements`): a configuration's functional roles with name, description, category, required/optional flag, quantity, note, suggested criteria, and `productIds` that point at zero or more products

Templates live in `src/data/templates.ts` as a static list of generic components with no brands, fake products, or weights. Applying a template adds a configuration and its components only.

Templates belong to one system, but a component inside a template can use another system's category. For example, the Bouldering kit template sits in Climbing and has an optional Pack or bouldering bag in the Packs & Carry category. The category groups components inside a configuration; it does not move the configuration to another system. Product categories in My Gear and the catalogue are separate labels, so any product can fill any component. One product in My Gear can fill this component and a component in a Packs & Carry configuration at the same time. Weight estimates stay per configuration.

### Readiness

Readiness comes from the products assigned to required components:

- Optional components never lower completion. Their assigned products count toward the configuration's estimated weight.
- Each required component fills its quantity from its assigned products in this order: Owned, Replace, Need, Want.
- Owned units count as covered. Replace units count as still needed and "to replace". Need and Want units count as "to get". Required units with no product assigned count as "unassigned" and still needed.
- Product ownership status belongs to the product in My Gear. Assigning it or checking readiness never changes it.
- Estimated weight uses only assigned products. Units with no product have no weight. Editing a product updates every component that references it.

Deleting a product unassigns it from every component (`productIds` is updated). Components are never deleted with a product; they simply become unfulfilled.

## Migration and backups

The saved key `feather.library.v3` now holds version 4 data. On load, a version 3 library upgrades automatically:

- Real products stay in My Gear once each. Brands, models, weights, specs, sources, notes, and ownership statuses are kept.
- Generic placeholder records created by version 3 templates (old template item names with no brand, model, source, specs, or image) leave My Gear and become generic components with their suggested criteria. This includes placeholders that were marked Owned.
- Links to real products become component `productIds`, so one product stays shared across configurations. Quantities, notes, and required/optional flags carry over.

On first load, Kitnest also still reads older `feather.library.v1` data and moves its gear records into the shared inventory. Item names, brands, categories, weights, specifications, sources, and notes are kept. Not-owned items become Need. Quantity uses the highest quantity shown for that item in an old pack, or 1. The eleven standard systems are added. Old packs are not turned into systems or configurations, and the old saved copy is left untouched.

**Download backup** exports version 4 JSON with products, systems, configurations, components, unit, and theme. **Import backup** merges by ID and never deletes local records. Version 3 backups upgrade on import. Version 1 and 2 backups bring in their products; old packs are skipped.

The storage keys keep the original `feather` prefix on purpose, so saved libraries and recovery copies made before the rename still load.

If the browser storage is full or blocked, Kitnest shows a warning instead of claiming the change was saved. If the saved library cannot be read, Kitnest starts fresh and keeps the original raw copy under `feather.library.v3.recovery`.

## Gear catalogue

The catalogue contains 3,400 presets. 1,196 come from [HikeLoad's public gear weight database](https://hikeload.com/gear/database) and 2,007 from [HikeLab's public gear database](https://hikelab.io/en/categories): brand, model, category, listed weight, and a direct item link. Kitnest adds activity tags and searchable specs. The other 197 cover water carry, pack covers, camp comfort, radios, hygiene, climbing, avalanche safety, mountaineering, caving, and water treatment, curated from brand catalogues. Weights are listed specifications, not measured values. Check the linked source before buying or relying on a number for a real trip.

## Deployment

Ready to deploy on Vercel from the `main` branch using the Vite preset:

- Build command: `npm run build`
- Output directory: `dist`
