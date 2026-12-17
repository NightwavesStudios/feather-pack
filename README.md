# Kitnest

**Know your gear. Build your setup. Get outside.**

Kitnest is a local-first web app for outdoor gear. It keeps one shared inventory of real products and lets you build activity-specific equipment setups from that inventory. For each setup, you can see what you own, what is missing, what you want to buy, and what needs replacing.

Everything stays in your browser. There is no account, server, or tracking. You can download a JSON backup at any time.

## 1. What Kitnest is

Kitnest is built around four ideas:

1. **Your gear is recorded once.** A product such as a sleeping pad lives in **My Gear** and can be used by any setup.
2. **A setup is a list of roles, not a shopping list of brands.** A setup asks for a requirement such as `Sleeping bag` or `Shelter`. You then assign real products from My Gear to fill that role.
3. **Gaps are visible.** A setup shows required units that have no product, need to be bought, or need to be replaced.
4. **The app works offline after loading.** Your library is stored in `localStorage` and saved after every change.

The product has **two main sections**:

- **Setups** — your specific setups for different activities, with the gear you have and the gear you do not have listed.
- **Gear** — all your gear organized by type and labeled with exactly what it is.

**Settings & Backup** is a utility screen for weight units, appearance, and backup or restore. It is not a third product section.

## 2. Product goals and basic workflow

| Workflow step | What you do | Where it happens | What Kitnest does |
| --- | --- | --- | --- |
| **1. Add your gear** | Record everything you own, with specifications, weight, quantity, and status. | **My Gear** → **Add product** or the built-in catalogue | Creates one shared product record. Weight is stored in grams per unit. Specs can be marked as source-listed or your own entry. |
| **2. Build your setups** | Create an activity-specific equipment list and assign products from your inventory. | **My Setups** → **Create a setup**, then **Add requirement** or open a requirement | Creates a setup with generic requirements. Products stay in My Gear and are linked by id. |
| **3. Identify gaps** | See what you are missing, what you want to buy, and what needs replacing. | Setup readiness panel, requirement rows, and My Gear status filters | Calculates required units owned, units without a product, units to get, and units to replace. |
| **4. Manage your equipment** | Keep inventory organized, up to date, and useful beyond individual trips. | **My Gear** | Search, filter, group by category, see which setups use a product, merge duplicates, edit once, and reuse everywhere. |

The intended result is simple: know what you have, know what each activity needs, and leave for the trip with a clear list.

## 3. The two sections

### 3.1 Setups

A **setup** is one personal equipment list for an activity or trip style, such as `Day hike`, `3-season backpacking`, or `Paddling`. You can keep several setups for the same activity when you need different versions.

#### My Setups

**My Setups** lists every setup as a card. Each card shows:

- The activity label.
- The setup name and description.
- A readiness bar and a completion label such as `All required gear owned` or `1 of 18 owned · 17 missing`.
- `No requirements yet` when the setup has no required equipment.

An empty library shows a clear starting point: create a setup from a suggested list or start from scratch.

#### Setup detail

Opening a setup shows the full equipment list.

**Readiness panel.** The top of the setup shows the required units you own, how many required units are still needed, and the gap breakdown:

- **`without a product`** — required units with no product assigned.
- **`to get`** — units assigned to a product with status **Need** or **Want**.
- **`to replace`** — units assigned to a product with status **Replace**.

When there are no gaps, the setup shows **`All required gear owned`**. Optional requirements never appear in required counts and never lower readiness.

**Container.** The container is the thing that carries or organizes the setup: a backpack, duffel, gear bin, or any other item. Pick an existing product from My Gear or type a custom name. The container is not a requirement, does not count toward readiness, and does not add requirements. If the container is a linked product, its status and weight are shown beside its name.

**Requirement groups.** Requirements are grouped by category. Standard categories appear first in this order:

`Sleep`, `Shelter`, `Clothing`, `Cooking`, `Hydration`, `Navigation & Electronics`, `Climbing`, `Safety & Repair`.

Custom categories follow in alphabetical order. Every requirement row shows the role name, description, suggested criteria, assigned product information, setup-specific note, quantity, and estimated weight.

#### Requirements

Requirements are the functional roles a setup needs. They are stored as `requirements` in the library.

| Field | Meaning |
| --- | --- |
| **Name** | The functional role, such as `Sleeping bag` or `Water filter`. A product name never replaces it. |
| **Category** | Grouping label inside the setup. The form suggests the eight standard categories and existing categories, and accepts custom text. |
| **Description** | What the role does in the setup. |
| **Required / Optional** | Optional requirements do not lower readiness. |
| **Quantity** | Whole number from 1 to 999. |
| **Suggested criteria** | Label/value guidance such as `R-value: 3 to 4` or `Capacity: 1 L each`. These are criteria for choosing a product, not product specs. |
| **Note** | Advice for this setup, such as `Check area rules.` |
| **Assigned products** | Zero or more product ids from My Gear. The same product can fill several requirements and several setups. |

Requirements can be added, edited, and removed directly in a setup. Removing a requirement never removes products from My Gear.

#### Assigning products to a requirement

A requirement can be fulfilled in three ways:

1. **My Gear** — choose an existing product. Products are ranked for the requirement so the closest matches and owned gear appear first.
2. **Catalogue** — search the built-in catalogue, fill a new product form from a preset, then add it to My Gear and assign it.
3. **New product** — create a product from scratch, add it to My Gear, and assign it.

A requirement can reference more than one product. Products stay in My Gear and can be reassigned or removed at any time. Removing an assignment does not delete the product.

#### Setup actions

- **Create from a starting point** — creates an editable setup with generic requirements.
- **Create from scratch** — creates an empty setup.
- **Duplicate an existing setup** — copies the setup, its requirements, its product links, and its container. Products themselves are not copied.
- **Edit setup details** — name, activity, and description.
- **Change or remove the container**.
- **Delete a setup** — removes the setup and its requirements. Products in My Gear stay. The confirmation explains how many requirements will be removed.

### 3.2 Gear

