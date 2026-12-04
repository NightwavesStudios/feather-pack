# Feather

A local-first gear locker and pack planner for every kind of adventure. Catalogue all of your gear, sort it into packs, and see at a glance what you own and what you still need.

Feather keeps everything in your browser — no account, no server, no tracking. Download a JSON backup whenever you want to move or restore your locker and packs.

## Features

- **Gear locker** with every item you own or want, grouped by category
- **Searchable gear catalogue** with 1,269 source-linked presets covering hiking, backpacking, camping, climbing, mountaineering, caving and water treatment
- **Autofill from the catalogue** — pick a real model and Feather fills in its listed weight, category and adventure types
- **Have / need tracking** for each piece of gear, with weights for both
- **Activity readiness** across hiking, climbing, backpacking, caving, mountaineering, camping, and other adventures
- **Packs that share the locker** — add an item once, then pull it into any pack
- **Pack readiness** showing how much of a kit you already have, what is missing, and the missing weight
- **Add from locker** picker that sorts new pack items into matching categories
- **Used-in-pack counts** for every locker item
- Multiple packs with duplication, renaming, deletion, and an activity type
- Gear grouped into pack categories, with quantities and inline editing
- Base weight, worn weight, consumables and total weight, recalculated live
- Flexible weight entry: `450`, `1.2 kg`, `12 oz`, or `1 lb 2 oz`
- Grams, ounces, or pounds display, stored internally in grams
- Self-contained share links that carry the pack and its gear status in the URL
- Drag-and-drop reordering and cross-category moves on desktop
- Touch-friendly category picker for moving gear on phones
- Local autosave plus downloadable/uploadable JSON backups
- Responsive layout and system dark mode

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

## Gear catalogue

The **Add gear** dialog includes a searchable catalogue of 1,269 presets. 1,196 come from [HikeLoad's public gear weight database](https://hikeload.com/gear/database): brand, model, category, listed weight and a direct item link. Feather adds its own activity tags and derives searchable specs such as capacity, volume, rating or battery size where the model name makes them clear. The other 73 cover climbing, caving, mountaineering and water treatment; they are curated from the brands' own catalogues, and their source links open the brand catalogue page where the model can be found.

Selecting a preset fills the name, weight, category and activities. Its specs and source are saved with the locker item, and can be reopened under **Specs** in the locker. Weights are listed specifications, not independently measured, and vary by size, variant and model year — check the linked source before buying or packing for a real trip. HikeLoad and the brands are independent sources, not affiliated with Feather.

## Data & backups

Every change is saved to `localStorage` under `feather.library.v1`. Older pack-only data is migrated automatically: each pack item becomes a locker record, so existing lists open with their gear intact.

The **Download** action exports the locker, packs, and weights as a JSON backup. **Upload** merges gear and packs by id (falling back to name), updating existing records instead of creating duplicates.

**Share** turns the active pack into a link with the pack and its referenced gear in the query string. Opening it loads the pack and any missing gear records into the recipient's local library; nothing is sent to a server. Older pack-only share links still work.

Deleting a pack removes the packing list but keeps the gear in the locker. Deleting a locker item removes it from every pack that uses it, after confirmation.

## Deployment

Ready to deploy on Vercel from the `main` branch using the Vite preset:

- Build command: `npm run build`
- Output directory: `dist`
