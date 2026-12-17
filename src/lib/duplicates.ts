import type { Gear, GearSpec, Library } from "../types";

export interface DuplicateGroup {
  key: string;
  gear: Gear[];
  suggestedKeepId: string;
}

interface DuplicateCandidate {
  name?: string;
  brand?: string;
  model?: string;
  sourceUrl?: string;
}

export function normalizeDuplicateText(value: string | undefined): string {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function keysFor(candidate: DuplicateCandidate): string[] {
  const keys = new Set<string>();
  const name = normalizeDuplicateText(candidate.name);
  if (name.length >= 2) keys.add(`name:${name}`);

  const brand = normalizeDuplicateText(candidate.brand);
  const model = normalizeDuplicateText(candidate.model);
  if (brand && model) {
    keys.add(`brand-model:${brand}|${model}`);
    const combined = normalizeDuplicateText(`${candidate.brand ?? ""} ${candidate.model ?? ""}`);
    if (combined.length >= 2) keys.add(`name:${combined}`);
  }

  const href = candidate.sourceUrl?.trim().toLowerCase().replace(/\/+$/, "");
  if (href && /^https?:\/\//.test(href)) keys.add(`url:${href}`);

  return [...keys];
}

function scoreCompleteness(gear: Gear): number {
  let score = 0;
  if (gear.brand) score += 2;
  if (gear.model) score += 2;
  if (gear.grams > 0) score += 3;
  if (gear.weightSource === "source") score += 1;
  if (gear.notes) score += 2;
  if (gear.sourceUrl) score += 1;
  if (gear.imageUrl) score += 1;
  score += Math.min(4, gear.specs?.length ?? 0);
  if (gear.status === "owned") score += 2;
  return score;
}

function suggestKeep(gear: Gear[]): Gear {
  let best = gear[0];
  let bestScore = scoreCompleteness(best);
  for (const entry of gear.slice(1)) {
    const score = scoreCompleteness(entry);
    if (score > bestScore) {
      best = entry;
      bestScore = score;
    }
  }
  return best;
}

function findRoot(parent: number[], index: number): number {
  let root = index;
  while (parent[root] !== root) root = parent[root];
  let current = index;
  while (parent[current] !== current) {
    const next = parent[current];
    parent[current] = root;
    current = next;
  }
  return root;
}

function unite(parent: number[], first: number, second: number) {
  const firstRoot = findRoot(parent, first);
  const secondRoot = findRoot(parent, second);
  if (firstRoot !== secondRoot) parent[secondRoot] = firstRoot;
}

/** Groups My Gear records that share a normalized name, brand + model, or source link. */
export function findDuplicateGroups(gear: Gear[]): DuplicateGroup[] {
  if (gear.length < 2) return [];
  const parent = gear.map((_, index) => index);
  const firstByKey = new Map<string, number>();

  gear.forEach((entry, index) => {
    for (const key of keysFor(entry)) {
      const previous = firstByKey.get(key);
      if (previous === undefined) firstByKey.set(key, index);
      else unite(parent, previous, index);
    }
  });

  const byRoot = new Map<number, Gear[]>();
  gear.forEach((entry, index) => {
    const root = findRoot(parent, index);
    const list = byRoot.get(root) ?? [];
    list.push(entry);
    byRoot.set(root, list);
  });

  return [...byRoot.values()]
    .filter((items) => items.length > 1)
    .map((items) => ({
      key: items
        .map((entry) => entry.id)
        .slice()
        .sort()
        .join("~"),
      gear: items,
      suggestedKeepId: suggestKeep(items).id,
    }))
    .sort(
      (first, second) =>
        first.gear[0].name.localeCompare(second.gear[0].name) ||
        first.gear[0].id.localeCompare(second.gear[0].id),
    );
}

/** Finds existing records that look like a product being added or edited. */
export function findPossibleMatches(
  candidate: DuplicateCandidate,
  gear: Gear[],
  ignoreId?: string,
): Gear[] {
  const candidateKeys = keysFor(candidate);
  if (candidateKeys.length === 0) return [];
  const keySet = new Set(candidateKeys);
  return gear.filter(
    (entry) =>
      entry.id !== ignoreId && keysFor(entry).some((key) => keySet.has(key)),
  );
}

export function mergeGearRecords(keep: Gear, duplicates: Gear[]): Gear {
  let brand = keep.brand;
  let model = keep.model;
  let category =
    keep.category && keep.category !== "Uncategorised" ? keep.category : undefined;
  let grams = keep.grams;
  let weightSource = keep.weightSource;
  let sourceName = keep.sourceName;
  let sourceUrl = keep.sourceUrl;
  let imageUrl = keep.imageUrl;
  const notes: string[] = [];
  const noteKeys = new Set<string>();
  const addNote = (value: string | undefined) => {
    const trimmed = value?.trim();
    if (!trimmed) return;
    const key = normalizeDuplicateText(trimmed);
    if (noteKeys.has(key)) return;
    noteKeys.add(key);
    notes.push(trimmed);
  };
  addNote(keep.notes);

  const specs: GearSpec[] = [];
  const specKeys = new Set<string>();
  const addSpecs = (list: GearSpec[] | undefined) => {
    for (const spec of list ?? []) {
      const key = `${normalizeDuplicateText(spec.label)}|${normalizeDuplicateText(spec.value)}`;
      if (specKeys.has(key)) continue;
      specKeys.add(key);
      specs.push({ ...spec });
    }
  };
  addSpecs(keep.specs);

  for (const duplicate of duplicates) {
    if (!brand && duplicate.brand) brand = duplicate.brand;
    if (!model && duplicate.model) model = duplicate.model;
    if (
      (!category || category === "Uncategorised") &&
      duplicate.category &&
      duplicate.category !== "Uncategorised"
    ) {
      category = duplicate.category;
    }
    if (grams <= 0 && duplicate.grams > 0) {
      grams = duplicate.grams;
      weightSource = duplicate.weightSource;
    }
    if (!sourceName && duplicate.sourceName) sourceName = duplicate.sourceName;
    if (!sourceUrl && duplicate.sourceUrl) sourceUrl = duplicate.sourceUrl;
    if (!imageUrl && duplicate.imageUrl) imageUrl = duplicate.imageUrl;
    addNote(duplicate.notes);
    addSpecs(duplicate.specs);
  }

  return {
    ...keep,
    ...(brand ? { brand } : {}),
    ...(model ? { model } : {}),
    category: category ?? keep.category,
    grams: Math.max(0, Math.round(grams)),
    weightSource,
    ...(notes.length > 0 ? { notes: notes.join("\n") } : {}),
    ...(sourceName ? { sourceName } : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    ...(specs.length > 0 ? { specs } : {}),
  };
}

/**
 * Merges duplicate records into the kept record: missing details and specs are
 * filled in, setup requirement and container links point at the kept record, and duplicates
 * are removed from My Gear.
 */
export function mergeGearDuplicates(
  library: Library,
  keepId: string,
  duplicateIds: string[],
): Library {
  const keep = library.gear.find((entry) => entry.id === keepId);
  if (!keep) return library;
  const ids = new Set(duplicateIds.filter((id) => id !== keepId));
  if (ids.size === 0) return library;

  const duplicates = library.gear.filter((entry) => ids.has(entry.id));
  if (duplicates.length === 0) return library;
  const mergedKeep = mergeGearRecords(keep, duplicates);

  const requirements = library.requirements.map((requirement) => {
    let changed = false;
    const seen = new Set<string>();
    const productIds: string[] = [];
    for (const id of requirement.productIds) {
      const mapped = ids.has(id) ? keepId : id;
      if (mapped !== id) changed = true;
      if (seen.has(mapped)) {
        changed = true;
        continue;
      }
      seen.add(mapped);
      productIds.push(mapped);
    }
    return changed ? { ...requirement, productIds } : requirement;
  });

  const setups = library.setups.map((setup) => {
    if (!setup.container?.gearId) return setup;
    if (setup.container.gearId === keepId || ids.has(setup.container.gearId)) {
      return {
        ...setup,
        container: { ...setup.container, gearId: keepId, name: mergedKeep.name },
      };
    }
    return setup;
  });

  return {
    ...library,
    gear: library.gear.flatMap((entry) => {
      if (entry.id === keepId) return [mergedKeep];
      if (ids.has(entry.id)) return [];
      return [entry];
    }),
    requirements,
    setups,
  };
}