**My Gear** is one shared inventory of real products for every setup. Each product is stored once and shared by every setup that uses it.

#### Product records

| Field | Meaning |
| --- | --- |
| **Name** | What the product is, such as `NEMO Tensor sleeping pad`. |
| **Brand** and **Model** | Optional details. Used in display, search, duplicate detection, and catalogue matching. |
| **Category** | Free text that organizes the gear by type. The form suggests standard categories and existing categories. |
| **Weight per unit** | Stored in grams. Displayed in the chosen unit. |
| **Quantity** | Whole number from 1 to 999: units owned, or planned when the product is not owned yet. |
| **Ownership status** | One of `Owned`, `Need`, `Want`, or `Replace`. |
| **Notes** | Free text. |
| **Source name**, **Source URL**, **Image URL** | Optional source details. URLs must start with `http://` or `https://`. |
| **Specifications** | Up to 12 labelled values per product. Each value has an origin tag: `source` when listed by the linked source, or `user` when typed by hand. |
| **Weight origin** | `source` when filled from a catalogue preset, `user` when typed or edited. |

#### Ownership statuses

| Status | Meaning | Effect in a setup |
| --- | --- | --- |
| **Owned** | You have it. | Counts as owned and covered. |
| **Need** | Required, but not owned yet. | Counts as missing and `to get`. |
| **Want** | Wanted, but not essential. | Counts as missing and `to get` if it fills a required unit. |
| **Replace** | Owned, but you plan to replace it. | Counts as missing and `to replace`; it is not treated as covered. |

Ownership status belongs to the product. Assigning a product to a requirement never changes its status, and readiness checks never change it either.

#### My Gear view

- **Summary line** — total products, owned products, products to get (`Need` or `Replace`), and wanted products (`Want`).
- **Grouping by type** — products are grouped by category. Standard categories come first, then custom categories alphabetically. Each group header shows the count and total owned weight of the products currently shown in that group (weight per unit × quantity for `Owned` products).
- **Search** — matches name, brand, model, category, notes, and specifications.
- **Filters** — filter by category and by ownership status (`All`, `Owned`, `Need`, `Want`, `Replace`). A **Clear filters** action appears when any filter or search is active.
- **Product row** — displays the product name, brand/model/category subtitle, specs, weight per unit (and quantity when above 1), status badge, image when provided, notes, source link, and `Used in N setup(s)` links back to each setup that uses it as a requirement or container.
- **Possible duplicates** — a warning panel lists records that look the same. You choose the record to keep, then merge. Assignments, notes, specs, and missing details move to the kept record.
- **Add or edit** — opens a sheet form. When a name, brand, model, or source link matches an existing product, the form warns `Already in My Gear` and says to add it only if it is a different product. If it is the same product, merge the records in the duplicate panel instead.

Deleting a product unassigns it from every requirement and removes its link from containers. Requirements and setups stay in place. Editing a product updates every setup that references it.

#### Adding from the catalogue

The product form includes a catalogue picker. Selecting a preset fills the form with its name, brand, model, category, listed weight, source, and specifications. Source specs are marked `source` and the listed weight is kept exactly in grams. A new product form starts in `Owned` status. You review the values and save the product to My Gear; catalogue presets are not saved gear records by themselves.

### 3.3 Settings & Backup

**Settings / Backup** contains:

- **Weight units** — Grams (`g`), Ounces (`oz`), or Pounds (`lb`). Weights are always stored in grams and converted only for display.
- **Appearance** — `System` follows the device setting, or force `Light` or `Dark`.
- **Backup & restore** — shows counts of products, setups, and requirements, with **Download backup** and **Import backup**.
- **Local-first note** — no account, server, or tracking; data stays in the browser until exported.

## 4. How Kitnest works

### 4.1 Stack and entry

- **React 19** with TypeScript.
- **Vite 6** for development and production builds.
- No router library: the app uses hash routes and a small `parseRoute` function.
- No state library: `App.tsx` owns one `Library` object and passes actions down to components.
- No backend and no database: data is saved in browser `localStorage`.

`index.html` loads `/src/main.tsx`, which mounts `App` into `#root`.

### 4.2 Runtime data flow

```text
User interaction (click, form submit, file import)
        │
        ▼
Component handler (sheet, form, view)
        │ calls a callback prop
        ▼
App.tsx action
        │ uses a pure helper or factory and calls setLibrary(...)
        ▼
New Library object in React state
        │ React re-renders views with derived data
        ▼
useEffect([library]) → saveLibrary(library) → localStorage
```

Key runtime behaviour in `src/App.tsx`:

- The library is loaded once with `useState(() => loadLibrary())`.
- Every change creates a new `Library` object. Derived values such as readiness, usage, duplicate groups, and filtered lists use `useMemo` or pure helpers.
- An effect saves the library after every change with `saveLibrary`. If saving fails (storage full or blocked), `saveFailed` becomes true, the sidebar shows `Not saved. Storage is full or blocked.`, a toast explains the problem, and the app keeps working in memory for the session.
- A theme effect sets `document.documentElement[data-theme]` to `light` or `dark`, or removes it for `system`.
- A title effect sets the browser tab title for the current route.
- A `hashchange` listener updates the current route. Navigation changes `window.location.hash`, and each route change scrolls to the top.
- Short messages appear in a toast (`role="status"`) and clear after 3.8 seconds.
- Destructive actions open `ConfirmDialog` first. The confirmation message states what will be removed and what will stay.

### 4.3 Routes

Kitnest uses hash routes, so it works as a static site without server rewrites:

| Hash route | Screen |
| --- | --- |
| `#/setups` | My Setups |
| `#/setups/:setupId` | One setup detail |
| `#/gear` | My Gear |
| `#/settings` | Settings / Backup |

Old or unknown links:

- `#/systems` opens My Setups.
- `#/systems/:systemId/configs/:configId` opens the setup with that configuration id.
- `#/discover`, `#/templates`, and other unknown paths fall back to My Setups.
- `#/setups/:setupId` for a missing setup shows `This setup is not here.` with links back to My Setups and My Gear.

