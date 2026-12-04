import type { Activity, Category, Gear, GearItem, Pack } from "../types";
import { createId } from "./ids";

export function makePack(name = "Untitled pack", activity: Activity = "backpacking"): Pack {
  return {
    id: createId("pack"),
    name,
    createdAt: Date.now(),
    activity,
    categories: [makeCategory("Gear")],
  };
}

export function makeCategory(name = "New category"): Category {
  return { id: createId("cat"), name, items: [] };
}

export function makeGear(
  name: string,
  grams = 0,
  category = "Uncategorised",
  activities: Activity[] = ["other"],
  owned = true,
  details: Partial<Pick<Gear, "brand" | "specs" | "sourceName" | "sourceUrl" | "value">> = {},
): Gear {
  return {
    id: createId("gear"),
    name,
    grams,
    category,
    activities: activities.length > 0 ? [...new Set(activities)] : ["other"],
    owned,
    value: details.value ?? 0,
    ...details,
  };
}

/** A pack occurrence that points at a locker record. */
export function makeItemForGear(gear: Gear, qty = 1): GearItem {
  return {
    id: createId("item"),
    gearId: gear.id,
    name: gear.name,
    grams: gear.grams,
    qty,
    worn: false,
    consumable: false,
  };
}

export function clonePack(pack: Pack, name?: string): Pack {
  return {
    id: createId("pack"),
    name: name ?? `${pack.name} copy`,
    createdAt: Date.now(),
    activity: pack.activity,
    categories: pack.categories.map((category) => ({
      id: createId("cat"),
      name: category.name,
      items: category.items.map((item) => ({ ...item, id: createId("item") })),
    })),
  };
}
