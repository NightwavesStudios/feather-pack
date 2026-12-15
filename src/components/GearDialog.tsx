import type { Gear, GearDraft, Unit } from "../types";
import { GearForm, type GearFormInitial } from "./GearForm";
import { Sheet } from "./Sheet";

interface GearDialogProps {
  gear?: Gear;
  initial?: GearFormInitial;
  categories: string[];
  unit: Unit;
  onSave: (draft: GearDraft) => void;
  onClose: () => void;
}

export function GearDialog({ gear, initial, categories, unit, onSave, onClose }: GearDialogProps) {
  return (
    <Sheet
      title={gear ? "Edit gear" : "Add gear"}
      subtitle={gear ? "Changes apply everywhere this item is used." : undefined}
      onClose={onClose}
    >
      <GearForm
        initial={gear ?? initial}
        categories={categories}
        unit={unit}
        submitLabel={gear ? "Save changes" : "Add gear"}
        showCatalogSearch
        onSave={onSave}
        onCancel={onClose}
      />
    </Sheet>
  );
}
