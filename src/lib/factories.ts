import type { CatalogItem } from "../data/catalog/types";
import type {
  Configuration,
  Gear,
  GearDraft,
  GearStatus,
  GearSystem,
  InventoryStatus,
  Requirement,
} from "../types";
import { createId } from "./ids";

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(999, Math.max(1, Math.round(value)));
}

export function makeGear(draft: GearDraft, id = createId("gear")): Gear {
  const brand = draft.brand?.trim();
  const model = draft.model?.trim();
  const notes = draft.notes?.trim();
  const sourceName = draft.sourceName?.trim();
  const sourceUrl = draft.sourceUrl?.trim();
  return {
    id,
    name: draft.name.trim(),
    ...(brand ? { brand } : {}),
    ...(model ? { model } : {}),
    category: draft.category.trim() || "Uncategorised",
    grams: Number.isFinite(draft.grams) ? Math.max(0, Math.round(draft.grams)) : 0,
    quantity: clampQuantity(draft.quantity),
    status: draft.status,
    ...(notes ? { notes } : {}),
    ...(sourceName ? { sourceName } : {}),
    ...(sourceUrl ? { sourceUrl } : {}),
    ...(draft.specs && draft.specs.length > 0 ? { specs: draft.specs } : {}),
  };
}

export function makeSystem(name: string, id = createId("sys")): GearSystem {
  return { id, name: name.trim() || "Untitled system", createdAt: Date.now() };
}

export function makeConfiguration(
  systemId: string,
  name: string,
  id = createId("cfg"),
): Configuration {
  return { id, systemId, name: name.trim() || "Untitled configuration", createdAt: Date.now() };
}

export function makeRequirement(
  configurationId: string,
  gearId: string,
  status: GearStatus,
  qty = 1,
  note?: string,
  id = createId("req"),
): Requirement {
  return {
    id,
    configurationId,
    gearId,
    status,
    qty: clampQuantity(qty),
    ...(note?.trim() ? { note: note.trim() } : {}),
  };
}

export function draftFromCatalog(
  item: CatalogItem,
  status: InventoryStatus = "owned",
  category?: string,
): GearDraft {
  return {
    name: item.name,
    brand: item.brand,
    model: item.model,
    category: category?.trim() || item.category,
    grams: item.grams,
    quantity: 1,
    status,
    sourceName: item.source.name,
    sourceUrl: item.source.url,
    specs: item.specs.map((spec) => ({ ...spec })),
  };
}
