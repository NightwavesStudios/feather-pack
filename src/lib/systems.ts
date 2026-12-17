import { STANDARD_CATEGORIES } from "../data/systems";
import type { StartingPoint, StartingPointComponent } from "../data/startingPoints";
import type {
  Gear,
  GearStatus,
  InventoryStatus,
  Library,
  Requirement,
  RequirementDraft,
  Setup,
} from "../types";
import { clampQuantity, makeRequirement } from "./factories";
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

export function compareCategories(first: string, second: string): number {
  const firstRank = STANDARD_CATEGORIES.indexOf(first);
  const secondRank = STANDARD_CATEGORIES.indexOf(second);
  const firstOrder = firstRank === -1 ? Number.MAX_SAFE_INTEGER : firstRank;
  const secondOrder = secondRank === -1 ? Number.MAX_SAFE_INTEGER : secondRank;
  return firstOrder - secondOrder || first.localeCompare(second);
}

/* ---------- Requirement summaries and setup completion ---------- */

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
 * Fulfils a requirement's quantity from its assigned products. Owned products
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

export interface SetupReadiness {
  requiredUnits: number;
  ownedUnits: number;
  toGetUnits: number;
  replaceUnits: number;
  unassignedUnits: number;
  stillNeededUnits: number;
  optionalUnits: number;
  hasRequired: boolean;
  ratio: number;
  ready: boolean;
}

/** Completion for a setup. Optional requirements and containers are excluded. */
export function setupReadiness(
  setupId: string,
  requirements: Requirement[],
  gearById: Map<string, Gear>,
): SetupReadiness {
  let requiredUnits = 0;
  let ownedUnits = 0;
  let toGetUnits = 0;
  let replaceUnits = 0;
  let unassignedUnits = 0;
  let stillNeededUnits = 0;
  let optionalUnits = 0;

  for (const requirement of requirements) {
    if (requirement.setupId !== setupId) continue;
    const summary = requirementSummary(requirement, gearById);
    if (requirement.optional) {
      optionalUnits += summary.qty;
      continue;
    }
    requiredUnits += summary.qty;
    ownedUnits += summary.ownedUnits;
    toGetUnits += summary.toGetUnits;
    replaceUnits += summary.replaceUnits;
    unassignedUnits += summary.unassignedUnits;
    stillNeededUnits += summary.missingUnits;
  }

  return {
    requiredUnits,
    ownedUnits,
    toGetUnits,
    replaceUnits,
    unassignedUnits,
    stillNeededUnits,
    optionalUnits,
    hasRequired: requiredUnits > 0,
    ratio: requiredUnits > 0 ? ownedUnits / requiredUnits : 0,
    ready: requiredUnits > 0 && stillNeededUnits === 0,
  };
}

/* ---------- Shared product helpers ---------- */

