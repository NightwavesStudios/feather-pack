import { TEMPLATES, isLegacyTemplateName, legacyTemplateComponent } from "../data/templates";
import { SYSTEM_SEEDS } from "../data/systems";
import type {
  Gear,
  GearSpec,
  Library,
  Requirement,
  RequirementDraft,
  Setup,
  SourceOrigin,
  ThemePreference,
  Unit,
} from "../types";
import { ACTIVITIES, activityLabelForTemplate } from "./activities";
import { clampQuantity, makeGear, makeRequirement } from "./factories";
import { createId } from "./ids";
import { isGearStatus, isInventoryStatus } from "./systems";
import { MAX_WEIGHT_GRAMS } from "./weight";

// The "feather" prefix stays from the earlier name so saved libraries, legacy
// data, and recovery copies still load after the rename to Kitnest. The same
// key now stores version 5 libraries; earlier versions upgrade on load.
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

function normalizeSetup(raw: unknown, gearIds?: Set<string>): Setup | null {
  if (!isRecord(raw)) return null;
  const name = text(raw.name);
  if (!name) return null;
  const description = text(raw.description);
  const templateId = text(raw.templateId);
  const activity = text(raw.activity) ?? "Other adventure";
  let container: Setup["container"];
  if (isRecord(raw.container)) {
    const containerName = text(raw.container.name);
    if (containerName) {
      const gearId = text(raw.container.gearId);
      const validGearId = gearId && (!gearIds || gearIds.has(gearId)) ? gearId : undefined;
      container = { name: containerName, ...(validGearId ? { gearId: validGearId } : {}) };
    }
  }
  return {
    id: text(raw.id) ?? createId("setup"),
    name,
    activity,
    ...(description ? { description } : {}),
    ...(container ? { container } : {}),
    ...(templateId ? { templateId } : {}),
    createdAt:
      typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : Date.now(),
  };
}

function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

function normalizeRequirementV5(raw: unknown): Requirement | null {
  if (!isRecord(raw)) return null;
  const setupId = text(raw.setupId);
  const name = text(raw.name);
  if (!setupId || !name) return null;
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
    setupId,
    name,
    ...(description ? { description } : {}),
    category: text(raw.category) ?? "General",
    optional: raw.optional === true,
    qty,
    ...(note ? { note } : {}),
    ...(specs.length > 0 ? { specs } : {}),
    productIds,
  };
}

function normalizeLegacyRequirementV4(raw: unknown): Requirement | null {
  if (!isRecord(raw)) return null;
  const setupId = text(raw.configurationId);
  const name = text(raw.name);
  if (!setupId || !name) return null;
  const parsed = normalizeRequirementV5({ ...raw, setupId });
  return parsed;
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

/** Cleans a version 5 library and drops links to missing records. */
function normalizeV5Library(raw: Record<string, unknown>): Library {
  const gear = uniqueById(
    (Array.isArray(raw.gear) ? raw.gear : [])
      .map((entry) => normalizeGear(entry))
      .filter((entry): entry is Gear => entry !== null),
  );
  const gearIds = new Set(gear.map((entry) => entry.id));
  const setups = uniqueById(
    (Array.isArray(raw.setups) ? raw.setups : [])
      .map((entry) => normalizeSetup(entry, gearIds))
      .filter((entry): entry is Setup => entry !== null),
  );
  const setupIds = new Set(setups.map((setup) => setup.id));
  const seenRequirementIds = new Set<string>();
  const requirements: Requirement[] = [];
  for (const rawRequirement of Array.isArray(raw.requirements) ? raw.requirements : []) {
    const requirement = normalizeRequirementV5(rawRequirement);
    if (!requirement) continue;
    if (!setupIds.has(requirement.setupId)) continue;
    if (seenRequirementIds.has(requirement.id)) continue;
    seenRequirementIds.add(requirement.id);
    requirements.push({
      ...requirement,
      productIds: requirement.productIds.filter((id) => gearIds.has(id)),
    });
  }

  return {
    version: 5,
    unit: normalizeUnit(raw.unit),
    theme: normalizeTheme(raw.theme),
    gear,
    setups,
    requirements,
  };
}

function createStarterLibrary(): Library {
  return {
    version: 5,
    unit: "metric",
    theme: "system",
    gear: [],
    setups: [],
    requirements: [],
  };
}

/* ---------- Version 4 upgrade (systems and configurations to setups) ---------- */

interface LegacySystem {
  id: string;
  name: string;
  createdAt: number;
}

interface LegacyConfiguration {
  id: string;
  systemId: string;
  name: string;
  createdAt: number;
  templateId?: string;
}

function normalizeLegacySystem(raw: unknown): LegacySystem | null {
  if (!isRecord(raw)) return null;
  const name = text(raw.name);
  if (!name) return null;
  return {
    id: text(raw.id) ?? createId("sys"),
    name,
    createdAt:
      typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : Date.now(),
  };
}

function normalizeLegacyConfiguration(raw: unknown): LegacyConfiguration | null {
  if (!isRecord(raw)) return null;
  const systemId = text(raw.systemId);
  const name = text(raw.name);
  if (!systemId || !name) return null;
  const templateId = text(raw.templateId);
  return {
    id: text(raw.id) ?? createId("cfg"),
    systemId,
    name,
    createdAt:
      typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt)
        ? raw.createdAt
        : Date.now(),
    ...(templateId ? { templateId } : {}),
  };
}

