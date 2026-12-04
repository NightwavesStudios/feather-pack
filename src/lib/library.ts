import type { Activity, Category, Gear, GearBundle, GearItem, Library, Pack, Unit } from "../types";
import { inferActivity, isActivity, normalizeActivities } from "./activities";
import { makeGear } from "./factories";
import { ensurePackGear, gearKey } from "./gear";
import { createId } from "./ids";
import { seedLibrary } from "./seed";
import { suggestedGearValue } from "./value";

const STORAGE_KEY = "feather.library.v1";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeItem(raw: unknown): GearItem | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw.name === "string" ? raw.name : "";
  if (!name.trim()) return null;

  const grams = typeof raw.grams === "number" && Number.isFinite(raw.grams)
    ? Math.max(0, Math.round(raw.grams))
    : 0;
  const qty = typeof raw.qty === "number" && Number.isFinite(raw.qty)
    ? Math.min(999, Math.max(1, Math.round(raw.qty)))
    : 1;

  return {
    id: typeof raw.id === "string" ? raw.id : createId("item"),
    gearId: typeof raw.gearId === "string" ? raw.gearId : "",
    name: name.trim(),
    grams,
    qty,
    worn: raw.worn === true,
    consumable: raw.consumable === true,
  };
}

function normalizeCategory(raw: unknown): Category | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Untitled category";
  const items = Array.isArray(raw.items)
    ? raw.items.map(normalizeItem).filter((item): item is GearItem => item !== null)
    : [];
  return {
    id: typeof raw.id === "string" ? raw.id : createId("cat"),
    name,
    items,
  };
}

export function normalizeGear(raw: unknown): Gear | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw.name === "string" ? raw.name : "";
  if (!name.trim()) return null;

  const grams = typeof raw.grams === "number" && Number.isFinite(raw.grams)
    ? Math.max(0, Math.round(raw.grams))
    : 0;
  const activities = normalizeActivities(raw.activities);
  const specs = Array.isArray(raw.specs)
    ? raw.specs
        .filter((entry): entry is Record<string, unknown> => isRecord(entry))
        .map((entry) => ({
          label: typeof entry.label === "string" ? entry.label.trim() : "",
          value: typeof entry.value === "string" ? entry.value.trim() : "",
        }))
        .filter((entry) => entry.label && entry.value)
        .slice(0, 12)
    : [];
  const brand = typeof raw.brand === "string" && raw.brand.trim() ? raw.brand.trim() : undefined;
  const sourceUrl =
    typeof raw.sourceUrl === "string" && /^https?:\/\//i.test(raw.sourceUrl.trim())
      ? raw.sourceUrl.trim()
      : undefined;
  const sourceName =
    typeof raw.sourceName === "string" && raw.sourceName.trim()
      ? raw.sourceName.trim()
      : undefined;
  const value =
    typeof raw.value === "number" && Number.isFinite(raw.value)
      ? Math.max(0, Math.round(raw.value * 100) / 100)
      : suggestedGearValue(name);

  return {
    id: typeof raw.id === "string" ? raw.id : createId("gear"),
    name: name.trim(),
    grams,
    category:
      typeof raw.category === "string" && raw.category.trim()
        ? raw.category.trim()
        : "Uncategorised",
    activities: activities.length > 0 ? activities : ["other"],
    owned: raw.owned !== false,
    value,
    ...(brand ? { brand } : {}),
    ...(specs.length > 0 ? { specs } : {}),
    ...(sourceName ? { sourceName } : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
  };
}

export function normalizePack(raw: unknown): Pack | null {
  if (!isRecord(raw)) return null;
  const name = typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Imported pack";
  const categories = Array.isArray(raw.categories)
    ? raw.categories.map(normalizeCategory).filter((category): category is Category => category !== null)
    : [];
  const activity: Activity = isActivity(raw.activity) ? raw.activity : inferActivity(name);

  return {
    id: typeof raw.id === "string" ? raw.id : createId("pack"),
    name,
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
    activity,
    categories,
  };
}

function normalizeGearList(raw: unknown): Gear[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeGear).filter((entry): entry is Gear => entry !== null);
}

function starterLibrary(): Library {
  const seed = seedLibrary();
  return {
    version: 2,
    unit: "metric",
    activePackId: seed.packs[0]?.id ?? null,
    packs: seed.packs,
    gear: seed.gear,
  };
}

export function loadLibrary(): Library {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return starterLibrary();
  }
  if (!raw) return starterLibrary();

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.packs)) return starterLibrary();

    const packs = parsed.packs
      .map(normalizePack)
      .filter((pack): pack is Pack => pack !== null);
    const gear = normalizeGearList(parsed.gear);

    // Older libraries have no locker: derive it from the packs once, then
    // every item points at a record that can be edited or marked as needed.
    const index = new Map(gear.map((entry) => [entry.id, entry]));
    for (const pack of packs) ensurePackGear(pack, gear, index);

    const activePackId =
      typeof parsed.activePackId === "string" && packs.some((pack) => pack.id === parsed.activePackId)
        ? parsed.activePackId
        : packs[0]?.id ?? null;
    const unit: Unit =
      parsed.unit === "imperial" || parsed.unit === "pounds" ? parsed.unit : "metric";

    return { version: 2, unit, activePackId, packs, gear };
  } catch {
    return starterLibrary();
  }
}

