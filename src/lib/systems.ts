import { STANDARD_CATEGORIES, SYSTEM_SEEDS, seedSystemId } from "../data/systems";
import type { SystemTemplate, TemplateComponent } from "../data/templates";
import type {
  Configuration,
  Gear,
  GearStatus,
  GearSystem,
  InventoryStatus,
  Library,
  Requirement,
  RequirementDraft,
} from "../types";
import { clampQuantity, makeConfiguration, makeRequirement } from "./factories";
import { createId } from "./ids";

interface StatusMeta {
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

export function compareCategories(first: string, second: string, primary?: string): number {
  if (primary) {
    const firstIsPrimary = first === primary;
    const secondIsPrimary = second === primary;
    if (firstIsPrimary !== secondIsPrimary) return firstIsPrimary ? -1 : 1;
  }
  const firstRank = STANDARD_CATEGORIES.indexOf(first);
  const secondRank = STANDARD_CATEGORIES.indexOf(second);
  const firstOrder = firstRank === -1 ? Number.MAX_SAFE_INTEGER : firstRank;
  const secondOrder = secondRank === -1 ? Number.MAX_SAFE_INTEGER : secondRank;
  return firstOrder - secondOrder || first.localeCompare(second);
}

/* ---------- Component summaries and readiness ---------- */

export interface RequirementSummary {
  qty: number;
  /** Products that still exist in My Gear, in assignment order. */
  products: Gear[];
  ownedUnits: number;
  /** Missing units that need buying (product status Need or Want). */
  toGetUnits: number;
  replaceUnits: number;
  /** Required units with no product assigned to cover them. */
  unassignedUnits: number;
  missingUnits: number;
  /** Weight of the allocated product units. Unassigned units have no weight. */
  estimatedWeight: number;
  ownedWeight: number;
  missingWeight: number;
  hasWeight: boolean;
  /** Derived display status. Ownership itself lives on the products. */
  status: GearStatus;
}

const ALLOCATION_ORDER: Record<InventoryStatus, number> = {
  owned: 0,
  replace: 1,
  need: 2,
  want: 3,
};

/**
 * Fulfils a component's quantity from its assigned products. Owned products
 * count first, then Replace, Need, and Want. Product status is never changed.
 */
export function requirementSummary(
  requirement: Requirement,
  gearById: Map<string, Gear>,
): RequirementSummary {
  const products = requirement.productIds
    .map((id) => gearById.get(id))
    .filter((gear): gear is Gear => gear !== undefined);
  const qty = clampQuantity(requirement.qty);
  const ordered = [...products].sort(
    (first, second) => ALLOCATION_ORDER[first.status] - ALLOCATION_ORDER[second.status],
  );

  let remaining = qty;
  let ownedUnits = 0;
  let toGetUnits = 0;
  let replaceUnits = 0;
  let estimatedWeight = 0;
  let ownedWeight = 0;
  let missingWeight = 0;

  for (const gear of ordered) {
    if (remaining <= 0) break;
    const units = Math.min(remaining, clampQuantity(gear.quantity));
    const unitWeight = Math.max(0, gear.grams);
    estimatedWeight += units * unitWeight;
    remaining -= units;
    if (gear.status === "owned") {
      ownedUnits += units;
      ownedWeight += units * unitWeight;
    } else if (gear.status === "replace") {
      replaceUnits += units;
      missingWeight += units * unitWeight;
    } else {
      toGetUnits += units;
      missingWeight += units * unitWeight;
    }
  }

  const unassignedUnits = remaining;
  const missingUnits = toGetUnits + replaceUnits + unassignedUnits;
  const status: GearStatus = requirement.optional
    ? "optional"
    : missingUnits === 0
      ? "owned"
      : unassignedUnits === 0 && toGetUnits === 0
        ? "replace"
        : "need";

  return {
    qty,
    products,
    ownedUnits,
    toGetUnits,
    replaceUnits,
    unassignedUnits,
    missingUnits,
    estimatedWeight,
    ownedWeight,
    missingWeight,
    hasWeight: estimatedWeight > 0,
    status,
  };
}

export interface ConfigurationReadiness {
  requiredUnits: number;
  ownedUnits: number;
  toGetUnits: number;
  replaceUnits: number;
  unassignedUnits: number;
  stillNeededUnits: number;
  optionalUnits: number;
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
  let unassignedUnits = 0;
  let stillNeededUnits = 0;
  let optionalUnits = 0;
  let ownedWeight = 0;
  let missingWeight = 0;
  let estimatedWeight = 0;

