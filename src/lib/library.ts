import { TEMPLATES, isLegacyTemplateName, legacyTemplateComponent } from "../data/templates";
import { SYSTEM_SEEDS, seedSystemId } from "../data/systems";
import type {
  Configuration,
  Gear,
  GearSpec,
  GearSystem,
  Library,
  Requirement,
  RequirementDraft,
  SourceOrigin,
  ThemePreference,
  Unit,
} from "../types";
import { clampQuantity, makeGear, makeRequirement } from "./factories";
import { createId } from "./ids";
import { isGearStatus, isInventoryStatus } from "./systems";
import { MAX_WEIGHT_GRAMS } from "./weight";

// The "feather" prefix stays from the earlier name so saved libraries, legacy
// data, and recovery copies still load after the rename to Kitnest. The same
// key now stores version 4 libraries; version 3 data upgrades on load.
const STORAGE_KEY = "feather.library.v3";
const LEGACY_STORAGE_KEY = "feather.library.v1";
const RECOVERY_STORAGE_KEY = "feather.library.v3.recovery";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

function normalizeUnit(value: unknown): Unit {
  return value === "imperial" || value === "pounds" ? value : "metric";
}

function normalizeTheme(value: unknown): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

function normalizeOrigin(value: unknown): SourceOrigin | undefined {
  return value === "source" || value === "user" ? value : undefined;
}

function normalizeSpecs(raw: unknown, fallbackOrigin: SourceOrigin = "user"): GearSpec[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isRecord)
    .map((entry) => ({
      label: typeof entry.label === "string" ? entry.label.trim() : "",
      value: typeof entry.value === "string" ? entry.value.trim() : "",
      origin: normalizeOrigin(entry.origin) ?? fallbackOrigin,
    }))
    .filter((entry) => entry.label && entry.value);
}

