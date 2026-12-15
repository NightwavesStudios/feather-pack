import { STANDARD_CATEGORIES, SYSTEM_SEEDS, seedSystemId } from "../data/systems";
import type { SystemTemplate, TemplateItem } from "../data/templates";
import type {
  Configuration,
  Gear,
  GearStatus,
  GearSystem,
  InventoryStatus,
  Library,
  Requirement,
} from "../types";
import { clampQuantity, makeConfiguration, makeGear, makeRequirement } from "./factories";
import { createId } from "./ids";

export interface StatusMeta {
  id: GearStatus;
  label: string;
  description: string;
}

export const GEAR_STATUSES: StatusMeta[] = [
  { id: "owned", label: "Owned", description: "You have it." },
  { id: "need", label: "Need", description: "Required, but not owned yet." },
  { id: "want", label: "Want", description: "Wanted, but not essential." },
  { id: "optional", label: "Optional", description: "Useful, but not necessary." },
  { id: "replace", label: "Replace", description: "Owned, but you plan to replace it." },
];

export const INVENTORY_STATUSES: StatusMeta[] = GEAR_STATUSES.filter(
  (status) => status.id !== "optional",
);

const GEAR_STATUS_IDS = new Set<string>(GEAR_STATUSES.map((status) => status.id));

export function isGearStatus(value: unknown): value is GearStatus {
  return typeof value === "string" && GEAR_STATUS_IDS.has(value);
}

export function isInventoryStatus(value: unknown): value is InventoryStatus {
  return isGearStatus(value) && value !== "optional";
}

export function statusLabel(status: GearStatus): string {
  return GEAR_STATUSES.find((entry) => entry.id === status)?.label ?? "Need";
}

export function compareCategories(first: string, second: string): number {
  const firstRank = STANDARD_CATEGORIES.indexOf(first);
  const secondRank = STANDARD_CATEGORIES.indexOf(second);
  const firstOrder = firstRank === -1 ? Number.MAX_SAFE_INTEGER : firstRank;
  const secondOrder = secondRank === -1 ? Number.MAX_SAFE_INTEGER : secondRank;
  return firstOrder - secondOrder || first.localeCompare(second);
}

/* ---------- Readiness ---------- */

export interface ConfigurationReadiness {
  requiredUnits: number;
  ownedUnits: number;
  /** Missing required units that need buying or adding (not replacements). */
  toGetUnits: number;
  replaceUnits: number;
  stillNeededUnits: number;
  optionalUnits: number;
  wantUnits: number;
  ownedWeight: number;
  missingWeight: number;
  estimatedWeight: number;
  hasRequired: boolean;
  hasWeight: boolean;
  ratio: number;
  ready: boolean;
}

export function readinessFor(
  configurationId: string,
  requirements: Requirement[],
  gearById: Map<string, Gear>,
): ConfigurationReadiness {
  let requiredUnits = 0;
  let ownedUnits = 0;
  let toGetUnits = 0;
  let replaceUnits = 0;
  let stillNeededUnits = 0;
  let optionalUnits = 0;
  let wantUnits = 0;
  let ownedWeight = 0;
  let missingWeight = 0;
  let estimatedWeight = 0;

  for (const requirement of requirements) {
    if (requirement.configurationId !== configurationId) continue;
    const gear = gearById.get(requirement.gearId);
    if (!gear) continue;

    const qty = clampQuantity(requirement.qty);
    const unitWeight = Math.max(0, gear.grams);

    if (requirement.status === "optional") {
      optionalUnits += qty;
      continue;
    }
    if (requirement.status === "want") {
      wantUnits += qty;
      continue;
    }

    requiredUnits += qty;
    estimatedWeight += qty * unitWeight;

    if (requirement.status === "owned") {
      const owned = Math.min(qty, Math.max(1, gear.quantity));
      const missing = qty - owned;
      ownedUnits += owned;
      toGetUnits += missing;
      stillNeededUnits += missing;
      ownedWeight += owned * unitWeight;
      missingWeight += missing * unitWeight;
    } else if (requirement.status === "replace") {
      replaceUnits += qty;
      stillNeededUnits += qty;
      missingWeight += qty * unitWeight;
    } else {
      toGetUnits += qty;
      stillNeededUnits += qty;
      missingWeight += qty * unitWeight;
    }
  }

  return {
    requiredUnits,
    ownedUnits,
    toGetUnits,
    replaceUnits,
    stillNeededUnits,
    optionalUnits,
    wantUnits,
    ownedWeight,
    missingWeight,
    estimatedWeight,
    hasRequired: requiredUnits > 0,
    hasWeight: estimatedWeight > 0,
    ratio: requiredUnits > 0 ? ownedUnits / requiredUnits : 0,
    ready: requiredUnits > 0 && stillNeededUnits === 0,
  };
}

