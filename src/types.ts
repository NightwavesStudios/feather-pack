export type Unit = "metric" | "imperial" | "pounds";

/** Used only by the gear catalogue data and its search index. */
export type Activity =
  | "hiking"
  | "climbing"
  | "backpacking"
  | "caving"
  | "mountaineering"
  | "camping"
  | "other";

export type ThemePreference = "system" | "light" | "dark";

/** States shown for products and components. Optional belongs to components. */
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

/** One shared product record in My Gear. Components point at it by id. */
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

/**
 * A top-level job made of several parts that work together, such as Sleep,
 * Clothing, or Climbing. A single product or gear type is not a system.
 */
export interface GearSystem {
  id: string;
  name: string;
  createdAt: number;
}

export interface Configuration {
  id: string;
  systemId: string;
  name: string;
  createdAt: number;
  /** Set when the configuration came from a template; used to show Used and Update. */
  templateId?: string;
}

/**
 * A system component: a generic functional role such as "Pillow" or "Shelter".
 * It belongs to one configuration and may point at zero or more products.
 */
export interface Requirement {
  id: string;
  configurationId: string;
  /** The functional role. Never replaced by a product name. */
  name: string;
  description?: string;
  category: string;
  /** Optional components never lower readiness. */
  optional: boolean;
  qty: number;
  note?: string;
  /** Suggested criteria or guidance for this role, not product specs. */
  specs?: GearSpec[];
  /** Products in My Gear that fulfill this component. Shared references. */
  productIds: string[];
}

export interface RequirementDraft {
  name: string;
  description?: string;
  category: string;
  optional: boolean;
  qty: number;
  note?: string;
  specs?: GearSpec[];
  productIds: string[];
}

/** Current library shape. Stored under the same browser key as version 3. */
export interface Library {
  version: 4;
  unit: Unit;
  theme: ThemePreference;
  gear: Gear[];
  systems: GearSystem[];
  configurations: Configuration[];
  requirements: Requirement[];
}