The layout has a desktop sidebar (brand, **My Setups**, **My Gear**, Settings & Backup link, autosave note) and a mobile top bar plus bottom tab bar (**My Setups**, **My Gear**, and a Settings link in the top bar). Desktop navigation links show setup and product counts next to their names.

### 4.4 Records and links

Kitnest has three record types. Products are shared; requirements point to products by id.

```text
Library (version 5)
├── Setup (3-season backpacking)
│   ├── Container (optional; product id or custom name)
│   └── Requirement (Insulated sleeping pad)
│       └── productIds → Product in My Gear (NEMO Tensor sleeping pad)
└── Product (NEMO Tensor sleeping pad)
    └── also used by other requirements, setups, or containers
```

The main TypeScript shapes in `src/types.ts` are:

```ts
export type Unit = "metric" | "imperial" | "pounds";
export type ThemePreference = "system" | "light" | "dark";
export type InventoryStatus = "owned" | "need" | "want" | "replace";
export type GearStatus = InventoryStatus | "optional";
export type SourceOrigin = "source" | "user";

export interface Gear {
  id: string;
  name: string;
  brand?: string;
  model?: string;
  category: string;
  grams: number;          // weight per unit, stored in grams
  quantity: number;       // 1–999
  status: InventoryStatus;
  notes?: string;
  sourceName?: string;
  sourceUrl?: string;
  specs?: GearSpec[];     // { label, value, origin? }
  imageUrl?: string;
  weightSource: SourceOrigin;
}

export interface Setup {
  id: string;
  name: string;
  activity: string;
  description?: string;
  container?: { name: string; gearId?: string };
  createdAt: number;
}

export interface Requirement {
  id: string;
  setupId: string;
  name: string;
  description?: string;
  category: string;
  optional: boolean;
  qty: number;            // 1–999
  note?: string;
  specs?: GearSpec[];     // suggested criteria
  productIds: string[];
}

export interface Library {
  version: 5;
  unit: Unit;
  theme: ThemePreference;
  gear: Gear[];
  setups: Setup[];
  requirements: Requirement[];
}
```

### 4.5 Code map

#### Libraries (`src/lib/`)

| File | Responsibility |
| --- | --- |
| `systems.ts` | Status labels and checks, category ordering, `requirementSummary`, `setupReadiness`, `gearUsageMap`, `gearSubtitle`, `uniqueSetupName`, setup and requirement update helpers, delete helpers, duplication, and `applyStartingPoint`. |
| `library.ts` | Storage keys, `loadLibrary`, `saveLibrary`, normalisation, version 1–4 upgrades, backup download, backup parsing, and `mergeImportedLibrary`. |
| `factories.ts` | Validated constructors: `clampQuantity`, `makeGear`, `makeSetup`, `makeRequirement`, and `draftFromCatalog`. |
| `weight.ts` | `parseWeight`, `formatWeight`, `formatWeightInput`, `unitSuffix`, and `MAX_WEIGHT_GRAMS`. |
| `duplicates.ts` | Duplicate detection (`findDuplicateGroups`), inline possible-match checks, and merge logic (`mergeGearRecords`, `mergeGearDuplicates`). |
| `recommend.ts` | `rankGear`, which orders My Gear products for a requirement and returns a match label. |
| `activities.ts` | Activity ids and labels used by the catalogue and legacy setup upgrade. |
| `ids.ts` | Short id generator with prefixes such as `gear_`, `setup_`, and `req_`. |

#### Data (`src/data/`)

| File | Responsibility |
| --- | --- |
| `startingPoints.ts` | 13 suggested starting points with 208 generic requirement components. |
| `legacyPlaceholders.ts` | Lookup table that turns old version 3 template placeholder names into generic requirements. |
| `systems.ts` | The eight standard requirement categories in display order. |
| `catalog/types.ts` | `CatalogItem` shape. |
| `catalog/index.ts` | Merges all catalogue groups, exposes `CATALOG_COUNT`, builds the search index, and implements `searchCatalog`, `countCatalogMatches`, and `suggestedCatalogSearches`. |
| `catalog/hikeload.ts` | HikeLoad presets. |
| `catalog/hikelab-*.ts` | HikeLab presets (sleep, shelter, packs/kitchen/water, care/tools/storage). |
| `catalog/curated-*.ts`, `catalog/specialty.ts` | Curated and specialty presets. |
| `catalog/rei-climbing-*.ts` | REI-sourced climbing presets. |
| `catalog/harvested/` | Generated harvested presets, one file per source plus an `index.ts` barrel. Do not edit these by hand. |

#### Components (`src/components/`)

| Component | Role |
| --- | --- |
| `MySetupsView.tsx` | Setup cards with readiness, empty state, and Create a setup entry. |
| `SetupDetailView.tsx` | Setup header, actions, readiness panel, container, grouped requirement rows, and nested sheets. |
| `SetupDetailsSheet.tsx` | Edit setup name, activity, and description. |
| `CreateSetupSheet.tsx` | Create a setup from a starting point, from scratch, or by duplicating an existing setup. |
| `ContainerSheet.tsx` | Pick a product as container or enter a custom container name. |
| `RequirementSheet.tsx` | Add or edit a requirement, manage product assignments, and pick products from My Gear, catalogue, or a new product form. |
| `MyGearView.tsx` | Search, filters, category groups, product rows, usage links, duplicate panel, and add/edit/delete entry points. |
| `GearForm.tsx` | Add/edit product form, weight parsing, specs, source fields, catalogue picker, and duplicate warning. |
| `GearDialog.tsx` | Modal wrapper around `GearForm`. |
| `CatalogPicker.tsx` | Lazy-loads `CatalogSearch` with a loading fallback. |
| `CatalogSearch.tsx` | Catalogue search input, results, selected preset, and weight caveat. |
| `SettingsView.tsx` | Units, appearance, backup stats, download, and file import. |
| `Sheet.tsx` | Accessible modal sheet shell with focus handling, Escape to close, and backdrop click. |
| `ConfirmDialog.tsx` | Confirmation prompt for destructive actions. |
| `QuantityStepper.tsx` | Plus/minus quantity control. |
| `StatusBadge.tsx` | Status label badge. |
| `icons.tsx` | Inline SVG icons and brand mark. |

