import type { SystemTemplate, TemplateItem } from "../data/templates";
import type { Gear, GearStatus, Unit } from "../types";
import { findMatchingGear, templateRequiredWeight, templateRequirementStatus } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { Sheet } from "./Sheet";
import { StatusBadge } from "./StatusBadge";

interface TemplatePreviewProps {
  template: SystemTemplate;
  systemName: string;
  gear: Gear[];
  unit: Unit;
  onApply: () => void;
  onClose: () => void;
}

interface PreviewEntry {
  item: TemplateItem;
  existing?: Gear;
  status: GearStatus;
}

export function TemplatePreview({
  template,
  systemName,
  gear,
  unit,
  onApply,
  onClose,
}: TemplatePreviewProps) {
  const entries: PreviewEntry[] = template.items.map((item) => {
    const existing = findMatchingGear(gear, item);
    return { item, existing, status: templateRequirementStatus(existing, item) };
  });

  const linked = entries.filter((entry) => entry.existing).length;
  const suggested = entries.length - linked;
  const requiredWeight = templateRequiredWeight(template);

  const groups = new Map<string, PreviewEntry[]>();
  for (const entry of entries) {
    const list = groups.get(entry.item.category) ?? [];
    list.push(entry);
    groups.set(entry.item.category, list);
  }

  return (
    <Sheet
      title={template.name}
      eyebrow={systemName}
      subtitle={template.description}
      wide
      onClose={onClose}
    >
      <div className="suggest-summary">
        <span>
          <b>{linked}</b> already in My Gear
        </span>
        <span className="summary-sep" aria-hidden="true">
          ·
        </span>
        <span>
          <b>{suggested}</b> suggested {suggested === 1 ? "item" : "items"}
        </span>
        {requiredWeight > 0 && (
          <>
            <span className="summary-sep" aria-hidden="true">
              ·
            </span>
            <span>
              Estimated required weight <b>{formatWeight(requiredWeight, unit)}</b>
            </span>
          </>
        )}
      </div>

      <p className="notice">
        Nothing new is marked as owned. Suggested items are added to My Gear as Need, or Want when
        optional. You can edit or remove anything after adding.
      </p>

      <div className="suggest-groups">
        {[...groups.entries()].map(([category, items]) => (
          <section className="suggest-group" key={category}>
            <h3>{category}</h3>
            <ul className="suggest-list">
              {items.map(({ item, existing, status }) => (
                <li className="suggest-row" key={item.name}>
                  <div className="suggest-main">
                    <span className="suggest-name">{item.name}</span>
                    <span className="suggest-weight">
                      {item.grams > 0 ? formatWeight(item.grams * item.qty, unit) : "No weight"}
                      {item.qty > 1 ? ` · qty ${item.qty}` : ""}
                    </span>
                  </div>
                  <div className="suggest-badges">
                    <span className={`origin-tag${existing ? " in" : ""}`}>
                      {existing ? "In your gear" : "Suggested"}
                    </span>
                    <StatusBadge status={status} />
                  </div>
                  {item.note && <p className="suggest-note">{item.note}</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="sheet-actions">
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn primary" onClick={onApply}>
          Add configuration
        </button>
      </div>
    </Sheet>
  );
}
