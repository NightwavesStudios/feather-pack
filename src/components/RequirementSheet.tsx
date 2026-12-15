import { useState } from "react";
import type { Gear, GearStatus, Requirement, Unit } from "../types";
import { GEAR_STATUSES, gearSubtitle, type RequirementPatch } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { QuantityStepper } from "./QuantityStepper";
import { Sheet } from "./Sheet";

interface RequirementSheetProps {
  gear: Gear;
  requirement: Requirement;
  unit: Unit;
  onSave: (patch: RequirementPatch) => void;
  onRemove: () => void;
  onClose: () => void;
}

export function RequirementSheet({
  gear,
  requirement,
  unit,
  onSave,
  onRemove,
  onClose,
}: RequirementSheetProps) {
  const [status, setStatus] = useState<GearStatus>(requirement.status);
  const [qty, setQty] = useState(requirement.qty);
  const [note, setNote] = useState(requirement.note ?? "");

  return (
    <Sheet
      title={gear.name}
      subtitle={`${gearSubtitle(gear)} · ${formatWeight(gear.grams, unit)} each`}
      onClose={onClose}
    >
      <div className="form-stack">
        <fieldset className="field-group">
          <legend className="field-label">Status in this configuration</legend>
          <div className="status-options">
            {GEAR_STATUSES.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`status-option status-${entry.id}`}
                aria-pressed={status === entry.id}
                onClick={() => setStatus(entry.id)}
              >
                <span className="status-option-title">
                  <span className="status-dot" aria-hidden="true" />
                  {entry.label}
                </span>
                <span className="status-option-desc">{entry.description}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="form-row">
          <div className="field">
            <span className="field-label">Quantity needed</span>
            <QuantityStepper value={qty} onChange={setQty} label="Required quantity" />
          </div>
          <div className="field">
            <span className="field-label">Line weight</span>
            <span className="line-weight">
              {gear.grams > 0 ? formatWeight(gear.grams * qty, unit) : "No weight set"}
            </span>
            <span className="form-hint">
              {gear.grams > 0
                ? `${qty} × ${formatWeight(gear.grams, unit)}`
                : "Add a weight in My Gear to see it here."}
            </span>
          </div>
        </div>

        <label className="field">
          <span className="field-label">Note for this configuration</span>
          <textarea
            className="textarea"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="e.g. Need a second one for winter trips."
            rows={3}
          />
        </label>

        {status === "owned" && gear.quantity < qty && (
          <p className="notice">
            You own {gear.quantity} of this item. {qty - gear.quantity} more{" "}
            {qty - gear.quantity === 1 ? "counts" : "count"} as still needed.
          </p>
        )}
        {status === "replace" && (
          <p className="notice">
            Replace items count as still needed until you mark the gear Owned.
          </p>
        )}

        <div className="sheet-actions">
          <button type="button" className="btn ghost-danger spacer" onClick={onRemove}>
            Remove
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={() => onSave({ status, qty, note: note.trim() })}
          >
            Save
          </button>
        </div>
      </div>
    </Sheet>
  );
}
