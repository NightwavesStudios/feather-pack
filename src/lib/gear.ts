import type { Activity, Gear, Pack } from "../types";
import { makeGear } from "./factories";
import { suggestedGearValue } from "./value";

export interface GearStats {
  count: number;
  owned: number;
  needed: number;
  ownedWeight: number;
  neededWeight: number;
  ownedValue: number;
  neededValue: number;
  inPacks: number;
  categories: number;
  activityCount: number;
  averageOwnedValue: number;
}

export interface ActivityStats extends GearStats {
  activity: Activity;
}

export interface MissingGear {
  gearId: string;
  name: string;
  qty: number;
  weight: number;
}

export interface PackReadiness {
  /** Number of physical items in the pack. */
  total: number;
  /** Number of those items that are in the locker. */
  owned: number;
  /** Number of those items that still need to be acquired. */
  needed: number;
  ownedWeight: number;
  missingWeight: number;
  coverage: number;
  missing: MissingGear[];
}

export function gearStats(gear: Gear[], packs: Pack[] = []): GearStats {
  const usedGearIds = new Set(
    packs.flatMap((pack) =>
      pack.categories.flatMap((category) => category.items.map((item) => item.gearId)),
    ),
  );
  const categories = new Set<string>();
  const activities = new Set<string>();
  const stats = gear.reduce<GearStats>(
    (result, entry) => {
      const weight = Math.max(0, entry.grams);
      const value = Math.max(0, entry.value || 0);
      result.count += 1;
      categories.add(entry.category.trim() || "Uncategorised");
      for (const activity of entry.activities) activities.add(activity);
      if (entry.owned) {
        result.owned += 1;
        result.ownedWeight += weight;
        result.ownedValue += value;
      } else {
        result.needed += 1;
        result.neededWeight += weight;
        result.neededValue += value;
      }
      return result;
    },
    {
      count: 0,
      owned: 0,
      needed: 0,
      ownedWeight: 0,
      neededWeight: 0,
      ownedValue: 0,
      neededValue: 0,
      inPacks: 0,
      categories: 0,
      activityCount: 0,
      averageOwnedValue: 0,
    },
  );
  stats.inPacks = gear.filter((entry) => usedGearIds.has(entry.id)).length;
  stats.categories = categories.size;
  stats.activityCount = activities.size;
  stats.averageOwnedValue = stats.owned > 0 ? stats.ownedValue / stats.owned : 0;
  return stats;
}

export function packReadiness(pack: Pack, gear: Gear[] | Map<string, Gear>): PackReadiness {
  const byId = gear instanceof Map ? gear : new Map(gear.map((entry) => [entry.id, entry]));
  let total = 0;
  let owned = 0;
  let needed = 0;
  let ownedWeight = 0;
  let missingWeight = 0;
  const missing = new Map<string, MissingGear>();

  for (const category of pack.categories) {
    for (const item of category.items) {
      const record = byId.get(item.gearId);
      const qty = Math.max(1, item.qty);
      const weight = Math.max(0, item.grams) * qty;

      total += qty;
      if (!record || record.owned) {
        owned += qty;
        ownedWeight += weight;
        continue;
      }

      needed += qty;
      missingWeight += weight;
      const existing = missing.get(record.id);
      if (existing) {
        existing.qty += qty;
        existing.weight += weight;
      } else {
        missing.set(record.id, {
          gearId: record.id,
          name: record.name,
          qty,
          weight,
        });
      }
    }
  }

  return {
    total,
    owned,
    needed,
    ownedWeight,
    missingWeight,
    coverage: total > 0 ? owned / total : 0,
    missing: [...missing.values()],
  };
}

/** Which packs currently include a gear record. */
export function gearUsedIn(gearId: string, packs: Pack[]): Pack[] {
  return packs.filter((pack) =>
    pack.categories.some((category) => category.items.some((item) => item.gearId === gearId)),
  );
}

/** Ensures a locker record exists for every item in a pack. */
export function ensurePackGear(pack: Pack, gear: Gear[], index?: Map<string, Gear>): void {
  const byId = new Map<string, Gear>();
  const byKey = new Map<string, Gear>();
  const addToIndex = (entry: Gear) => {
    byId.set(entry.id, entry);
    const key = gearKey(entry.name, entry.grams);
    if (!byKey.has(key)) byKey.set(key, entry);
  };

  if (index) {
    for (const entry of index.values()) addToIndex(entry);
  }
  for (const entry of gear) addToIndex(entry);

  for (const category of pack.categories) {
    for (let position = 0; position < category.items.length; position += 1) {
      const item = category.items[position];
      let record = item.gearId ? byId.get(item.gearId) : undefined;
      if (!record) record = byKey.get(gearKey(item.name, item.grams));

      if (!record) {
        record = makeGear(
          item.name || "Untitled item",
          item.grams,
          category.name || "Uncategorised",
          [pack.activity],
          true,
          { value: suggestedGearValue(item.name) },
        );
        gear.push(record);
        addToIndex(record);
      }

      category.items[position] = {
        ...item,
        gearId: record.id,
        name: record.name,
        grams: record.grams,
      };
      if (index) index.set(record.id, record);
    }
  }
}

export function gearKey(name: string, grams: number): string {
  return `${name.trim().toLowerCase()}::${Math.max(0, Math.round(grams))}`;
}