function normalizeUrl(value: unknown): string | undefined {
  const url = text(value);
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

function normalizeGear(raw: unknown, legacyV3 = false): Gear | null {
  if (!isRecord(raw)) return null;
  const name = text(raw.name);
  if (!name) return null;

  const grams =
    typeof raw.grams === "number" && Number.isFinite(raw.grams)
      ? Math.min(MAX_WEIGHT_GRAMS, Math.max(0, Math.round(raw.grams)))
      : 0;
  const quantity =
    typeof raw.quantity === "number" && Number.isFinite(raw.quantity)
      ? clampQuantity(raw.quantity)
      : 1;

  let status: Gear["status"] = "owned";
  if (isInventoryStatus(raw.status)) status = raw.status;
  else if (raw.status === "optional") status = "want";
  else if (raw.owned === false) status = "need";

  const brand = text(raw.brand);
  let model = text(raw.model);
  if (!model && brand && name.toLowerCase().startsWith(`${brand.toLowerCase()} `)) {
    model = name.slice(brand.length).trim() || undefined;
  }

  const notes = text(raw.notes);
  const sourceName = text(raw.sourceName);
  const sourceUrl = normalizeUrl(raw.sourceUrl);
  const imageUrl = normalizeUrl(raw.imageUrl);
  const legacyOrigin: SourceOrigin = legacyV3 && (sourceUrl || sourceName) ? "source" : "user";
  const specs = normalizeSpecs(raw.specs, legacyOrigin);
  const weightSource = normalizeOrigin(raw.weightSource) ?? legacyOrigin;

  return {
    id: text(raw.id) ?? createId("gear"),
    name,
    ...(brand ? { brand } : {}),
    ...(model ? { model } : {}),
    category: text(raw.category) ?? "Uncategorised",
    grams,
    quantity,
    status,
    ...(notes ? { notes } : {}),
    ...(sourceName ? { sourceName } : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
    ...(specs.length > 0 ? { specs } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    weightSource,
  };
}

function normalizeSystem(raw: unknown): GearSystem | null {
  if (!isRecord(raw)) return null;
  const name = text(raw.name);
  if (!name) return null;
  return {
    id: text(raw.id) ?? createId("sys"),
    name,
    createdAt: typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
  };
}

function normalizeConfiguration(raw: unknown): Configuration | null {
  if (!isRecord(raw)) return null;
  const systemId = text(raw.systemId);
  const name = text(raw.name);
  if (!systemId || !name) return null;
  const templateId = text(raw.templateId);
  return {
    id: text(raw.id) ?? createId("cfg"),
    systemId,
    name,
    createdAt: typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
    ...(templateId ? { templateId } : {}),
  };
}

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

function normalizeRequirement(raw: unknown): Requirement | null {
  if (!isRecord(raw)) return null;
  const configurationId = text(raw.configurationId);
  const name = text(raw.name);
  if (!configurationId || !name) return null;
  const description = text(raw.description);
  const note = text(raw.note);
  const specs = normalizeSpecs(raw.specs, "user");
  const productIds = Array.isArray(raw.productIds)
    ? uniqueStrings(raw.productIds.map((value) => (typeof value === "string" ? value.trim() : "")))
    : [];
  const qty =
    typeof raw.qty === "number" && Number.isFinite(raw.qty) ? clampQuantity(raw.qty) : 1;
  return {
    id: text(raw.id) ?? createId("req"),
    configurationId,
    name,
    ...(description ? { description } : {}),
    category: text(raw.category) ?? "Uncategorised",
    optional: raw.optional === true,
    qty,
    ...(note ? { note } : {}),
    ...(specs.length > 0 ? { specs } : {}),
    productIds,
  };
}

function uniqueById<T extends { id: string }>(entries: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const entry of entries) {
    if (seen.has(entry.id)) continue;
    seen.add(entry.id);
    result.push(entry);
  }
  return result;
}

/** Cleans a version 4 library and drops links to missing records. */
function normalizeNewLibrary(raw: Record<string, unknown>): Library {
  const gear = uniqueById(
    (Array.isArray(raw.gear) ? raw.gear : [])
      .map((entry) => normalizeGear(entry))
      .filter((entry): entry is Gear => entry !== null),
  );
  const systems = uniqueById(
    (Array.isArray(raw.systems) ? raw.systems : [])
      .map(normalizeSystem)
      .filter((entry): entry is GearSystem => entry !== null),
  );
  const systemIds = new Set(systems.map((system) => system.id));
  const configurations = uniqueById(
    (Array.isArray(raw.configurations) ? raw.configurations : [])
      .map(normalizeConfiguration)
      .filter((entry): entry is Configuration => entry !== null && systemIds.has(entry.systemId)),
  );
  const configurationIds = new Set(configurations.map((config) => config.id));
  const gearIds = new Set(gear.map((entry) => entry.id));

  // Link older template-created configurations that predate templateId. Only a
  // same-name configuration in the matching system claims an unused template.
  const activeTemplateIds = new Set(TEMPLATES.map((template) => template.id));
  const claimedTemplates = new Set(
    configurations
      .map((config) => config.templateId)
      .filter((id): id is string => Boolean(id && activeTemplateIds.has(id))),
  );
  const systemById = new Map(systems.map((system) => [system.id, system]));
  for (const config of configurations) {
    if (config.templateId) continue;
    const system = systemById.get(config.systemId);
    if (!system) continue;
    const seed = SYSTEM_SEEDS.find(
      (entry) =>
        seedSystemId(entry.id) === system.id ||
        entry.name.trim().toLowerCase() === system.name.trim().toLowerCase(),
    );
    if (!seed) continue;
    const template = TEMPLATES.find(
      (entry) =>
        entry.systemId === seed.id &&
        entry.name.trim().toLowerCase() === config.name.trim().toLowerCase(),
    );
    if (!template || claimedTemplates.has(template.id)) continue;
    config.templateId = template.id;
    claimedTemplates.add(template.id);
  }

  const seenRequirementIds = new Set<string>();
  const requirements: Requirement[] = [];
  for (const rawRequirement of Array.isArray(raw.requirements) ? raw.requirements : []) {
    const requirement = normalizeRequirement(rawRequirement);
    if (!requirement) continue;
    if (!configurationIds.has(requirement.configurationId)) continue;
    if (seenRequirementIds.has(requirement.id)) continue;
    seenRequirementIds.add(requirement.id);
    requirements.push({
      ...requirement,
      productIds: requirement.productIds.filter((id) => gearIds.has(id)),
    });
  }

  return {
    version: 4,
    unit: normalizeUnit(raw.unit),
    theme: normalizeTheme(raw.theme),
    gear,
    systems,
    configurations,
    requirements,
  };
}

function seedSystems(now = Date.now()): GearSystem[] {
  return SYSTEM_SEEDS.map((seed, index) => ({
    id: seedSystemId(seed.id),
    name: seed.name,
    createdAt: now + index,
  }));
}

function createStarterLibrary(now = Date.now()): Library {
  return {
    version: 4,
    unit: "metric",
    theme: "system",
    gear: [],
    systems: seedSystems(now),
    configurations: [],
    requirements: [],
  };
}

/* ---------- Version 3 upgrade ---------- */

interface V3Requirement {
  id: string;
  configurationId: string;
  gearId: string;
  status: "owned" | "need" | "want" | "optional" | "replace";
  qty: number;
  note?: string;
}

function normalizeV3Requirement(raw: unknown): V3Requirement | null {
  if (!isRecord(raw)) return null;
  const configurationId = text(raw.configurationId);
  const gearId = text(raw.gearId);
  if (!configurationId || !gearId) return null;
  const status = isGearStatus(raw.status) ? raw.status : "need";
  const qty =
    typeof raw.qty === "number" && Number.isFinite(raw.qty) ? clampQuantity(raw.qty) : 1;
  const note = text(raw.note);
  return {
    id: text(raw.id) ?? createId("req"),
    configurationId,
    gearId,
    status,
    qty,
    ...(note ? { note } : {}),
  };
}

/**
 * Version 3 template items became plain Need/Want products with no brand,
 * model, source, specs, or image. Those records are generic placeholders.
 */
function isLegacyPlaceholder(gear: Gear): boolean {
  if (!isLegacyTemplateName(gear.name)) return false;
  if (gear.brand || gear.model || gear.sourceName || gear.sourceUrl) return false;
  if (gear.imageUrl) return false;
  if (gear.specs && gear.specs.length > 0) return false;
  return true;
}

const ROLE_HINTS: Array<[RegExp, string]> = [
  [/\bpillow\b/i, "Pillow"],
  [/\b(first aid|repair|kit)\b/i, "Repair and first aid"],
  [/\b(sleeping pad|air pad|foam pad|sleeping mat)\b/i, "Sleeping pad"],
  [/\b(sleeping bag|quilt|bag liner|liner)\b/i, "Sleep insulation"],
  [/\b(tent|tarp|hammock|bivy|shelter|footprint)\b/i, "Shelter"],
  [/\b(backpack|rucksack|daypack)\b/i, "Backpack"],
  [/\b(stove|pot|spork|cookset|cookware|mug|fuel)\b/i, "Cooking gear"],
  [/\b(headlamp|head torch|lantern|flashlight)\b/i, "Lighting"],
  [/\b(water filter|filter|bottle|bladder|hydration)\b/i, "Water carry and treatment"],
  [
    /\b(jacket|fleece|hoodie|shirt|trousers|pants|shorts|socks|gloves|hat|beanie|boots|shoes|layer|gaiter|balaclava)\b/i,
    "Clothing layer",
  ],
  [/\b(rope|harness|carabiner|quickdraw|chalk|helmet|belay)\b/i, "Climbing gear"],
];

const CATEGORY_ROLES: Record<string, string> = {
  Sleep: "Sleep gear",
  Shelter: "Shelter",
  Clothing: "Clothing",
  Cooking: "Cooking gear",
  Hydration: "Water carry and treatment",
  "Navigation & Electronics": "Navigation and power",
  Climbing: "Climbing gear",
  "Safety & Repair": "Repair and first aid",
  "Personal & Comfort": "Personal item",
};

/** Best-effort generic role for an old component that was linked to real gear. */
function genericRoleForProduct(gear: Gear): string {
  const haystack = `${gear.name} ${gear.model ?? ""}`;
  for (const [pattern, role] of ROLE_HINTS) {
    if (pattern.test(haystack)) return role;
  }
  return CATEGORY_ROLES[gear.category] ?? "System gear";
}

function splitLegacyName(name: string): { name: string; specs?: GearSpec[] } {
  const match = name.match(/^(.*?)\s*\((.+)\)\s*$/);
  if (!match) return { name: name.trim() };
  const base = match[1].trim() || name.trim();
  const detail = match[2].trim();
  if (!detail) return { name: base };
  const labeled = detail.match(/^(.+?)\s+(\d.*)$/);
  const specs: GearSpec[] = [
    labeled
      ? { label: labeled[1].trim(), value: labeled[2].trim(), origin: "user" }
      : { label: "Suggested", value: detail, origin: "user" },
  ];
  return { name: base, specs };
}

/**
 * Upgrades a version 3 library to version 4.
 * - Real products stay in My Gear, once each.
 * - Generic template placeholders leave My Gear and become component roles.
 * - Links to real products move to Requirement.productIds.
 */
function upgradeV3Library(raw: Record<string, unknown>): Library {
  const rawGear = uniqueById(
    (Array.isArray(raw.gear) ? raw.gear : [])
      .map((entry) => normalizeGear(entry, true))
      .filter((entry): entry is Gear => entry !== null),
  );
  const gearById = new Map(rawGear.map((entry) => [entry.id, entry]));

  const systems = uniqueById(
    (Array.isArray(raw.systems) ? raw.systems : [])
      .map(normalizeSystem)
      .filter((entry): entry is GearSystem => entry !== null),
  );
  const systemIds = new Set(systems.map((system) => system.id));
  const configurations = uniqueById(
    (Array.isArray(raw.configurations) ? raw.configurations : [])
      .map(normalizeConfiguration)
      .filter((entry): entry is Configuration => entry !== null && systemIds.has(entry.systemId)),
  );
  const configurationIds = new Set(configurations.map((config) => config.id));

  const seenRequirementIds = new Set<string>();
  const seenPairs = new Set<string>();
  const oldRequirements: V3Requirement[] = [];
  for (const candidate of Array.isArray(raw.requirements) ? raw.requirements : []) {
    const requirement = normalizeV3Requirement(candidate);
    if (!requirement) continue;
    if (!configurationIds.has(requirement.configurationId) || !gearById.has(requirement.gearId)) {
      continue;
    }
    const pair = `${requirement.configurationId}|${requirement.gearId}`;
    if (seenRequirementIds.has(requirement.id) || seenPairs.has(pair)) continue;
    seenRequirementIds.add(requirement.id);
    seenPairs.add(pair);
    oldRequirements.push(requirement);
  }

  const placeholderIds = new Set(rawGear.filter(isLegacyPlaceholder).map((entry) => entry.id));
  const gear = rawGear.filter((entry) => !placeholderIds.has(entry.id));
  const requirements: Requirement[] = [];

  for (const old of oldRequirements) {
    const oldGear = gearById.get(old.gearId);
    if (!oldGear) continue;
    const optional = old.status === "optional" || old.status === "want";

    if (placeholderIds.has(oldGear.id)) {
      const info = legacyTemplateComponent(oldGear.name);
      const fallback = splitLegacyName(oldGear.name);
      const draft: RequirementDraft = {
        name: info?.name ?? fallback.name,
        ...(info?.description ? { description: info.description } : {}),
        category: info?.category ?? oldGear.category,
        optional,
        qty: old.qty,
        ...(old.note ? { note: old.note } : {}),
        ...(info?.specs && info.specs.length > 0
          ? { specs: info.specs.map((spec) => ({ ...spec })) }
          : fallback.specs
            ? { specs: fallback.specs }
            : {}),
        productIds: [],
      };
      requirements.push(makeRequirement(old.configurationId, draft, old.id));
      continue;
    }

    const draft: RequirementDraft = {
      name: genericRoleForProduct(oldGear),
      category: oldGear.category,
      optional,
      qty: old.qty,
      ...(old.note ? { note: old.note } : {}),
      productIds: [oldGear.id],
    };
    requirements.push(makeRequirement(old.configurationId, draft, old.id));
  }

  return normalizeNewLibrary({
    version: 4,
    unit: raw.unit,
    theme: raw.theme,
    gear,
    systems,
    configurations,
    requirements,
  });
}

/* ---------- Old libraries and backups ---------- */

function legacyPacksFromRoot(root: Record<string, unknown>): unknown[] {
  if (Array.isArray(root.packs)) return root.packs;
  if (Array.isArray(root.lists)) return root.lists;
  if (Array.isArray(root.categories)) return [root];
  return [];
}

function legacyGearKey(name: string, grams: number): string {
  return `${name.trim().toLowerCase()}|${Math.max(0, Math.round(grams))}`;
}

/**
 * Converts old pack-based data into a version 4 library. Product records are
 * preserved; old packs are not carried over.
 */
function legacyBundleFromRaw(root: Record<string, unknown> | null, packs: unknown[]): BackupBundle {
  const rawGear = root && Array.isArray(root.gear) ? root.gear : [];
  const gear: Gear[] = [];
  const byId = new Map<string, Gear>();
  const byKey = new Map<string, Gear>();

  const index = (entry: Gear) => {
    byId.set(entry.id, entry);
    const key = legacyGearKey(entry.name, entry.grams);
    if (!byKey.has(key)) byKey.set(key, entry);
  };

  for (const candidate of rawGear) {
    const record = normalizeGear(candidate, true);
    if (!record || byId.has(record.id)) continue;
    gear.push(record);
    index(record);
  }

  for (const rawPack of packs) {
    if (!isRecord(rawPack)) continue;
    const categories = Array.isArray(rawPack.categories) ? rawPack.categories : [];
    for (const rawCategory of categories) {
      if (!isRecord(rawCategory)) continue;
      const categoryName = text(rawCategory.name) ?? "Uncategorised";
      const items = Array.isArray(rawCategory.items) ? rawCategory.items : [];
      for (const rawItem of items) {
        if (!isRecord(rawItem)) continue;
        const name = text(rawItem.name);
        if (!name) continue;
        const grams =
          typeof rawItem.grams === "number" && Number.isFinite(rawItem.grams)
            ? Math.min(MAX_WEIGHT_GRAMS, Math.max(0, Math.round(rawItem.grams)))
            : 0;
        const qty =
          typeof rawItem.qty === "number" && Number.isFinite(rawItem.qty)
            ? clampQuantity(rawItem.qty)
            : 1;
        const gearId = text(rawItem.gearId);
        const key = legacyGearKey(name, grams);
        let record = gearId ? byId.get(gearId) : undefined;
        if (!record) record = byKey.get(key);

        if (!record) {
          const id = gearId && !byId.has(gearId) ? gearId : createId("gear");
          record = makeGear(
            { name, category: categoryName, grams, quantity: qty, status: "owned" },
            id,
          );
          gear.push(record);
          index(record);
        } else if (qty > record.quantity) {
          const updated = { ...record, quantity: qty };
          const position = gear.findIndex((entry) => entry.id === record?.id);
          if (position >= 0) gear[position] = updated;
          byId.set(updated.id, updated);
          const oldKey = legacyGearKey(record.name, record.grams);
          if (byKey.get(oldKey)?.id === updated.id) byKey.delete(oldKey);
          if (!byKey.has(key)) byKey.set(key, updated);
          record = updated;
        }
      }
    }
  }

  return {
    library: {
      version: 4,
      unit: normalizeUnit(root?.unit),
      theme: "system",
      gear,
      systems: seedSystems(),
      configurations: [],
      requirements: [],
    },
    legacy: true,
    ignoredPacks: packs.length,
  };
}

export interface BackupBundle {
  library: Library;
  legacy: boolean;
  ignoredPacks: number;
}

function looksLikeV4(value: Record<string, unknown>): boolean {
  if (value.version === 4) return true;
  if (typeof value.version === "number") return false;
  const requirements = Array.isArray(value.requirements) ? value.requirements : [];
  return requirements.some((entry) => isRecord(entry) && ("productIds" in entry || "name" in entry));
}

function bundleFromUnknown(data: unknown): BackupBundle {
  if (Array.isArray(data)) {
    return legacyBundleFromRaw(null, data);
  }
  if (!isRecord(data)) {
    throw new Error("That file doesn't look like a Kitnest backup.");
  }

  if (typeof data.version === "number" && data.version > 4) {
    throw new Error("That backup comes from a newer version of Kitnest.");
  }

  const hasWorkspaceShape =
    Array.isArray(data.systems) ||
    Array.isArray(data.configurations) ||
    Array.isArray(data.requirements) ||
    data.version === 4;
  if (hasWorkspaceShape) {
    const library = looksLikeV4(data) ? normalizeNewLibrary(data) : upgradeV3Library(data);
    return { library, legacy: false, ignoredPacks: 0 };
  }

  const hasLegacyShape =
    Array.isArray(data.packs) ||
    Array.isArray(data.lists) ||
    Array.isArray(data.categories) ||
    Array.isArray(data.gear);
  if (hasLegacyShape) {
    return legacyBundleFromRaw(data, legacyPacksFromRoot(data));
  }

  throw new Error("That file doesn't look like a Kitnest backup.");
}

export function readBackupFile(source: string): BackupBundle {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  return bundleFromUnknown(data);
}

/* ---------- Loading and saving ---------- */

export interface LoadResult {
  library: Library;
  migrated: boolean;
  recoveredFromCorrupt?: boolean;
}

function hasWorkspaceShape(value: unknown): value is Record<string, unknown> {
  return (
    isRecord(value) &&
    Array.isArray(value.gear) &&
    Array.isArray(value.systems) &&
    Array.isArray(value.configurations) &&
    Array.isArray(value.requirements)
  );
}

export function loadLibrary(): LoadResult {
  let rawNew: string | null = null;
  try {
    rawNew = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { library: createStarterLibrary(), migrated: false };
  }

  if (rawNew) {
    try {
      const parsed: unknown = JSON.parse(rawNew);
      if (hasWorkspaceShape(parsed)) {
        const library = looksLikeV4(parsed) ? normalizeNewLibrary(parsed) : upgradeV3Library(parsed);
        return { library, migrated: false };
      }
    } catch {
      // Keep an untouched copy below instead of losing unreadable saved data.
    }

    try {
      if (!window.localStorage.getItem(RECOVERY_STORAGE_KEY)) {
        window.localStorage.setItem(RECOVERY_STORAGE_KEY, rawNew);
      }
    } catch {
      // The recovery copy is best effort; the app still needs to open.
    }
    return { library: createStarterLibrary(), migrated: false, recoveredFromCorrupt: true };
  }

  let rawLegacy: string | null = null;
  try {
    rawLegacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  } catch {
    rawLegacy = null;
  }

  if (rawLegacy) {
    try {
      const bundle = bundleFromUnknown(JSON.parse(rawLegacy));
      return { library: bundle.library, migrated: bundle.legacy };
    } catch {
      // Ignore unreadable old data instead of blocking the app.
    }
  }

  return { library: createStarterLibrary(), migrated: false };
}

export function saveLibrary(library: Library): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    return true;
  } catch {
    // Storage can be full or blocked; the app shows a warning and keeps working in memory.
    return false;
  }
}

