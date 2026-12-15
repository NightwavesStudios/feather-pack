# Kitnest

A local-first workspace for building outdoor gear systems. Kitnest keeps one shared inventory, then lets you build systems and configurations around the activities, environments, and conditions you head out in.

Everything stays in your browser. No account, no server, no tracking. Download a JSON backup whenever you want a copy.

## Features

- **Systems** for Sleep, Shelter, Clothing, Cooking, Hydration, Navigation & Electronics, Climbing, Safety & Repair, and Personal & Comfort, plus custom systems
- **Configurations** inside each system, with rename, duplicate, and delete
- **Shared gear inventory**: configurations point to one gear record, so a pad or a tarp is never duplicated
- **Gear statuses**: Owned, Need, Want, Optional, and Replace, with optional quantities and notes per configuration
- **Readiness at a glance**: required items owned, still needed, to replace, optional and wanted items, and estimated required weight
- **My Gear**: one master inventory with search, category and status filters, shared usage links, and a source-backed catalogue of 1,269 presets
- **Templates**: 11 starting configurations for sleep, shelter, clothing, cooking, and climbing. Nothing new is marked as owned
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

Kitnest stores four record types under `localStorage` key `feather.library.v3`:

- **Gear**: shared inventory records (name, brand, model, category, weight per unit, quantity, status, notes, source, specs)
- **Systems**: top-level categories (Sleep, Shelter, and so on)
- **Configurations**: editable versions inside a system
- **Requirements**: links from a configuration to a gear record, with status, quantity, and a note

Templates live in `src/data/templates.ts` as a static list.

### Readiness

Requirement status drives readiness:

- Required items are **Owned**, **Need**, and **Replace**.
- Owned units count up to the gear quantity. A requirement for 2 with 1 owned counts as 1 owned and 1 still needed.
- **Want** and **Optional** never lower required completion.
- Estimated weight is `weight per unit × quantity` for required items.

Editing a gear record in My Gear updates every configuration that references it. Changing its status updates requirements that copied its old status. Optional requirements and local choices stay as they are. Marking a requirement Owned promotes the gear to Owned in My Gear.

## Migration and backups

On first load, Kitnest reads the older `feather.library.v1` data and moves its gear records into the new shared inventory. Item names, brands, categories, weights, specifications, sources, and notes are kept. Not-owned items become Need. Quantity uses the highest quantity shown for that item in an old pack, or 1. The nine standard systems are added. Old packs are not turned into systems or configurations, and the old saved copy is left untouched.

**Download backup** exports version 3 JSON with gear, systems, configurations, requirements, unit, and theme. **Import backup** merges by ID and never deletes local records. Version 1 and 2 backups bring in their gear (including gear derived from old pack items); old packs are skipped. Backups from the earlier Feather name import the same way.

The storage keys keep the original `feather` prefix on purpose, so saved libraries and recovery copies made before the rename still load.

If the browser storage is full or blocked, Kitnest shows a warning instead of claiming the change was saved. If the saved library cannot be read, Kitnest starts fresh and keeps the original raw copy under `feather.library.v3.recovery`.

## Gear catalogue

The catalogue contains 1,269 presets. 1,196 come from [HikeLoad's public gear weight database](https://hikeload.com/gear/database): brand, model, category, listed weight, and a direct item link. Kitnest adds activity tags and searchable specs. The other 73 cover climbing, caving, mountaineering, and water treatment, curated from brand catalogues. Weights are listed specifications, not measured values. Check the linked source before buying or relying on a number for a real trip.

## Deployment

Ready to deploy on Vercel from the `main` branch using the Vite preset:

- Build command: `npm run build`
- Output directory: `dist`
