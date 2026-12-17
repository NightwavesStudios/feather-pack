import type { CatalogItem } from "../data/catalog/types";
import type {
  Gear,
  GearDraft,
  GearSpec,
  InventoryStatus,
  Requirement,
  RequirementDraft,
  Setup,
  SetupDraft,
  SourceOrigin,
} from "../types";
import { createId } from "./ids";

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(999, Math.max(1, Math.round(value)));
}

function cleanSpecs(raw: GearSpec[] | undefined, fallbackOrigin: SourceOrigin): GearSpec[] {
  return (raw ?? [])
    .map((spec) => ({
      label: spec.label.trim(),
      value: spec.value.trim(),
      origin: spec.origin === "source" ? "source" : spec.origin === "user" ? "user" : fallbackOrigin,
    }))
    .filter((spec) => spec.label && spec.value);
}

function cleanHttpUrl(value: string | undefined): string | undefined {
  const url = value?.trim();
  return url && /^https?:\/\//i.test(url) ? url : undefined;
}

export function makeGear(draft: GearDraft, id = createId("gear")): Gear {
  const brand = draft.brand?.trim();
  const model = draft.model?.trim();
  const notes = draft.notes?.trim();
  const sourceName = draft.sourceName?.trim();
  const sourceUrl = cleanHttpUrl(draft.sourceUrl);
  const imageUrl = cleanHttpUrl(draft.imageUrl);
  const specs = cleanSpecs(draft.specs, "user");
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
    ...(specs.length > 0 ? { specs } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    weightSource: draft.weightSource === "source" ? "source" : "user",
  };
}

export function makeSetup(draft: SetupDraft, id = createId("setup")): Setup {
  const description = draft.description?.trim();
  return {
    id,
    name: draft.name.trim() || "Untitled setup",
    activity: draft.activity.trim() || "Other adventure",
    ...(description ? { description } : {}),
    createdAt: Date.now(),
  };
}

/** A requirement belongs to a setup. Products are linked only by id. */
export function makeRequirement(
  setupId: string,
  draft: RequirementDraft,
  id = createId("req"),
): Requirement {
  const description = draft.description?.trim();
  const note = draft.note?.trim();
  const specs = cleanSpecs(draft.specs, "user");
  return {
    id,
    setupId,
    name: draft.name.trim() || "Untitled requirement",
    ...(description ? { description } : {}),
    category: draft.category.trim() || "General",
    optional: Boolean(draft.optional),
    ...(draft.perishable ? { perishable: true } : {}),
    qty: clampQuantity(draft.qty),
    ...(note ? { note } : {}),
    ...(specs.length > 0 ? { specs } : {}),
    productIds: Array.from(new Set(draft.productIds.map((value) => value.trim()).filter(Boolean))),
  };
}

/** Autofills a product draft from a catalogue item and marks specs as source-listed. */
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
    weightSource: item.grams > 0 ? "source" : "user",
    specs: item.specs.map((spec) => ({ label: spec.label, value: spec.value, origin: "source" as const })),
  };
}