/** Every setup that uses each product as a requirement or a container. */
export function gearUsageMap(library: Library): Map<string, Setup[]> {
  const setupsById = new Map(library.setups.map((setup) => [setup.id, setup]));
  const seen = new Set<string>();
  const result = new Map<string, Setup[]>();

  const add = (gearId: string, setup: Setup | undefined) => {
    if (!setup) return;
    const key = `${gearId}|${setup.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    const list = result.get(gearId) ?? [];
    list.push(setup);
    result.set(gearId, list);
  };

  for (const requirement of library.requirements) {
    const setup = setupsById.get(requirement.setupId);
    if (!setup) continue;
    for (const gearId of requirement.productIds) add(gearId, setup);
  }
  for (const setup of library.setups) {
    if (setup.container?.gearId) add(setup.container.gearId, setup);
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

export function uniqueSetupName(existing: Setup[], name: string): string {
  const base = name.trim() || "Untitled setup";
  const taken = new Set(existing.map((setup) => setup.name.trim().toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  let copy = 2;
  while (taken.has(`${base} ${copy}`.toLowerCase())) copy += 1;
  return `${base} ${copy}`;
}

/* ---------- State changes ---------- */

/** Editing a product updates the shared record and every setup that uses it. */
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

type SetupPatch = Partial<Pick<Setup, "name" | "activity" | "description" | "container">>;

export function updateSetupInLibrary(
  library: Library,
  setupId: string,
  patch: SetupPatch,
): Library {
  const current = library.setups.find((setup) => setup.id === setupId);
  if (!current) return library;

  const next: Setup = { ...current };
  if (patch.name !== undefined) next.name = patch.name.trim() || current.name;
  if (patch.activity !== undefined) next.activity = patch.activity.trim() || current.activity;
  if ("description" in patch) {
    const description = patch.description?.trim();
    if (description) next.description = description;
    else delete next.description;
  }
  if ("container" in patch) {
    if (patch.container) {
      const name = patch.container.name.trim() || current.container?.name || "Container";
      next.container = {
        name,
        ...(patch.container.gearId ? { gearId: patch.container.gearId } : {}),
      };
    } else {
      delete next.container;
    }
  }

  return {
    ...library,
    setups: library.setups.map((setup) => (setup.id === setupId ? next : setup)),
  };
}

/** Edits the generic requirement only. Product records are never changed here. */
export function updateRequirementInLibrary(
  library: Library,
  requirementId: string,
  draft: RequirementDraft,
): Library {
  const current = library.requirements.find((entry) => entry.id === requirementId);
  if (!current) return library;

  const gearIds = new Set(library.gear.map((entry) => entry.id));
  const nextRequirement = makeRequirement(
    current.setupId,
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

/** Deleting a product unassigns it. Requirements and setups stay in place. */
export function deleteGearFromLibrary(library: Library, gearId: string): Library {
  return {
    ...library,
    gear: library.gear.filter((entry) => entry.id !== gearId),
    requirements: library.requirements.map((requirement) =>
      requirement.productIds.includes(gearId)
        ? {
            ...requirement,
            productIds: requirement.productIds.filter((id) => id !== gearId),
          }
        : requirement,
    ),
    setups: library.setups.map((setup) =>
      setup.container?.gearId === gearId
        ? { ...setup, container: { name: setup.container.name } }
        : setup,
    ),
  };
}

export function deleteSetupFromLibrary(library: Library, setupId: string): Library {
  return {
    ...library,
    setups: library.setups.filter((setup) => setup.id !== setupId),
    requirements: library.requirements.filter((requirement) => requirement.setupId !== setupId),
  };
}

interface DuplicateSetupResult {
  library: Library;
  setupId: string;
}

export function duplicateSetupInLibrary(
  library: Library,
  setupId: string,
  newId = createId("setup"),
  now = Date.now(),
): DuplicateSetupResult | null {
  const source = library.setups.find((setup) => setup.id === setupId);
  if (!source) return null;

  const copy: Setup = {
    id: newId,
    name: uniqueSetupName(library.setups, `${source.name} copy`),
    activity: source.activity,
    ...(source.description ? { description: source.description } : {}),
    ...(source.container ? { container: { ...source.container } } : {}),
    createdAt: now,
  };
  const requirements: Requirement[] = library.requirements
    .filter((requirement) => requirement.setupId === setupId)
    .map((requirement) => ({
      ...requirement,
      id: createId("req"),
      setupId: newId,
      productIds: [...requirement.productIds],
      ...(requirement.specs ? { specs: requirement.specs.map((spec) => ({ ...spec })) } : {}),
    }));

  return {
    setupId: newId,
    library: {
      ...library,
      setups: [...library.setups, copy],
      requirements: [...library.requirements, ...requirements],
    },
  };
}

/* ---------- Suggested starting points ---------- */

export function startingPointCounts(startingPoint: StartingPoint): {
  total: number;
  required: number;
  optional: number;
} {
  const optional = startingPoint.components.filter((component) => component.optional).length;
  return {
    total: startingPoint.components.length,
    required: startingPoint.components.length - optional,
    optional,
  };
}

function startingPointRequirementDraft(component: StartingPointComponent): RequirementDraft {
  return {
    name: component.name,
    description: component.description,
    category: component.category,
    optional: Boolean(component.optional),
    ...(component.perishable ? { perishable: true } : {}),
    qty: clampQuantity(component.qty),
    ...(component.note ? { note: component.note } : {}),
    ...(component.specs && component.specs.length > 0
      ? { specs: component.specs.map((spec) => ({ ...spec })) }
      : {}),
    productIds: [],
  };
}

interface AppliedStartingPoint {
  library: Library;
  setupId: string;
  addedRequirements: number;
}

/**
 * Creates an editable setup from a suggested starting point. Starting points
 * define generic requirements only, so nothing is added to or changed in My Gear.
 */
export function applyStartingPoint(
  library: Library,
  startingPoint: StartingPoint,
  newSetupId = createId("setup"),
  now = Date.now(),
): AppliedStartingPoint {
  const setup: Setup = {
    id: newSetupId,
    name: uniqueSetupName(library.setups, startingPoint.name),
    activity: startingPoint.activity,
    description: startingPoint.description,
    createdAt: now,
  };

  const requirements = startingPoint.components.map((component) =>
    makeRequirement(setup.id, startingPointRequirementDraft(component)),
  );

  return {
    library: {
      ...library,
      setups: [...library.setups, setup],
      requirements: [...library.requirements, ...requirements],
    },
    setupId: setup.id,
    addedRequirements: requirements.length,
  };
}