/* ---------- Shared gear helpers ---------- */

export interface GearUsage {
  system: GearSystem;
  configuration: Configuration;
}

/** Every configuration that references each gear record. */
export function gearUsageMap(library: Library): Map<string, GearUsage[]> {
  const configsById = new Map(library.configurations.map((config) => [config.id, config]));
  const systemsById = new Map(library.systems.map((system) => [system.id, system]));
  const seen = new Set<string>();
  const result = new Map<string, GearUsage[]>();

  for (const requirement of library.requirements) {
    const key = `${requirement.gearId}|${requirement.configurationId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const configuration = configsById.get(requirement.configurationId);
    const system = configuration ? systemsById.get(configuration.systemId) : undefined;
    if (!configuration || !system) continue;
    const list = result.get(requirement.gearId) ?? [];
    list.push({ system, configuration });
    result.set(requirement.gearId, list);
  }

  return result;
}

export function gearSubtitle(gear: Gear): string {
  const name = gear.name.toLowerCase();
  const parts: string[] = [];
  if (gear.brand && !name.includes(gear.brand.toLowerCase())) parts.push(gear.brand);
  if (gear.model && gear.model.toLowerCase() !== name && !name.includes(gear.model.toLowerCase())) {
    parts.push(gear.model);
  }
  parts.push(gear.category);
  return parts.join(" · ");
}

export function uniqueConfigurationName(existing: Configuration[], systemId: string, name: string): string {
  const base = name.trim() || "Untitled configuration";
  const taken = new Set(
    existing.filter((config) => config.systemId === systemId).map((config) => config.name.trim().toLowerCase()),
  );
  if (!taken.has(base.toLowerCase())) return base;
  let copy = 2;
  while (taken.has(`${base} ${copy}`.toLowerCase())) copy += 1;
  return `${base} ${copy}`;
}

/* ---------- State changes ---------- */

export type RequirementPatch = Partial<Pick<Requirement, "status" | "qty" | "note">>;

/**
 * Editing a gear record updates the shared record and keeps copied statuses in
 * step. Requirements that chose a different status (for example Optional, or
 * an explicit Need for a second item) keep their own status.
 */
export function updateGearInLibrary(
  library: Library,
  gearId: string,
  patch: Partial<Omit<Gear, "id">>,
): Library {
  const current = library.gear.find((entry) => entry.id === gearId);
  if (!current) return library;

  const nextGear: Gear = { ...current, ...patch, id: current.id };
  const statusChanged = patch.status !== undefined && patch.status !== current.status;
  const requirements = statusChanged
    ? library.requirements.map((requirement) =>
        requirement.gearId === gearId && requirement.status === current.status
          ? { ...requirement, status: patch.status as InventoryStatus }
          : requirement,
      )
    : library.requirements;

  return {
    ...library,
    gear: library.gear.map((entry) => (entry.id === gearId ? nextGear : entry)),
    requirements,
  };
}

/** Requirement status drives readiness. Marking one Owned also promotes its gear. */
export function updateRequirementInLibrary(
  library: Library,
  requirementId: string,
  patch: RequirementPatch,
): Library {
  const current = library.requirements.find((entry) => entry.id === requirementId);
  if (!current) return library;

  const nextRequirement: Requirement = {
    ...current,
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.qty !== undefined ? { qty: clampQuantity(patch.qty) } : {}),
    ...(patch.note !== undefined ? { note: patch.note.trim() || undefined } : {}),
  };

  let gear = library.gear;
  if (patch.status === "owned") {
    const target = gear.find((entry) => entry.id === current.gearId);
    if (target && target.status !== "owned") {
      gear = updateGearInLibrary(library, target.id, { status: "owned" }).gear;
    }
  }

  return {
    ...library,
    gear,
    requirements: library.requirements.map((entry) =>
      entry.id === requirementId ? nextRequirement : entry,
    ),
  };
}

export function deleteGearFromLibrary(library: Library, gearId: string): Library {
  return {
    ...library,
    gear: library.gear.filter((entry) => entry.id !== gearId),
    requirements: library.requirements.filter((requirement) => requirement.gearId !== gearId),
  };
}

export function deleteSystemFromLibrary(library: Library, systemId: string): Library {
  const configIds = new Set(
    library.configurations.filter((config) => config.systemId === systemId).map((config) => config.id),
  );
  return {
    ...library,
    systems: library.systems.filter((system) => system.id !== systemId),
    configurations: library.configurations.filter((config) => !configIds.has(config.id)),
    requirements: library.requirements.filter((requirement) => !configIds.has(requirement.configurationId)),
  };
}

export function deleteConfigurationFromLibrary(library: Library, configurationId: string): Library {
  return {
    ...library,
    configurations: library.configurations.filter((config) => config.id !== configurationId),
    requirements: library.requirements.filter((req) => req.configurationId !== configurationId),
  };
}

export interface DuplicateResult {
  library: Library;
  configurationId: string;
}

export function duplicateConfigurationInLibrary(
  library: Library,
  configurationId: string,
  newId = createId("cfg"),
  now = Date.now(),
): DuplicateResult | null {
  const source = library.configurations.find((config) => config.id === configurationId);
  if (!source) return null;

  const copyName = uniqueConfigurationName(
    library.configurations,
    source.systemId,
    `${source.name} copy`,
  );
  const copy: Configuration = {
    id: newId,
    systemId: source.systemId,
    name: copyName,
    createdAt: now,
  };
  const requirements = library.requirements
    .filter((requirement) => requirement.configurationId === configurationId)
    .map((requirement) => ({
      ...requirement,
      id: createId("req"),
      configurationId: newId,
    }));

  return {
    configurationId: newId,
    library: {
      ...library,
      configurations: [...library.configurations, copy],
      requirements: [...library.requirements, ...requirements],
    },
  };
}

/* ---------- Templates ---------- */

function normalizeGearMatch(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Template items usually list only a name. Match on the fields the template
 * provides, so branded user gear still matches a generic template item.
 */
export function findMatchingGear(gear: Gear[], item: TemplateItem): Gear | undefined {
  const name = normalizeGearMatch(item.name);
  if (!name) return undefined;
  const brand = normalizeGearMatch(item.brand);
  const model = normalizeGearMatch(item.model);
  return gear.find((entry) => {
    if (normalizeGearMatch(entry.name) !== name) return false;
    if (brand && normalizeGearMatch(entry.brand) !== brand) return false;
    if (model && normalizeGearMatch(entry.model) !== model) return false;
    return true;
  });
}

/** Status a template item will get when applied to a configuration. */
export function templateRequirementStatus(existing: Gear | undefined, item: TemplateItem): GearStatus {
  if (item.optional) return "optional";
  if (existing?.status === "owned") return "owned";
  if (existing?.status === "replace") return "replace";
  return "need";
}

export function templateItemWeight(item: TemplateItem): number {
  return Math.max(0, item.grams) * clampQuantity(item.qty);
}

export function templateRequiredWeight(template: SystemTemplate): number {
  return template.items.reduce(
    (sum, item) => (item.optional ? sum : sum + templateItemWeight(item)),
    0,
  );
}

export interface AppliedTemplate {
  library: Library;
  systemId: string;
  configurationId: string;
  addedGear: number;
  linkedGear: number;
}

/**
 * Adds a template as a new, editable configuration. Missing gear records are
 * created as Need (or Want for optional items). Nothing new is marked Owned.
 */
export function applyTemplate(
  library: Library,
  template: SystemTemplate,
  newConfigurationId = createId("cfg"),
  now = Date.now(),
): AppliedTemplate {
  const seed = SYSTEM_SEEDS.find((entry) => entry.id === template.systemId);
  const seedName = seed?.name ?? "Systems";
  let systems = library.systems;
  let targetSystem = seed
    ? systems.find(
        (system) =>
          system.id === seedSystemId(seed.id) || system.name.trim().toLowerCase() === seed.name.toLowerCase(),
      )
    : undefined;

  if (!targetSystem) {
    const id = seed ? seedSystemId(seed.id) : createId("sys");
    targetSystem = { id, name: seedName, createdAt: now };
    systems = [...systems, targetSystem];
  }

  const configuration = makeConfiguration(
    targetSystem.id,
    uniqueConfigurationName(library.configurations, targetSystem.id, template.name),
    newConfigurationId,
  );
  configuration.createdAt = now;

  const gear = library.gear.map((entry) => ({
    ...entry,
    ...(entry.specs ? { specs: entry.specs.map((spec) => ({ ...spec })) } : {}),
  }));
  const requirements = [...library.requirements];
  let addedGear = 0;
  let linkedGear = 0;

  for (const item of template.items) {
    let record = findMatchingGear(gear, item);
    if (record) {
      linkedGear += 1;
    } else {
      record = makeGear({
        name: item.name,
        brand: item.brand,
        model: item.model,
        category: item.category,
        grams: item.grams,
        quantity: clampQuantity(item.qty),
        status: item.optional ? "want" : "need",
      });
      gear.push(record);
      addedGear += 1;
    }

    requirements.push(
      makeRequirement(
        configuration.id,
        record.id,
        templateRequirementStatus(record, item),
        item.qty,
        item.note,
      ),
    );
  }

  return {
    library: {
      ...library,
      gear,
      systems,
      configurations: [...library.configurations, configuration],
      requirements,
    },
    systemId: targetSystem.id,
    configurationId: configuration.id,
    addedGear,
    linkedGear,
  };
}
