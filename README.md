# Feather

A local-first gear locker and pack planner for every kind of adventure. Catalogue all of your gear, sort it into packs, and see at a glance what you own and what you still need.

Feather keeps everything in your browser — no account, no server, no tracking. Download a JSON backup whenever you want to move or restore your locker and packs.

## Features

- **Gear locker** with every item you own or want, grouped by category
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

## Data & backups

Every change is saved to `localStorage` under `feather.library.v1`. Older pack-only data is migrated automatically: each pack item becomes a locker record, so existing lists open with their gear intact.

The **Download** action exports the locker, packs, and weights as a JSON backup. **Upload** merges gear and packs by id (falling back to name), updating existing records instead of creating duplicates.

**Share** turns the active pack into a link with the pack and its referenced gear in the query string. Opening it loads the pack and any missing gear records into the recipient's local library; nothing is sent to a server. Older pack-only share links still work.

Deleting a pack removes the packing list but keeps the gear in the locker. Deleting a locker item removes it from every pack that uses it, after confirmation.

## Deployment

Ready to deploy on Vercel from the `main` branch using the Vite preset:

- Build command: `npm run build`
- Output directory: `dist`
