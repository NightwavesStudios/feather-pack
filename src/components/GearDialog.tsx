import type { Gear, GearDraft, Unit } from "../types";
import { GearForm } from "./GearForm";
import { Sheet } from "./Sheet";

interface GearDialogProps {
  gear?: Gear;
  categories: string[];
  unit: Unit;
  onSave: (draft: GearDraft) => void;
  onClose: () => void;
}

export function GearDialog({ gear, categories, unit, onSave, onClose }: GearDialogProps) {
  return (
    <Sheet
      title={gear ? "Edit gear" : "Add gear"}
      subtitle={gear ? "Changes apply everywhere this item is used." : undefined}
      onClose={onClose}
    >
      <GearForm
        initial={gear}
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
