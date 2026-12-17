export type Unit = "metric" | "imperial" | "pounds";

/** Used only by the gear catalogue data and its search index. */
export type Activity =
  | "hiking"
  | "climbing"
  | "backpacking"
  | "caving"
  | "mountaineering"
  | "camping"
  | "bikepacking"
  | "paddling"
  | "ski-touring"
  | "other";

export type ThemePreference = "system" | "light" | "dark";

/** States shown for products and requirements. Optional belongs to requirements. */
export type GearStatus = "owned" | "need" | "want" | "optional" | "replace";

/** The four states a product record can have in My Gear. */
export type InventoryStatus = Exclude<GearStatus, "optional">;

/** Where a weight or specification comes from. */
export type SourceOrigin = "source" | "user";

export interface GearSpec {
  label: string;
  value: string;
  /** "source" = listed by the linked product source. "user" = typed by hand. */
  origin?: SourceOrigin;
}

/** One shared product record in My Gear. Requirements point at it by id. */
export interface Gear {
  id: string;
  name: string;
  brand?: string;
  model?: string;
  category: string;
  /** Weight per unit, stored in grams. */
  grams: number;
  /** Units owned, or planned when the product is not owned yet. */
  quantity: number;
  status: InventoryStatus;
  notes?: string;
  sourceName?: string;
  sourceUrl?: string;
  specs?: GearSpec[];
  /** Optional product photo link. */
  imageUrl?: string;
  /** Where the weight value came from. */
  weightSource: SourceOrigin;
}

export interface GearDraft {
  name: string;
  brand?: string;
  model?: string;
  category: string;
  grams: number;
  quantity: number;
  status: InventoryStatus;
  notes?: string;
  sourceName?: string;
  sourceUrl?: string;
  specs?: GearSpec[];
  imageUrl?: string;
  weightSource?: SourceOrigin;
}

/** A container carries and organizes a setup. It is not a requirement. */
export interface SetupContainer {
  /** Display name, such as "Osprey Exos 48" or "Gear bin". */
  name: string;
  /** Optional My Gear product id when the container is a real product. */
  gearId?: string;
}

/**
 * A personal equipment setup for an activity, such as Summer backpacking.
 * One setup holds one equipment list. Users can make more than one setup for
 * the same activity when they need different versions.
 */
export interface Setup {
  id: string;
  name: string;
  activity: string;
  description?: string;
  /** Optional container for organizing and carrying the equipment. */
  container?: SetupContainer;
  createdAt: number;
}

export interface SetupDraft {
  name: string;
  activity: string;
  description?: string;
}

/**
 * An equipment requirement inside a setup: a functional role such as
 * "Pillow" or "Shelter". It may point at zero or more products in My Gear.
 */
export interface Requirement {
  id: string;
  setupId: string;
  /** The functional role. Never replaced by a product name. */
  name: string;
  description?: string;
  category: string;
  /** Optional requirements never lower completion. */
  optional: boolean;
  /** True when the item runs out or expires and needs restocking or replacement. */
  perishable?: boolean;
  qty: number;
  note?: string;
  /** Suggested criteria or guidance for this role, not product specs. */
  specs?: GearSpec[];
  /** Products in My Gear that fulfil this requirement. Shared references. */
  productIds: string[];
}

export interface RequirementDraft {
  name: string;
  description?: string;
  category: string;
  optional: boolean;
  perishable?: boolean;
  qty: number;
  note?: string;
  specs?: GearSpec[];
  productIds: string[];
}

/** Current library shape. Stored under the same browser key as earlier versions. */
export interface Library {
  version: 5;
  unit: Unit;
  theme: ThemePreference;
  gear: Gear[];
  setups: Setup[];
  requirements: Requirement[];
}