Styles live in `src/styles.css` and `src/requirements.css`.

### 4.6 Main flows in code

#### Create a setup

- **Starting point:** `CreateSetupSheet` calls `handleUseStartingPoint` → `applyStartingPoint(library, startingPoint)` creates a setup from the starting point name, activity, and description, and creates one `Requirement` per component with `productIds: []`. The new setup is saved, My Gear is untouched, and the app opens the setup detail.
- **Scratch:** `createScratchSetup` calls `makeSetup` with a unique setup name and opens the empty setup.
- **Duplicate:** `duplicateSetupInLibrary` copies the setup with a unique `... copy` name, copies each requirement with a new id and the same `productIds`, and clones the container. Products are not copied.

`uniqueSetupName` adds ` 2`, ` 3`, and so on when a setup name is already used.

#### Edit a requirement and assign products

`SetupDetailView` opens `RequirementSheet`. If the requirement has no assigned products, the sheet opens directly on the product picker.

- The **My Gear** tab lists products in `rankGear` order with a match label such as `Suggested · Name and category match`.
- The **Catalogue** tab searches presets. Selecting a preset opens the product form prefilled from that preset.
- The **New product** tab opens an empty product form.
- Creating a product calls `App.createProduct` and returns the new product so the sheet can assign its id.
- Saving the requirement calls `updateRequirementInLibrary` (or `createRequirement` for a new one), which validates ids and keeps only products that still exist in My Gear.

#### Add or edit a product

`GearForm` parses weight text with `parseWeight` using the current display unit. If a catalogue preset was selected and the weight field was not edited, the exact source grams are kept. `makeGear` cleans text, clamps quantity, keeps valid HTTP(S) URLs, drops empty specs, and normalises the status.

When the product is saved, `createProduct` adds it to the front of `library.gear`; `updateGear` replaces the matching shared record through `updateGearInLibrary`, so every setup sees the change immediately.

#### Delete a product or setup

- `deleteGearFromLibrary` removes the product, removes its id from every requirement's `productIds`, and strips `gearId` from any setup container that used it (the container name stays as custom text).
- `deleteSetupFromLibrary` removes the setup and all requirements with that `setupId`. Products stay.

#### Import a backup

`SettingsView` reads the file text and calls `App.handleImport` → `readBackupFile(text)` → `mergeImportedLibrary(library, bundle)` → `setLibrary`. The returned `MergeResult` becomes the toast text through `describeImport`.

## 5. Calculations and rules

### 5.1 Requirement allocation

`requirementSummary(requirement, gearById)` decides how assigned products fill a requirement's quantity. It runs in this order:

1. Collect products whose ids still exist in My Gear, in assignment order.
2. Sort them by ownership status: **Owned**, then **Replace**, then **Need**, then **Want**.
3. Fill units up to the requirement quantity. Each product contributes at most its own quantity.
4. Count allocated units by status:
   - `ownedUnits` → covered.
   - `replaceUnits` → missing and reported as `to replace`.
   - `toGetUnits` (Need and Want) → missing and reported as `to get`.
5. Any remaining units with no product → `unassignedUnits`, reported as `without a product`.
6. `missingUnits = toGetUnits + replaceUnits + unassignedUnits`.
7. Derive the display status for the requirement:
   - Optional requirement → `optional`.
   - `missingUnits === 0` → `owned`.
   - No unassigned and no to-get units, but some replace units → `replace`.
   - Otherwise → `need`.

Example: a requirement needs 3 units. Assigned products are Owned ×1 (300 g), Replace ×1 (400 g), and Need ×1 (200 g). Result: 1 owned, 1 to replace, 1 to get, 0 without a product, 2 still needed, status `need`, estimated weight 900 g.

### 5.2 Setup readiness

`setupReadiness(setupId, requirements, gearById)` sums every requirement in the setup:

- **Optional requirements are skipped** for required counts. Their units are counted only in `optionalUnits`.
- Required units, owned units, to-get units, replace units, unassigned units, and still-needed units are added up.
- `ratio = ownedUnits / requiredUnits` (0 when there are no required units).
- `ready = requiredUnits > 0 && stillNeededUnits === 0`.

What the UI shows:

- Setup card: progress bar and `N of M owned` or `All required gear owned`; `N missing` when units are still needed; `No requirements yet` when there are no required units.
- Setup detail: `N of M required owned`, `N still needed` or `All required gear owned`, plus gap facts for `without a product`, `to get`, and `to replace`.
- Requirement row: derived status badge, partial ownership text such as `You own 1 of 2 · 1 still needed`, and estimated weight.

A product with quantity 2 can fill 2 units of a requirement with quantity 2. A product with quantity 1 fills only 1 unit even if it is assigned to several requirements; each requirement evaluates its own allocation independently.

### 5.3 Weight

**Storage.** Weight is stored as an integer number of grams per unit on each product. `MAX_WEIGHT_GRAMS` is 10,000,000 g. A blank weight is stored as 0 g.

**Accepted input.** `parseWeight(raw, unit)` accepts:

- `450`
- `450 g`
- `1.2 kg`
- `1,000 g`
- `2,4 kg`
- `12 oz`
- `1 lb 2 oz`

A bare number uses the current display unit: grams in metric, ounces in imperial, pounds in pounds mode. Unit words always override the display unit. A weight that is invalid or above the maximum is rejected and the form shows an error.

**Display.**

- Grams (`metric`): values below 1,000 show as `g`; larger values show as `kg` with up to 2 decimals.
- Ounces (`imperial`): values below 16 oz show as `oz`; larger values show as `lb`.
- Pounds (`pounds`): always `lb`.

**Where weight is shown.**