export function saveLibrary(library: Library): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
  } catch {
    // Storage can be full or blocked; the app keeps working in memory.
  }
}

export function downloadBackup(library: Library): void {
  const payload = {
    app: "feather",
    version: 2,
    exportedAt: new Date().toISOString(),
    unit: library.unit,
    gear: library.gear,
    packs: library.packs,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `feather-backup-${date}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/** Reads a Feather backup (or a bare pack / array of packs), including the locker when present. */
export function readBackupFile(text: string): GearBundle {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }

  let packCandidates: unknown[] = [];
  let gearCandidates: unknown[] = [];

  if (Array.isArray(data)) {
    packCandidates = data;
  } else if (isRecord(data)) {
    if (Array.isArray(data.packs)) packCandidates = data.packs;
    else if (Array.isArray(data.lists)) packCandidates = data.lists;
    else if (Array.isArray(data.categories)) packCandidates = [data];
    if (Array.isArray(data.gear)) gearCandidates = data.gear;
  }

  const packs = packCandidates
    .map(normalizePack)
    .filter((pack): pack is Pack => pack !== null);
  const gear = normalizeGearList(gearCandidates);

  if (packs.length === 0 && gear.length === 0) {
    throw new Error("That file doesn't look like a Feather backup.");
  }

  return { packs, gear };
}

export interface MergeBundleResult {
  library: Library;
  addedPacks: number;
  updatedPacks: number;
  addedGear: number;
  updatedGear: number;
}

/**
 * Merges a pack bundle into a library. Gear is matched by id or by name+weight;
 * with `replaceMatchedGear` (backup restore) existing locker records are updated,
 * while share imports keep your local ownership state.
 */
export function mergeBundle(
  current: Library,
  incoming: GearBundle,
  replaceMatchedGear = false,
): MergeBundleResult {
  const gear = current.gear.map((entry) => ({ ...entry, activities: [...entry.activities] }));
  const byId = new Map(gear.map((entry) => [entry.id, entry]));
  const byKey = new Map(gear.map((entry) => [gearKey(entry.name, entry.grams), entry]));
  const idMap = new Map<string, string>();
  let addedGear = 0;
  let updatedGear = 0;

  for (const raw of incoming.gear) {
    const candidate = normalizeGear(raw);
    if (!candidate) continue;
    const candidateKey = gearKey(candidate.name, candidate.grams);
    const match = byId.get(candidate.id) ?? byKey.get(candidateKey);

    if (!match) {
      gear.push(candidate);
      byId.set(candidate.id, candidate);
      if (!byKey.has(candidateKey)) byKey.set(candidateKey, candidate);
      idMap.set(candidate.id, candidate.id);
      addedGear += 1;
      continue;
    }

    idMap.set(candidate.id, match.id);
    if (!replaceMatchedGear) continue;

    const oldKey = gearKey(match.name, match.grams);
    const replacement = { ...candidate, id: match.id };
    const index = gear.findIndex((entry) => entry.id === match.id);
    if (index >= 0) gear[index] = replacement;
    byId.set(replacement.id, replacement);
    byKey.delete(oldKey);
    byKey.set(gearKey(replacement.name, replacement.grams), replacement);
    updatedGear += 1;
  }

  const incomingPacks = incoming.packs.map((pack) => ({
    ...pack,
    categories: pack.categories.map((category) => ({
      ...category,
      items: category.items.map((item) => ({
        ...item,
        gearId: idMap.get(item.gearId) ?? item.gearId,
      })),
    })),
  }));

  const gearIndex = new Map(gear.map((entry) => [entry.id, entry]));
  const gearBeforeFallbacks = gear.length;
  for (const pack of incomingPacks) ensurePackGear(pack, gear, gearIndex);
  addedGear += gear.length - gearBeforeFallbacks;

  const packs = [...current.packs];
  let addedPacks = 0;
  let updatedPacks = 0;
  for (const pack of incomingPacks) {
    const existingIndex = packs.findIndex(
      (entry) =>
        entry.id === pack.id ||
        entry.name.trim().toLowerCase() === pack.name.trim().toLowerCase(),
    );
    if (existingIndex >= 0) {
      packs[existingIndex] = { ...pack, createdAt: packs[existingIndex].createdAt };
      updatedPacks += 1;
    } else {
      packs.unshift(pack);
      addedPacks += 1;
    }
  }

  return {
    library: {
      version: 2,
      unit: current.unit,
      activePackId: current.activePackId,
      packs,
      gear,
    },
    addedPacks,
    updatedPacks,
    addedGear,
    updatedGear,
  };
}

/** Builds a standalone locker record for a pack item that has no link yet. */
export function inferGearForItem(item: GearItem, pack: Pack, category: Category): Gear {
  return makeGear(
    item.name || "Untitled item",
    item.grams,
    category.name || "Uncategorised",
    [pack.activity],
    true,
    { value: suggestedGearValue(item.name) },
  );
}
