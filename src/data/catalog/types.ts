import type { Activity, GearSpec } from "../../types";

export interface CatalogSource {
  name: string;
  url: string;
}

/**
 * A searchable, source-backed gear preset. Catalogue items are not locker
 * records: selecting one fills the add-gear form so the user can review it
 * before saving.
 */
export interface CatalogItem {
  id: string;
  /** Full display name, usually "Brand Model". */
  name: string;
  brand: string;
  model: string;
  category: string;
  activities: Activity[];
  grams: number;
  specs: GearSpec[];
  source: CatalogSource;
  /** Some sources list a representative variant rather than every size. */
  weightNote?: string;
}