function activityForLegacySystem(systemName: string | undefined): string {
  const name = systemName?.trim();
  if (!name) return "Other adventure";
  const match = ACTIVITIES.find(
    (entry) => entry.id === name.toLowerCase() || entry.label.toLowerCase() === name.toLowerCase(),
  );
  return match?.label ?? name;
}

/**
 * Upgrades a version 4 library to version 5.
 * Each configuration becomes a setup. Requirements keep their records and move
 * from configurationId to setupId. Systems are no longer stored.
 */
function upgradeV4ToV5(raw: Record<string, unknown>): Library {
  const gear = uniqueById(
    (Array.isArray(raw.gear) ? raw.gear : [])
      .map((entry) => normalizeGear(entry))
      .filter((entry): entry is Gear => entry !== null),
  );
  const systems = uniqueById(
    (Array.isArray(raw.systems) ? raw.systems : [])
      .map(normalizeLegacySystem)
      .filter((entry): entry is LegacySystem => entry !== null),
  );
  const systemIds = new Set(systems.map((system) => system.id));
  const configurations = uniqueById(
    (Array.isArray(raw.configurations) ? raw.configurations : [])
      .map(normalizeLegacyConfiguration)
      .filter(
        (entry): entry is LegacyConfiguration => entry !== null && systemIds.has(entry.systemId),
      ),
  );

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
        `sys_${entry.id}` === system.id ||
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

  const setups: Setup[] = configurations.map((config) => {
    const systemName = systemById.get(config.systemId)?.name;
    const template = config.templateId
      ? TEMPLATES.find((entry) => entry.id === config.templateId)
      : undefined;
    const activity = template
      ? activityLabelForTemplate(template)
      : activityForLegacySystem(systemName);
    return {
      id: config.id,
      name: config.name,
      activity,
      ...(template?.description ? { description: template.description } : {}),
      ...(template ? { templateId: template.id } : {}),
      createdAt: config.createdAt,
    };
  });

  const setupIds = new Set(setups.map((setup) => setup.id));
  const gearIds = new Set(gear.map((entry) => entry.id));
  const seenRequirementIds = new Set<string>();
  const requirements: Requirement[] = [];
  for (const rawRequirement of Array.isArray(raw.requirements) ? raw.requirements : []) {
    const requirement = normalizeLegacyRequirementV4(rawRequirement);
    if (!requirement) continue;
    if (!setupIds.has(requirement.setupId) || seenRequirementIds.has(requirement.id)) continue;
    seenRequirementIds.add(requirement.id);
    requirements.push({
      ...requirement,
      productIds: requirement.productIds.filter((id) => gearIds.has(id)),
    });
  }

  return normalizeV5Library({
    version: 5,
    unit: raw.unit,
    theme: raw.theme,
    gear,
    setups,
    requirements,
  });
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
  return CATEGORY_ROLES[gear.category] ?? "Setup gear";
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
 * Upgrades a version 3 library. Real products stay in My Gear, once each.
 * Generic template placeholders become requirement roles, and links to real
 * products move to Requirement.productIds. The result then upgrades to v5.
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
      .map(normalizeLegacySystem)
      .filter((entry): entry is LegacySystem => entry !== null),
  );
  const systemIds = new Set(systems.map((system) => system.id));
  const configurations = uniqueById(
    (Array.isArray(raw.configurations) ? raw.configurations : [])
      .map(normalizeLegacyConfiguration)
      .filter(
        (entry): entry is LegacyConfiguration => entry !== null && systemIds.has(entry.systemId),
      ),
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

  const legacyV4Requirements = requirements.map((requirement) => {
    const { setupId, ...rest } = requirement;
    return { ...rest, configurationId: setupId };
  });

  return upgradeV4ToV5({
    version: 4,
    unit: raw.unit,
    theme: raw.theme,
    gear,
    systems,
    configurations,
    requirements: legacyV4Requirements,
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
 * Converts old pack-based data into a version 5 library. Product records are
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
      version: 5,
      unit: normalizeUnit(root?.unit),
      theme: "system",
      gear,
      setups: [],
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

  if (typeof data.version === "number" && data.version > 5) {
    throw new Error("That backup comes from a newer version of Kitnest.");
  }

  if (data.version === 5 || Array.isArray(data.setups)) {
    return { library: normalizeV5Library(data), legacy: false, ignoredPacks: 0 };
  }

  const hasWorkspaceShape =
    Array.isArray(data.systems) ||
    Array.isArray(data.configurations) ||
    Array.isArray(data.requirements) ||
    data.version === 4;
  if (hasWorkspaceShape) {
    const library = looksLikeV4(data) ? upgradeV4ToV5(data) : upgradeV3Library(data);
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

function hasCurrentShape(value: Record<string, unknown>): boolean {
  return Array.isArray(value.gear) && Array.isArray(value.setups) && Array.isArray(value.requirements);
}

function hasLegacyWorkspaceShape(value: Record<string, unknown>): boolean {
  return (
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
      if (isRecord(parsed) && hasCurrentShape(parsed)) {
        return { library: normalizeV5Library(parsed), migrated: false };
      }
      if (isRecord(parsed) && hasLegacyWorkspaceShape(parsed)) {
        const library = looksLikeV4(parsed) ? upgradeV4ToV5(parsed) : upgradeV3Library(parsed);
        return { library, migrated: true };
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
      return { library: bundle.library, migrated: true };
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
    version: 5,
    exportedAt: new Date().toISOString(),
    unit: library.unit,
    theme: library.theme,
    gear: library.gear,
    setups: library.setups,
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
  // Let the browser start the download before the object URL is released.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------- Merging backups ---------- */

export interface MergeResult {
  library: Library;
  addedGear: number;
  updatedGear: number;
  addedSetups: number;
  updatedSetups: number;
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
  if (result.addedSetups > 0) {
    parts.push(`${result.addedSetups} new ${result.addedSetups === 1 ? "setup" : "setups"}`);
  }
  if (result.updatedSetups > 0) {
    parts.push(`${result.updatedSetups} updated ${result.updatedSetups === 1 ? "setup" : "setups"}`);
  }
  if (parts.length === 0) {
    const changes = result.addedRequirements + result.updatedRequirements;
    return changes > 0
      ? `Imported ${changes} requirement ${changes === 1 ? "change" : "changes"}.`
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

function cloneSetup(setup: Setup): Setup {
  return {
    ...setup,
    ...(setup.container ? { container: { ...setup.container } } : {}),
  };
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

function sameSetupContent(first: Setup, second: Setup): boolean {
  return (
    first.name === second.name &&
    first.activity === second.activity &&
    (first.description ?? "") === (second.description ?? "") &&
    (first.templateId ?? "") === (second.templateId ?? "") &&
    (first.container?.name ?? "") === (second.container?.name ?? "") &&
    (first.container?.gearId ?? "") === (second.container?.gearId ?? "")
  );
}

function sameRequirementContent(first: Requirement, second: Requirement): boolean {
  return (
    first.setupId === second.setupId &&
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
      addedSetups: 0,
      updatedSetups: 0,
      addedRequirements: 0,
      updatedRequirements: 0,
      ignoredPacks: bundle.ignoredPacks,
      legacy: true,
    };
  }

  /* Setups: match by id, then by name and activity */
  const setups = current.setups.map(cloneSetup);
  const setupById = new Map(setups.map((setup) => [setup.id, setup]));
  const setupKey = (name: string, activity: string) =>
    `${name.trim().toLowerCase()}|${activity.trim().toLowerCase()}`;
  const setupByKey = new Map<string, Setup>();
  for (const setup of setups) {
    const key = setupKey(setup.name, setup.activity);
    if (!setupByKey.has(key)) setupByKey.set(key, setup);
  }
  const setupIdMap = new Map<string, string>();
  let addedSetups = 0;
  let updatedSetups = 0;

  for (const incomingSetup of incoming.setups) {
    const container = incomingSetup.container
      ? {
          name: incomingSetup.container.name,
          ...(incomingSetup.container.gearId && gearResult.idMap.has(incomingSetup.container.gearId)
            ? { gearId: gearResult.idMap.get(incomingSetup.container.gearId) }
            : {}),
        }
      : undefined;
    const candidate: Setup = {
      ...cloneSetup(incomingSetup),
      ...(container ? { container } : {}),
    };
    if (!container) delete candidate.container;

    const key = setupKey(candidate.name, candidate.activity);
    const match = setupById.get(incomingSetup.id) ?? setupByKey.get(key);
    if (!match) {
      setups.push(candidate);
      setupById.set(candidate.id, candidate);
      if (!setupByKey.has(key)) setupByKey.set(key, candidate);
      setupIdMap.set(incomingSetup.id, candidate.id);
      addedSetups += 1;
      continue;
    }

    setupIdMap.set(incomingSetup.id, match.id);
    const replacement: Setup = { ...candidate, id: match.id };
    if (sameSetupContent(match, replacement)) continue;

    const oldKey = setupKey(match.name, match.activity);
    const position = setups.findIndex((setup) => setup.id === match.id);
    if (position >= 0) setups[position] = replacement;
    setupById.set(replacement.id, replacement);
    if (setupByKey.get(oldKey)?.id === replacement.id && oldKey !== key) setupByKey.delete(oldKey);
    if (!setupByKey.has(key)) setupByKey.set(key, replacement);
    updatedSetups += 1;
  }

  /* Requirements: match by id, then by setup and name */
  const requirements = current.requirements.map(cloneRequirement);
  const requirementById = new Map(requirements.map((requirement) => [requirement.id, requirement]));
  const requirementKey = (setupId: string, name: string) =>
    `${setupId}|${name.trim().toLowerCase()}`;
  const requirementByKey = new Map<string, Requirement>();
  for (const requirement of requirements) {
    const key = requirementKey(requirement.setupId, requirement.name);
    if (!requirementByKey.has(key)) requirementByKey.set(key, requirement);
  }
  let addedRequirements = 0;
  let updatedRequirements = 0;

  for (const incomingRequirement of incoming.requirements) {
    const setupId = setupIdMap.get(incomingRequirement.setupId);
    if (!setupId) continue;
    const productIds = uniqueStrings(
      incomingRequirement.productIds
        .map((id) => gearResult.idMap.get(id))
        .filter((id): id is string => Boolean(id)),
    );
    const key = requirementKey(setupId, incomingRequirement.name);
    const match = requirementById.get(incomingRequirement.id) ?? requirementByKey.get(key);
    const candidate: Requirement = {
      ...cloneRequirement(incomingRequirement),
      id: match?.id ?? incomingRequirement.id,
      setupId,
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

    const oldKey = requirementKey(match.setupId, match.name);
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
    library: normalizeV5Library({
      version: 5,
      unit: current.unit,
      theme: current.theme,
      gear: gearResult.gear,
      setups,
      requirements,
    }),
    addedGear: gearResult.added,
    updatedGear: gearResult.updated,
    addedSetups,
    updatedSetups,
    addedRequirements,
    updatedRequirements,
    ignoredPacks: 0,
    legacy: false,
  };
}