export function downloadBackup(library: Library): void {
  const payload = {
    app: "kitnest",
    version: 4,
    exportedAt: new Date().toISOString(),
    unit: library.unit,
    theme: library.theme,
    gear: library.gear,
    systems: library.systems,
    configurations: library.configurations,
    requirements: library.requirements,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `kitnest-backup-${date}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/* ---------- Merging backups ---------- */

export interface MergeResult {
  library: Library;
  addedGear: number;
  updatedGear: number;
  addedSystems: number;
  updatedSystems: number;
  addedConfigurations: number;
  updatedConfigurations: number;
  addedRequirements: number;
  updatedRequirements: number;
  ignoredPacks: number;
  legacy: boolean;
}

export function describeImport(result: MergeResult): string {
  if (result.legacy) {
    const total = result.addedGear + result.updatedGear;
    const gearText =
      total === 0
        ? "No products were in that backup."
        : `Imported ${total} ${total === 1 ? "product" : "products"} from an older backup.`;
    return `${gearText}${result.ignoredPacks > 0 ? " Old packs are not imported." : ""}`;
  }

  const parts: string[] = [];
  if (result.addedGear > 0) {
    parts.push(`${result.addedGear} new ${result.addedGear === 1 ? "product" : "products"}`);
  }
  if (result.updatedGear > 0) {
    parts.push(`${result.updatedGear} updated ${result.updatedGear === 1 ? "product" : "products"}`);
  }
  if (result.addedSystems > 0) {
    parts.push(`${result.addedSystems} new ${result.addedSystems === 1 ? "system" : "systems"}`);
  }
  if (result.updatedSystems > 0) {
    parts.push(
      `${result.updatedSystems} updated ${result.updatedSystems === 1 ? "system" : "systems"}`,
    );
  }
  if (result.addedConfigurations > 0) {
    parts.push(
      `${result.addedConfigurations} new ${
        result.addedConfigurations === 1 ? "configuration" : "configurations"
      }`,
    );
  }
  if (result.updatedConfigurations > 0) {
    parts.push(
      `${result.updatedConfigurations} updated ${
        result.updatedConfigurations === 1 ? "configuration" : "configurations"
      }`,
    );
  }
  if (parts.length === 0) {
    const changes = result.addedRequirements + result.updatedRequirements;
    return changes > 0
      ? `Imported ${changes} component ${changes === 1 ? "change" : "changes"}.`
      : "That backup is already in your library.";
  }
  return `Imported ${parts.join(", ")}.`;
}

function cloneGear(gear: Gear[]): Gear[] {
  return gear.map((entry) => ({
    ...entry,
    ...(entry.specs ? { specs: entry.specs.map((spec) => ({ ...spec })) } : {}),
  }));
}

function cloneRequirement(requirement: Requirement): Requirement {
  return {
    ...requirement,
    productIds: [...requirement.productIds],
    ...(requirement.specs ? { specs: requirement.specs.map((spec) => ({ ...spec })) } : {}),
  };
}

function gearIdentityKey(gear: Gear): string {
  return [gear.name, gear.brand ?? "", gear.model ?? ""].join("|").trim().toLowerCase();
}

function sameGearContent(first: Gear, second: Gear): boolean {
  return (
    first.name === second.name &&
    (first.brand ?? "") === (second.brand ?? "") &&
    (first.model ?? "") === (second.model ?? "") &&
    first.category === second.category &&
    first.grams === second.grams &&
    first.quantity === second.quantity &&
    first.status === second.status &&
    (first.notes ?? "") === (second.notes ?? "") &&
    (first.sourceName ?? "") === (second.sourceName ?? "") &&
    (first.sourceUrl ?? "") === (second.sourceUrl ?? "") &&
    (first.imageUrl ?? "") === (second.imageUrl ?? "") &&
    first.weightSource === second.weightSource &&
    JSON.stringify(first.specs ?? []) === JSON.stringify(second.specs ?? [])
  );
}

function mergeGearLists(
  currentGear: Gear[],
  incomingGear: Gear[],
): { gear: Gear[]; idMap: Map<string, string>; added: number; updated: number } {
  const gear = cloneGear(currentGear);
  const byId = new Map(gear.map((entry) => [entry.id, entry]));
  const byIdentity = new Map<string, Gear>();
  for (const entry of gear) {
    const key = gearIdentityKey(entry);
    if (!byIdentity.has(key)) byIdentity.set(key, entry);
  }
  const idMap = new Map<string, string>();
  let added = 0;
  let updated = 0;

  for (const incoming of incomingGear) {
    const key = gearIdentityKey(incoming);
    const match = byId.get(incoming.id) ?? byIdentity.get(key);
    if (!match) {
      const copy = cloneGear([incoming])[0];
      gear.push(copy);
      byId.set(copy.id, copy);
      if (!byIdentity.has(key)) byIdentity.set(key, copy);
      idMap.set(incoming.id, copy.id);
      added += 1;
      continue;
    }

    if (sameGearContent(match, incoming)) {
      idMap.set(incoming.id, match.id);
      continue;
    }

    const oldKey = gearIdentityKey(match);
    const replacement: Gear = { ...incoming, id: match.id };
    const position = gear.findIndex((entry) => entry.id === match.id);
    if (position >= 0) gear[position] = replacement;
    byId.set(replacement.id, replacement);
    if (byIdentity.get(oldKey)?.id === replacement.id && oldKey !== key) byIdentity.delete(oldKey);
    if (!byIdentity.has(key)) byIdentity.set(key, replacement);
    idMap.set(incoming.id, replacement.id);
    updated += 1;
  }

  return { gear, idMap, added, updated };
}

function sameRequirementContent(first: Requirement, second: Requirement): boolean {
  return (
    first.configurationId === second.configurationId &&
    first.name === second.name &&
    (first.description ?? "") === (second.description ?? "") &&
    first.category === second.category &&
    first.optional === second.optional &&
    first.qty === second.qty &&
    (first.note ?? "") === (second.note ?? "") &&
    JSON.stringify(first.specs ?? []) === JSON.stringify(second.specs ?? []) &&
    JSON.stringify(first.productIds) === JSON.stringify(second.productIds)
  );
}

/**
 * Merges an imported backup into the current library. Matching records are
 * updated; new records are added. Local records are never deleted.
 */
export function mergeImportedLibrary(current: Library, bundle: BackupBundle): MergeResult {
  const incoming = bundle.library;
  const gearResult = mergeGearLists(current.gear, incoming.gear);

  if (bundle.legacy) {
    return {
      library: {
        ...current,
        gear: gearResult.gear,
      },
      addedGear: gearResult.added,
      updatedGear: gearResult.updated,
      addedSystems: 0,
      updatedSystems: 0,
      addedConfigurations: 0,
      updatedConfigurations: 0,
      addedRequirements: 0,
      updatedRequirements: 0,
      ignoredPacks: bundle.ignoredPacks,
      legacy: true,
    };
  }

  /* Systems */
  const systems = current.systems.map((system) => ({ ...system }));
  const systemById = new Map(systems.map((system) => [system.id, system]));
  const systemByName = new Map(systems.map((system) => [system.name.trim().toLowerCase(), system]));
  const systemIdMap = new Map<string, string>();
  let addedSystems = 0;
  let updatedSystems = 0;

  for (const incomingSystem of incoming.systems) {
    const nameKey = incomingSystem.name.trim().toLowerCase();
    const match = systemById.get(incomingSystem.id) ?? systemByName.get(nameKey);
    if (!match) {
      const copy = { ...incomingSystem };
      systems.push(copy);
      systemById.set(copy.id, copy);
      if (!systemByName.has(nameKey)) systemByName.set(nameKey, copy);
      systemIdMap.set(incomingSystem.id, copy.id);
      addedSystems += 1;
      continue;
    }

    if (!incomingSystem.name || incomingSystem.name === match.name) {
      systemIdMap.set(incomingSystem.id, match.id);
      continue;
    }

    const oldNameKey = match.name.trim().toLowerCase();
    const replacement: GearSystem = { ...match, name: incomingSystem.name || match.name };
    const position = systems.findIndex((system) => system.id === match.id);
    if (position >= 0) systems[position] = replacement;
    systemById.set(replacement.id, replacement);
    if (systemByName.get(oldNameKey)?.id === replacement.id && oldNameKey !== nameKey) {
      systemByName.delete(oldNameKey);
    }
    if (!systemByName.has(nameKey)) systemByName.set(nameKey, replacement);
    systemIdMap.set(incomingSystem.id, replacement.id);
    updatedSystems += 1;
  }

  /* Configurations */
  const configurations = current.configurations.map((config) => ({ ...config }));
  const configById = new Map(configurations.map((config) => [config.id, config]));
  const configByKey = new Map<string, Configuration>();
  const configKey = (systemId: string, name: string) => `${systemId}|${name.trim().toLowerCase()}`;
  for (const config of configurations) {
    const key = configKey(config.systemId, config.name);
    if (!configByKey.has(key)) configByKey.set(key, config);
  }
  const configIdMap = new Map<string, string>();
  let addedConfigurations = 0;
  let updatedConfigurations = 0;

  for (const incomingConfig of incoming.configurations) {
    const systemId = systemIdMap.get(incomingConfig.systemId);
    if (!systemId) continue;
    const key = configKey(systemId, incomingConfig.name);
    const match = configById.get(incomingConfig.id) ?? configByKey.get(key);
    if (!match) {
      const copy: Configuration = { ...incomingConfig, systemId };
      configurations.push(copy);
      configById.set(copy.id, copy);
      if (!configByKey.has(key)) configByKey.set(key, copy);
      configIdMap.set(incomingConfig.id, copy.id);
      addedConfigurations += 1;
      continue;
    }

    if (match.systemId === systemId && match.name === incomingConfig.name) {
      configIdMap.set(incomingConfig.id, match.id);
      continue;
    }

    const oldKey = configKey(match.systemId, match.name);
    const replacement: Configuration = { ...match, systemId, name: incomingConfig.name };
    const position = configurations.findIndex((config) => config.id === match.id);
    if (position >= 0) configurations[position] = replacement;
    configById.set(replacement.id, replacement);
    if (configByKey.get(oldKey)?.id === replacement.id && oldKey !== key) configByKey.delete(oldKey);
    if (!configByKey.has(key)) configByKey.set(key, replacement);
    configIdMap.set(incomingConfig.id, replacement.id);
    updatedConfigurations += 1;
  }

  /* Components: match by id, then by configuration and name inside it */
  const requirements = current.requirements.map(cloneRequirement);
  const requirementById = new Map(requirements.map((requirement) => [requirement.id, requirement]));
  const requirementByKey = new Map<string, Requirement>();
  const requirementKey = (configurationId: string, name: string) =>
    `${configurationId}|${name.trim().toLowerCase()}`;
  for (const requirement of requirements) {
    const key = requirementKey(requirement.configurationId, requirement.name);
    if (!requirementByKey.has(key)) requirementByKey.set(key, requirement);
  }
  let addedRequirements = 0;
  let updatedRequirements = 0;

  for (const incomingRequirement of incoming.requirements) {
    const configurationId = configIdMap.get(incomingRequirement.configurationId);
    if (!configurationId) continue;
    const productIds = uniqueStrings(
      incomingRequirement.productIds
        .map((id) => gearResult.idMap.get(id))
        .filter((id): id is string => Boolean(id)),
    );
    const key = requirementKey(configurationId, incomingRequirement.name);
    const match = requirementById.get(incomingRequirement.id) ?? requirementByKey.get(key);
    const candidate: Requirement = {
      ...cloneRequirement(incomingRequirement),
      id: match?.id ?? incomingRequirement.id,
      configurationId,
      productIds,
    };

    if (!match) {
      requirements.push(candidate);
      requirementById.set(candidate.id, candidate);
      if (!requirementByKey.has(key)) requirementByKey.set(key, candidate);
      addedRequirements += 1;
      continue;
    }

    if (sameRequirementContent(match, candidate)) continue;

    const oldKey = requirementKey(match.configurationId, match.name);
    const replacement: Requirement = { ...candidate, id: match.id };
    const position = requirements.findIndex((requirement) => requirement.id === match.id);
    if (position >= 0) requirements[position] = replacement;
    requirementById.set(replacement.id, replacement);
    if (requirementByKey.get(oldKey)?.id === replacement.id && oldKey !== key) {
      requirementByKey.delete(oldKey);
    }
    if (!requirementByKey.has(key)) requirementByKey.set(key, replacement);
    updatedRequirements += 1;
  }

  return {
    library: normalizeNewLibrary({
      version: 4,
      unit: current.unit,
      theme: current.theme,
      gear: gearResult.gear,
      systems,
      configurations,
      requirements,
    }),
    addedGear: gearResult.added,
    updatedGear: gearResult.updated,
    addedSystems,
    updatedSystems,
    addedConfigurations,
    updatedConfigurations,
    addedRequirements,
    updatedRequirements,
    ignoredPacks: 0,
    legacy: false,
  };
}
