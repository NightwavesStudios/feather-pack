import type { Gear, GearDraft, Unit } from "../types";
import { GearForm } from "./GearForm";
import { Sheet } from "./Sheet";

interface GearDialogProps {
  gear?: Gear;
  existingGear?: Gear[];
  categories: string[];
  unit: Unit;
  onSave: (draft: GearDraft) => void;
  onClose: () => void;
}

export function GearDialog({ gear, existingGear, categories, unit, onSave, onClose }: GearDialogProps) {
  return (
    <Sheet
      title={gear ? "Edit product" : "Add product"}
      subtitle={
        gear ? "Changes apply everywhere this product is used." : undefined
      }
      onClose={onClose}
    >
      <GearForm
        initial={gear}
        existingGear={existingGear}
        editingId={gear?.id}
        categories={categories}
        unit={unit}
        submitLabel={gear ? "Save changes" : "Add product"}
        showCatalogSearch
        onSave={onSave}
        onCancel={onClose}
      />
    </Sheet>
  );
}