- On each requirement row: `estimatedWeight` is the sum of allocated units × each product's grams. Unassigned units add no weight. Units assigned beyond the requirement's quantity are ignored. Optional requirements also show their assigned weight.
- On each My Gear category header: total owned weight = grams × quantity for products with status `Owned` in that category.
- On a setup container line: the linked container product's per-unit weight and status, when the container is a product.

`requirementSummary` also computes `ownedWeight` and `missingWeight`, but the current UI does not show a setup-wide total weight or a setup-wide "weight to get". Weight is shown per requirement and per My Gear category, not summed across setups. A shared product contributes its weight to each requirement and setup that uses it separately.

### 5.4 Product suggestion ranking

When you assign a product to a requirement, `rankGear(gear, context, query?)` in `src/lib/recommend.ts` orders My Gear products:

- It tokenises the requirement name, category, description, note, and criteria, plus each product's name, brand, model, category, notes, and specs.
- Exact category matches add 42 points; related category matches add 26.
- Name tokens weigh more than description tokens; criteria matches add smaller scores, capped.
- Status adds a boost: Owned +16, Need +8, Replace +5, Want +3.
- A search query adds exact/prefix/substring name and token points.
- Ties sort by score, then status order (Owned, Need, Replace, Want), then lightest weight, then name and id.

The result includes a label such as `Name and category match`, `Name match`, `Category match`, or `Criteria match`. The picker shows `Suggested · ...` for these matches.

### 5.5 Duplicate detection and merge

`findDuplicateGroups(gear)` uses union-find over normalised keys:

- Normalised product name (at least 2 characters).
- Normalised `brand|model` when both exist.
- Normalised `brand model` as a name key.
- Normalised source URL (lowercase, trailing slashes removed, HTTP(S) only).

Products that share any key are grouped. `suggestedKeepId` picks the most complete record by scoring brand (+2), model (+2), weight (+3), source weight (+1), notes (+2), source URL (+1), image URL (+1), specs (up to +4), and Owned status (+2).

`mergeGearRecords(keep, duplicates)` fills missing brand, model, category, weight if keep has 0 g, source name, source URL, image URL, notes (deduplicated, joined with newlines), and specs (deduplicated by label and value). `mergeGearDuplicates` then:

- Replaces duplicate ids in every requirement with the kept id and removes repeated ids.
- Updates containers that pointed at a duplicate to point at the kept record and uses the kept name.
- Removes the duplicate products from My Gear.

`findPossibleMatches` powers the inline warning in the product form. It uses the same keys and ignores the product being edited.

### 5.6 Catalogue search

`src/data/catalog/index.ts` builds `SEARCH_INDEX` once from all catalogue presets. Each entry stores a lowercase haystack containing name, brand, model, category, activity labels, and all spec labels and values.

- Search requires at least 2 characters in the UI. `CatalogSearch` calls `searchCatalog(query, 10, context)` and `countCatalogMatches(query)`.
- Every query token must appear in the haystack.
- Results are scored by name prefix (+120), name substring (+55), brand prefix (+40), exact category (+30), token prefixes, a small boost for non-HikeLoad sources, and requirement context (category match up to +36, related category up to +16, context tokens up to +60 total).
- Results sort by score, then name, then weight. The UI shows the 10 best matches and the total match count.
- Suggested searches come from the requirement context (for example `Sleep` suggests sleeping bag, sleeping pad, pillow, quilt, liner) plus popular searches such as `tent`, `sleeping pad`, `backpack`, `stove`, `headlamp`, `harness`, and `climbing shoes`.
- The catalogue is loaded lazily through `CatalogPicker`, so it is not in the first page bundle. The production build emits it as a separate `CatalogSearch` chunk.

## 6. Starting points

A **starting point** is a ready-made generic equipment list. `src/data/startingPoints.ts` contains **13 starting points** across **9 activities**, with **208 requirement components** in total: **163 required** and **45 optional**.

| Starting point | Activity | Components |
| --- | --- | ---: |
| Day hike | Hiking | 13 |
| 3-season backpacking | Backpacking | 19 |
| Winter backpacking | Backpacking | 21 |
| Camping | Camping | 13 |
| Bouldering | Climbing | 6 |
| Sport and top-rope climbing | Climbing | 10 |
| Trad and multi-pitch climbing | Climbing | 15 |
| Via ferrata | Climbing | 11 |
| Alpine mountaineering | Mountaineering | 25 |
| Caving | Caving | 13 |
| Bikepacking | Bikepacking | 22 |
| Paddling | Paddling | 18 |
| Ski touring | Ski touring | 22 |

What each starting point covers (optional components marked with *opt*):