  for (const requirement of requirements) {
    if (requirement.configurationId !== configurationId) continue;
    const summary = requirementSummary(requirement, gearById);
    if (requirement.optional) {
      optionalUnits += summary.qty;
      ownedWeight += summary.ownedWeight;
      missingWeight += summary.missingWeight;
      estimatedWeight += summary.estimatedWeight;
      continue;
    }
    requiredUnits += summary.qty;
    ownedUnits += summary.ownedUnits;
    toGetUnits += summary.toGetUnits;
    replaceUnits += summary.replaceUnits;
    unassignedUnits += summary.unassignedUnits;
    stillNeededUnits += summary.missingUnits;
    ownedWeight += summary.ownedWeight;
    missingWeight += summary.missingWeight;
    estimatedWeight += summary.estimatedWeight;
  }

  return {
    requiredUnits,
    ownedUnits,
    toGetUnits,
    replaceUnits,
    unassignedUnits,
    stillNeededUnits,
    optionalUnits,
    ownedWeight,
    missingWeight,
    estimatedWeight,
    hasRequired: requiredUnits > 0,
    hasWeight: estimatedWeight > 0,
    ratio: requiredUnits > 0 ? ownedUnits / requiredUnits : 0,
    ready: requiredUnits > 0 && stillNeededUnits === 0,
  };
}

/* ---------- Shared product helpers ---------- */

interface GearUsage {
  system: GearSystem;
  configuration: Configuration;
}

/** Every configuration with a component that references each product. */
export function gearUsageMap(library: Library): Map<string, GearUsage[]> {
  const configsById = new Map(library.configurations.map((config) => [config.id, config]));
  const systemsById = new Map(library.systems.map((system) => [system.id, system]));
  const seen = new Set<string>();
  const result = new Map<string, GearUsage[]>();

  for (const requirement of library.requirements) {
    for (const gearId of requirement.productIds) {
      const key = `${gearId}|${requirement.configurationId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const configuration = configsById.get(requirement.configurationId);
      const system = configuration ? systemsById.get(configuration.systemId) : undefined;
      if (!configuration || !system) continue;
      const list = result.get(gearId) ?? [];
      list.push({ system, configuration });
      result.set(gearId, list);
    }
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

/** Editing a product updates the shared record and every component that uses it. */
export function updateGearInLibrary(
  library: Library,
  gearId: string,
  patch: Partial<Omit<Gear, "id">>,
): Library {
  const current = library.gear.find((entry) => entry.id === gearId);
  if (!current) return library;

  const nextGear: Gear = {
    ...current,
    ...patch,
    id: current.id,
    ...(patch.specs ? { specs: patch.specs.map((spec) => ({ ...spec })) } : {}),
  };

  return {
    ...library,
    gear: library.gear.map((entry) => (entry.id === gearId ? nextGear : entry)),
  };
}

/** Edits the generic component only. Product records are never changed here. */
export function updateRequirementInLibrary(
  library: Library,
  requirementId: string,
  draft: RequirementDraft,
): Library {
  const current = library.requirements.find((entry) => entry.id === requirementId);
  if (!current) return library;

  const gearIds = new Set(library.gear.map((entry) => entry.id));
  const nextRequirement = makeRequirement(
    current.configurationId,
    {
      ...draft,
      specs: draft.specs ?? current.specs,
      productIds: draft.productIds.filter((id) => gearIds.has(id)),
    },
    current.id,
  );

  return {
    ...library,
    requirements: library.requirements.map((entry) =>
      entry.id === requirementId ? nextRequirement : entry,
    ),
  };
}

/** Deleting a product unassigns it. Components stay and become unfulfilled. */
export function deleteGearFromLibrary(library: Library, gearId: string): Library {
  return {
    ...library,
    gear: library.gear.filter((entry) => entry.id !== gearId),
    requirements: library.requirements.map((requirement) =>
      requirement.productIds.includes(gearId)
        ? { ...requirement, productIds: requirement.productIds.filter((id) => id !== gearId) }
        : requirement,
    ),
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

interface DuplicateResult {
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
  const requirements: Requirement[] = library.requirements
    .filter((requirement) => requirement.configurationId === configurationId)
    .map((requirement) => ({
      ...requirement,
      id: createId("req"),
      configurationId: newId,
      productIds: [...requirement.productIds],
      ...(requirement.specs ? { specs: requirement.specs.map((spec) => ({ ...spec })) } : {}),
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

export function templateCounts(template: SystemTemplate): {
  total: number;
  required: number;
  optional: number;
} {
  const optional = template.components.filter((component) => component.optional).length;
  return { total: template.components.length, required: template.components.length - optional, optional };
}

function templateRequirementDraft(component: TemplateComponent): RequirementDraft {
  return {
    name: component.name,
    ...(component.description ? { description: component.description } : {}),
    category: component.category,
    optional: Boolean(component.optional),
    qty: clampQuantity(component.qty),
    ...(component.note ? { note: component.note } : {}),
    ...(component.specs && component.specs.length > 0
      ? { specs: component.specs.map((spec) => ({ ...spec })) }
      : {}),
    productIds: [],
  };
}

function componentNameKey(name: string): string {
  return name.trim().toLowerCase();
}

export interface TemplateUsage {
  configuration: Configuration;
  /** Template components that the linked configuration does not have yet. */
  missingComponents: TemplateComponent[];
}

/** Returns the configuration made from a template and any slots it is missing. */
export function templateUsageFor(library: Library, template: SystemTemplate): TemplateUsage | null {
  const configuration = library.configurations.find((config) => config.templateId === template.id);
  if (!configuration) return null;
  const existing = new Set(
    library.requirements
      .filter((requirement) => requirement.configurationId === configuration.id)
      .map((requirement) => componentNameKey(requirement.name)),
  );
  const seen = new Set<string>();
  const missingComponents = template.components.filter((component) => {
    const key = componentNameKey(component.name);
    if (existing.has(key) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return { configuration, missingComponents };
}

interface AppliedTemplate {
  library: Library;
  systemId: string;
  configurationId: string;
  addedRequirements: number;
}

/**
 * Adds a template as a new, editable configuration. Templates define generic
 * components only, so nothing is added to or changed in My Gear.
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
  configuration.templateId = template.id;

  const requirements = template.components.map((component) =>
    makeRequirement(configuration.id, templateRequirementDraft(component)),
  );

  return {
    library: {
      ...library,
      systems,
      configurations: [...library.configurations, configuration],
      requirements: [...library.requirements, ...requirements],
    },
    systemId: targetSystem.id,
    configurationId: configuration.id,
    addedRequirements: requirements.length,
  };
}

interface UpdatedTemplate {
  library: Library;
  configurationId: string;
  addedRequirements: number;
}

/**
 * Adds only the template components missing from its linked configuration.
 * Existing components, edits, quantities, and product assignments stay as-is.
 */
export function updateConfigurationFromTemplate(
  library: Library,
  template: SystemTemplate,
): UpdatedTemplate | null {
  const usage = templateUsageFor(library, template);
  if (!usage) return null;
  const configurationId = usage.configuration.id;
  if (usage.missingComponents.length === 0) {
    return { library, configurationId, addedRequirements: 0 };
  }
  const requirements = usage.missingComponents.map((component) =>
    makeRequirement(configurationId, templateRequirementDraft(component)),
  );
  return {
    library: {
      ...library,
      requirements: [...library.requirements, ...requirements],
    },
    configurationId,
    addedRequirements: requirements.length,
  };
}
