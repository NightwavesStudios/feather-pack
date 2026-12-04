export type Unit = "metric" | "imperial" | "pounds";

export type Activity =
  | "hiking"
  | "climbing"
  | "backpacking"
  | "caving"
  | "mountaineering"
  | "camping"
  | "other";

export interface GearSpec {
  label: string;
  value: string;
}

/**
 * A single piece of gear in the locker. Packs point at these records, so
 * ownership and weight are tracked once across every adventure.
 */
export interface Gear {
  id: string;
  name: string;
  /** Weight per item, stored in grams. */
  grams: number;
  category: string;
  activities: Activity[];
  owned: boolean;
  /** Replacement value per item, stored in USD. */
  value: number;
  /** Catalogue metadata, when this item was autofilled from a source. */
  brand?: string;
  specs?: GearSpec[];
  sourceName?: string;
  sourceUrl?: string;
}

export interface GearDraft {
  name: string;
  grams: number;
  category: string;
  activities: Activity[];
  owned: boolean;
  value: number;
  brand?: string;
  specs?: GearSpec[];
  sourceName?: string;
  sourceUrl?: string;
}

export interface GearItem {
  id: string;
  /** The locker record this packed item points at. */
  gearId: string;
  name: string;
  /** Weight per unit, stored in grams. */
  grams: number;
  qty: number;
  worn: boolean;
  consumable: boolean;
}

export interface Category {
  id: string;
  name: string;
  items: GearItem[];
}

export interface Pack {
  id: string;
  name: string;
  createdAt: number;
  activity: Activity;
  categories: Category[];
}

export interface Library {
  version: 2;
  unit: Unit;
  activePackId: string | null;
  packs: Pack[];
  gear: Gear[];
}

/** A pack plus the locker records needed to understand its have/need state. */
export interface GearBundle {
  packs: Pack[];
  gear: Gear[];
}

export interface Totals {
  base: number;
  worn: number;
  consumable: number;
  total: number;
  count: number;
}

export type DragState =
  | { kind: "item"; categoryId: string; itemId: string }
  | { kind: "category"; categoryId: string };

export interface ItemDrop {
  categoryId: string;
  beforeId: string | null;
}

export interface CategoryDrop {
  categoryId: string;
  after: boolean;
}