- **Day hike** — water bottles, *opt* water filter, trail shoes or hiking boots, hiking socks, shorts or trousers, sun hoodie or lightweight top, fleece or midlayer, rain jacket, map and compass, smartphone with offline maps, headlamp, whistle, emergency blanket or bivy.
- **3-season backpacking** — backpacking tent, stakes and guylines, sleeping bag, insulated sleeping pad, canister stove, cook pot and spork, water filter, water bottles, rain jacket, fleece or midlayer, hiking trousers, hiking socks, hiking boots or trail shoes, map and compass, smartphone with offline maps, headlamp, *opt* power bank, *opt* emergency blanket or bivy, *opt* bear canister.
- **Winter backpacking** — 4-season tent, snow stakes and guylines, winter sleeping bag, insulated sleeping pad, *opt* closed-cell foam pad, canister stove, cook pot, insulated bottles, base layer top and bottoms, insulated jacket, waterproof shell jacket, softshell or insulated trousers, warm hat and balaclava, insulated gloves or mittens, snow goggles or sunglasses, insulated boots, *opt* gaiters, headlamp, map, compass and offline maps, *opt* emergency blanket or bivy, *opt* avalanche safety kit.
- **Camping** — tent or hammock shelter, stakes and guylines, sleeping bag or quilt, sleeping pad, camp stove, cook pot and sporks, water container and bottles, *opt* water filter, headlamp, *opt* lantern, warm layer or fleece, lightweight rain jacket, *opt* bear canister.
- **Bouldering** — climbing shoes, chalk bag, crash pad, water bottle, *opt* boulder brush, *opt* finger tape.
- **Sport and top-rope climbing** — dynamic climbing rope, harness, belay device, locking carabiners, quickdraws, *opt* anchor sling or cordelette, climbing helmet, climbing shoes, water bottle, *opt* headlamp.
- **Trad and multi-pitch climbing** — dynamic climbing rope, trad rack (cams and nuts), nut tool, quickdraws, slings and anchor material, harness, belay device and locking carabiner, climbing helmet, climbing shoes, *opt* approach shoes, *opt* insulated belay jacket, headlamp, water bottle, *opt* emergency blanket or bivy.
- **Via ferrata** — via ferrata lanyard set, harness, helmet, gloves, approach shoes, lightweight rain jacket, *opt* fleece or midlayer, water bottle, *opt* headlamp, whistle, *opt* emergency blanket.
- **Alpine mountaineering** — base layer, fleece or insulated midlayer, insulated belay jacket, waterproof hardshell jacket, hardshell bib trousers, warm hat and balaclava, insulated gloves, glacier glasses or goggles, mountaineering boots, *opt* gaiters, crampons, ice axe, harness, glacier rope, crevasse rescue kit, belay device and locking carabiner, *opt* ice screws, climbing helmet, avalanche rescue kit, headlamp, map, compass and offline maps, insulated water bottle, emergency bivy or blanket, *opt* trekking poles, *opt* satellite messenger.
- **Caving** — caving helmet, three light sources, coveralls or caving suit, warm base layer, knee pads, *opt* elbow pads, gloves, caving boots, *opt* caving harness and cow's tail, water bottles, cave map and route notes, emergency blanket, whistle.
- **Bikepacking** — bikepacking bike, bike helmet, bike lights, flat repair kit, multi-tool, *opt* bike lock, water bottles or hydration pack, *opt* water filter, tent or bivy, sleeping bag or quilt, sleeping pad, *opt* camp stove and cook pot, cycling shoes or trail shoes, cycling or hiking socks, padded bike shorts or liner, insulated jacket or fleece, lightweight rain jacket, *opt* warm hat and gloves, headlamp, phone mount with offline maps, *opt* power bank, *opt* emergency blanket or bivy.
- **Paddling** — kayak, canoe or packraft, paddle, life jacket (PFD), *opt* spray skirt, *opt* inflation pump or bag, *opt* bilge pump or sponge, water shoes, waterproof paddling jacket, *opt* wetsuit or dry suit, sun hat or cap, water bottles, *opt* water filter, map and waterproof case, *opt* phone in waterproof case, headlamp, *opt* throw bag, *opt* boat repair kit, emergency blanket or bivy.
- **Ski touring** — touring skis or splitboard, touring boots, climbing skins, ski poles, ski helmet, ski goggles, avalanche rescue kit, base layer, insulated jacket, waterproof shell jacket, waterproof shell trousers, warm hat, *opt* neck gaiter or balaclava, ski gloves, ski socks, insulated water bottle or hydration bladder, headlamp, map, compass and offline maps, *opt* power bank, emergency bivy or blanket, *opt* ski repair kit, *opt* glacier travel kit.

Rules for starting points:

- Applying a starting point creates a new setup with its activity, description, and generic requirements. Every requirement can be edited or removed.
- Starting points never add products to My Gear and never change My Gear.
- Starting points do not add a pack or bag. Pick the container in the **Container** section at the top of the setup.
- Starting points list **core, non-perishable gear only**. They leave out food, fuel, first-aid supplies, sunscreen, toiletries, and other consumables and comfort extras. Add those as requirements if you want them.
- Starting points contain generic requirement names, descriptions, suggested criteria, and notes. They contain no brands, product records, or weights.
- Requirements use the eight standard categories plus `Footwear`, `Bike`, `Caving`, `Paddling`, and `Snow`. Every starting point has at least 4 required components and between 5 and 30 components in total.
- `applyStartingPoint` uses `uniqueSetupName`, so applying the same starting point again creates a suffixed name such as `Day hike 2` instead of a duplicate name.

Kitnest used to store gear in **systems** and **configurations** (version 4 and earlier). Version 5 libraries store **setups** and **requirements** instead. Old data upgrades on load and on import. Old version 3 template placeholder products become generic requirements through `legacyPlaceholders.ts`, and links to real products become requirement product links.

## 7. Gear catalogue

The catalogue contains 44,188 source-linked presets:

