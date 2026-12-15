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

/** The five states a gear requirement can have inside a configuration. */
export type GearStatus = "owned" | "need" | "want" | "optional" | "replace";

/** The four states a gear record can have in My Gear. Optional is per configuration. */
export type InventoryStatus = Exclude<GearStatus, "optional">;

export interface GearSpec {
  label: string;
  value: string;
}

/** One shared record in My Gear. Configurations point at it by id. */
export interface Gear {
  id: string;
  name: string;
  brand?: string;
  model?: string;
  category: string;
  /** Weight per unit, stored in grams. */
  grams: number;
  /** Units owned, or planned when the item is not owned yet. */
  quantity: number;
  status: InventoryStatus;
  notes?: string;
  sourceName?: string;
  sourceUrl?: string;
  specs?: GearSpec[];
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
}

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
}

/** A link from a configuration to a shared gear record. */
export interface Requirement {
  id: string;
  configurationId: string;
  gearId: string;
  status: GearStatus;
  qty: number;
  note?: string;
}

export interface Library {
  version: 3;
  unit: Unit;
  theme: ThemePreference;
  gear: Gear[];
  systems: GearSystem[];
  configurations: Configuration[];
  requirements: Requirement[];
}