- 1,189 from [HikeLoad's public gear weight database](https://hikeload.com/gear/database).
- 2,007 from [HikeLab's public gear database](https://hikelab.io/en/categories).
- 270 curated items from brand catalogues covering water carry, pack covers, camp comfort, radios, hygiene, climbing, avalanche safety, mountaineering, caving, and water treatment.
- 140 climbing presets sourced from REI product pages. This is a starter set for REI's climbing assortment, not every product REI sells. It covers harnesses, helmets, chalk and chalk bags, crash pads, carabiners, quickdraws, belay and rappel devices, pulleys, ascenders, ropes, cams, nuts, slings, ice and snow anchors, climbing and approach shoes, crag and alpine packs, ice axes, crampons, and avalanche rescue gear. Brands include Black Diamond, Petzl, La Sportiva, Edelrid, Mammut, Metolius, CAMP, Scarpa, Evolv, Tenaya, Butora, Ocun, Five Ten, Wild Country, DMM, Trango, Sterling, Beal, BlueWater, Blue Ice, Grivel, Ortovox, and Backcountry Access. Weights come from REI Technical Specs (or grams per meter for ropes) and can vary by size or package.
- 40,582 harvested presets from 231 public brand and shop product feeds (Shopify `/products.json`), collected by `scripts/catalog-harvester/harvest.mjs` on 2026-12-16. Each source, its terms page, `robots.txt` check, and weight policy is recorded in `scripts/catalog-harvester/sources.json`. This round screened 296 candidate domains (216 fresh and 80 retries), added 31 feeds and grew the catalogue by 7,568 items: Clothing +1,750, Bike Gear +1,164, Packs +897, Accessories +564, Water +461, Kitchen +377, Climbing +319, Footwear +319, Repair +228, Shelter +221, Safety +193, Sleep +170, Tools +151, Lighting +142, First Aid +141, Bikes +134, Electronics +113, Trekking +87, Mountaineering +68, Navigation +38, Hygiene +31. The full harvested catalogue by category is Clothing 10,761, Bike Gear 5,349, Accessories 3,675, Packs 3,004, Climbing 2,373, Kitchen 2,072, Footwear 1,617, Lighting 1,517, Sleep 1,329, Shelter 1,217, Water 1,165, Electronics 1,056, Tools 952, Hygiene 810, Navigation 781, Bikes 566, First Aid 532, Safety 488, Repair 480, Mountaineering 474, Trekking 364. Every harvested item has a real source link and a listed weight in grams; perishables such as chalk, fuel, gas, food, and sunscreen are skipped, and brand + model duplicates are removed against the whole catalogue. Colourways of one model merge into one base model, with the trusted weight kept and the colours listed in the weight note and `Colours` specification.

### Catalogue item shape

Each preset has a name, brand, model, category, weight in grams, activity tags, searchable specifications, a direct HTTPS source link, and (for harvested items) a weight note. `CatalogItem` is defined in `src/data/catalog/types.ts`:

```ts
export interface CatalogItem {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: string;
  activities: Activity[];
  grams: number;
  specs: GearSpec[];
  source: { name: string; url: string };
  weightNote?: string;
}
```

### Catalogue behaviour

- Catalogue data is merged in `src/data/catalog/index.ts` from HikeLoad, HikeLab, curated, REI, specialty, and harvested modules. `CATALOG_COUNT` is the total array length.
- Search starts at two characters and returns the 10 best matches, with a total match count.
- Results sort by relevance, then name, then weight.
- Selecting a preset fills the product form with its name, brand, model, category, weight, source name, source URL, and specifications. Source values are marked as `source`.
- A product created from the catalogue keeps the listed grams exactly unless you edit the weight field, which marks the weight as your own entry.
- The catalogue is loaded lazily, so it stays out of the first page load.
- Weights are listed specifications, not measured values. Size, colour, year, and included items can change the number on the product page. Check the linked source before buying or relying on a number for a real trip.

### Harvester

`scripts/catalog-harvester/` holds the tooling that builds the harvested presets:

| File | Purpose |
| --- | --- |
| `harvest.mjs` | Reads `sources.json`, checks each source's `robots.txt`, downloads product feeds, filters and classifies items, deduplicates, merges colourways, writes `src/data/catalog/harvested/*.ts`, and updates `report.json`. |
| `weights.mjs` | Weight parsing helpers for product descriptions. |
| `classify.mjs` | Keyword category rules and per-category weight limits. |
| `colorways.mjs` | Colourway parsing and merge helpers. |
| `sources.json` | Source registry with feed, terms URL, robots/terms note, weight mode, category mapping, and skip rules. |
| `report.json` | Summary of the last harvest: counts, per-source results, robots status, and skipped reasons. |
| `validate.mjs` | Catalogue, source, report, README, starting point, legacy, and lifecycle checks. |
| `README.md` | Harvester policy, commands, and how to add a source. |

`node scripts/catalog-harvester/harvest.mjs` rebuilds harvested presets. Add `--cache <dir>` to reuse downloaded feed JSON. The harvester uses a descriptive user agent, waits 250 ms between page requests, skips sources whose `robots.txt` does not allow `/products.json`, skips consumables and bundles, requires a real source and usable weight, and stores no product images.

## 8. Storage, migrations, and backups

### 8.1 Local storage and autosave

| Key | Purpose |
| --- | --- |
| `feather.library.v3` | Current library, version 5. The older `feather` prefix is kept on purpose so saved libraries and recovery copies still load after the rename to Kitnest. |
| `feather.library.v1` | Older library key, read only on first load when no current library exists. |
| `feather.library.v3.recovery` | Raw copy of unreadable saved data, written once when the current key cannot be parsed or has a bad shape. |

- `loadLibrary()` reads the current key first, then the old v1 key, then starts empty.
- Normal loading cleans data with `normalizeV5Library`: trims text, drops records without required names, clamps quantity, removes duplicate ids, fixes missing fields, keeps only valid HTTP(S) URLs, drops links to missing gear or missing setups, and removes missing products from requirement links.
- `saveLibrary` writes the whole library as JSON after each change. If `localStorage.setItem` throws, the app shows `Not saved. Storage is full or blocked.` and keeps the session's changes in memory.
- If the saved library cannot be read, the original raw string is copied to `feather.library.v3.recovery` if that key is empty, and Kitnest starts with a fresh empty library. A toast says a recovery copy is kept.
- Changing the hash route never clears data. Clearing site storage deletes the local library unless you downloaded a backup.

### 8.2 Version 5 library shape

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

### 8.3 Upgrades

| Old data | Upgrade behaviour |
| --- | --- |
| **Version 4** (`systems`, `configurations`, `requirements`) | Each configuration becomes a setup. Activity comes from the old system name when it matches a known activity, otherwise the system name or `Other adventure`. Requirements keep their data and move from `configurationId` to `setupId`. Systems are not kept. |
| **Version 3** (`gear`, `systems`, `configurations`, `requirements` with `gearId`) | Real products stay in My Gear once each. Generic placeholder products from old templates are converted into requirements using `legacyPlaceholders.ts` (name, description, category, suggested criteria). Links to real products become requirement `productIds` and the requirement gets a generic role name such as `Sleeping pad` or `Shelter`. The result then upgrades to version 5. |
| **Version 1 and 2 / pack-based** (arrays, or objects with `packs`, `lists`, `categories`, or `gear`) | Product records are preserved and deduplicated by name and weight. Old packs and lists are not turned into setups. |
| **Unknown or newer** | A file with a numeric version above 5 is rejected with a clear error. Unrecognised JSON is rejected as not a Kitnest backup. |

Load and import share the same upgrade functions. Load shows `Your saved setups moved to the new library.` after a migration.

### 8.4 Download backup

`Download backup` creates `kitnest-backup-YYYY-MM-DD.json` containing:

```json
{
  "app": "kitnest",
  "version": 5,
  "exportedAt": "2026-12-17T00:00:00.000Z",
  "unit": "metric",
  "theme": "system",
  "gear": [],
  "setups": [],
  "requirements": []
}
```

The backup includes the selected unit and theme. It is a plain JSON file downloaded from the browser; no network request is made.

### 8.5 Import and merge

`readBackupFile` parses JSON and converts old shapes. `mergeImportedLibrary` merges the incoming library into the current one:

- **Products:** match by id, then by lowercase `name|brand|model`. New products are added. Matching products with identical content are skipped. Matching products with different content are replaced in place while keeping the local id; all requirement and container links are remapped through an id map.
- **Setups:** match by id, then by lowercase `name|activity`. New setups are added; different matching setups are updated in place.
- **Requirements:** match by id, then by `setupId|name`. Product ids are remapped to kept local product ids. New requirements are added; different matching requirements are updated in place.
- Local records are never deleted by an import. `unit` and `theme` stay as they are in the current library.
- Version 1–4 backups upgrade before merging. Version 1/2 backups bring in products only; old packs are ignored and the import message says so.
- The result reports added and updated products, setups, and requirements. Importing the same unchanged backup again returns `That backup is already in your library.` and adds nothing.
- Container product links in imports are remapped when the incoming container points at a product that was merged or kept.

## 9. Project structure

```text
index.html                     HTML entry, meta tags, Google Fonts links
vite.config.ts                 Vite React configuration
tsconfig.json                  TypeScript configuration
package.json                   Scripts and dependencies
public/favicon.svg             App icon
src/
  App.tsx                      Routes, library state, autosave, and actions
  main.tsx                     React entry
  types.ts                     Shared TypeScript types
  styles.css                   Layout, components, and theme styles
  requirements.css             Setup and requirement styles
  components/                  Views, sheets, forms, and UI helpers
  data/
    startingPoints.ts          13 suggested starting points (208 components)
    legacyPlaceholders.ts      Version 3 placeholder name lookup
    systems.ts                 Standard requirement category order
    catalog/                   Catalogue presets, types, merge, and search
  lib/                         Pure domain logic, storage, and helpers
scripts/
  catalog-harvester/           Harvest, classify, weight, source registry, validate, report
dist/                          Production build output (generated)
```

## 10. Development and checks

Requirements: Node.js and npm. The validator loads TypeScript modules with the `typescript` package, so install dependencies first.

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
- `npm run preview` serves the production bundle on port 3000.
- The production bundle is written to `dist/`.

### Catalogue and project validator

There is no automated test script in `package.json`. The project check is:

```bash
node scripts/catalog-harvester/validate.mjs
```

`validate.mjs` checks:

- Catalogue is non-empty, `CATALOG_COUNT` matches the array length, and every item has an id, name, brand, model, category, valid integer grams (1–100,000), at least one known activity, an HTTPS source, and valid specs.
- No duplicate ids or duplicate normalised `brand|model` keys.
- Harvested items have a `weightNote`, and no harvested title matches the consumable pattern (chalk bags, chalk pots, and chalk buckets are allowed).
- Catalogue group counts (HikeLoad, HikeLab, curated, REI, harvested) sum to the total and match `report.json` and `sources.json`.
- Every enabled source has an HTTPS terms URL, a robots/terms note dated `2026-12-16`, and a valid weight mode; every report source has robots allowed, no error, and kept counts that sum to the harvested total; category counts sum to the harvested total.
- `README.md` contains the current total and group counts; the exact line `The catalogue contains 44,188 source-linked presets` is required.
- The eight standard categories are unchanged.
- The 13 starting points have unique ids and names, descriptions, known activities across 9 activities, 5–30 components, at least 4 required components, allowed categories only, no `Packs & Carry` or `Personal & Comfort`, no `perishable` field, no consumable/comfort names, valid quantities, and valid component fields.
- Legacy placeholder mappings work for representative old names.
- Setup lifecycle: apply a starting point, apply it again (unique names), set a container, duplicate the setup, and delete it. Starting points and duplication must not change My Gear, and deletion must remove requirements.

For the harvester, see `scripts/catalog-harvester/README.md`. To rebuild harvested presets:

```bash
node scripts/catalog-harvester/harvest.mjs
node scripts/catalog-harvester/validate.mjs
npm run build
```

## 11. Deployment

Kitnest is a static Vite app and can deploy to Vercel from the `main` branch:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: none
- Routing: hash routes only, so no rewrite rules are needed

All user data stays in the browser. Clearing site storage deletes the local library unless a backup was downloaded.

## 12. Scope and boundaries

- **Local-first only.** There is no account, server sync, or multi-device sync. Use Download backup and Import backup to move data.
- **One shared inventory.** Products are global records; setups link to them by id. Editing or deleting a product affects every setup that uses it.
- **Requirements are roles.** A requirement keeps its generic role name even after a product is assigned. Product names stay on the assigned product.
- **Optional never blocks readiness.** Optional requirements are listed and can be assigned, but they do not lower the required completion score.
- **Containers are separate.** A container is not a requirement, does not count toward readiness, and does not add requirements. Its product weight is shown on the container line only.
- **Weight is per unit and per requirement.** Weights are stored in grams. The current interface shows per-requirement estimated weight, container weight, and owned weight per My Gear category. It does not show a setup-wide weight total or a setup-wide weight-to-get total.
- **Starting points are generic.** They exclude consumables and comfort extras by design. Add them as requirements when a specific trip needs them.
- **Catalogue weights are listed values.** They are not measured. Sources and specs can vary by size, colour, and year.
- **Imports merge, never delete.** Importing never removes local products, setups, or requirements. Use the delete actions in the app when you want to remove records.
