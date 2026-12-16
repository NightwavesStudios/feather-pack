import type { Configuration } from "../types";
import type { SystemTemplate, TemplateComponent } from "../data/templates";
import { compareCategories, templateCounts } from "../lib/systems";
import { Sheet } from "./Sheet";

interface TemplatePreviewProps {
  template: SystemTemplate;
  systemName: string;
  linkedConfiguration?: Configuration | null;
  missingCount?: number;
  onApply: () => void;
  onUpdate?: () => void;
  onClose: () => void;
}

export function TemplatePreview({
  template,
  systemName,
  linkedConfiguration,
  missingCount = 0,
  onApply,
  onUpdate,
  onClose,
}: TemplatePreviewProps) {
  const counts = templateCounts(template);

  const groups = new Map<string, TemplateComponent[]>();
  for (const component of template.components) {
    const list = groups.get(component.category) ?? [];
    list.push(component);
    groups.set(component.category, list);
  }
  const orderedGroups = [...groups.entries()].sort(([first], [second]) =>
    compareCategories(first, second, systemName),
  );

  const used = Boolean(linkedConfiguration);
  const openHref = linkedConfiguration
    ? `#/systems/${linkedConfiguration.systemId}/configs/${linkedConfiguration.id}`
    : undefined;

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
          <b>{counts.total}</b> {counts.total === 1 ? "component" : "components"}
        </span>
        <span className="summary-sep" aria-hidden="true">
          ·
        </span>
        <span>
          <b>{counts.required}</b> required
        </span>
        {counts.optional > 0 && (
          <>
            <span className="summary-sep" aria-hidden="true">
              ·
            </span>
            <span>
              <b>{counts.optional}</b> optional
            </span>
          </>
        )}
        {used && <span className="template-used">Used</span>}
      </div>

      {used && linkedConfiguration ? (
        <p className="notice">
          Used in <b>{linkedConfiguration.name}</b>.{" "}
          {missingCount > 0
            ? `This template has ${missingCount} new ${
                missingCount === 1 ? "slot" : "slots"
              } not in your configuration. Update adds only those slots; it keeps your existing components and product links.`
            : "Your configuration already has every template slot. Open it to review or edit your gear."}
        </p>
      ) : (
        <p className="notice">
          This template adds components only. Nothing is added to My Gear. Assign products from My
          Gear, the catalogue, or create new ones inside the configuration.
        </p>
      )}

      <div className="suggest-groups">
        {orderedGroups.map(([category, components]) => (
          <section className="suggest-group" key={category}>
            <h3>{category}</h3>
            <ul className="suggest-list">
              {components.map((component, index) => (
                <li className="suggest-row" key={`${component.name}-${index}`}>
                  <div className="suggest-main">
                    <span className="suggest-name">{component.name}</span>
                    <span className="suggest-badges">
                      <span className={`origin-tag${component.optional ? "" : " in"}`}>
                        {component.optional ? "Optional" : "Required"}
                      </span>
                      {component.qty > 1 && (
                        <span className="origin-tag">Qty {component.qty}</span>
                      )}
                    </span>
                  </div>
                  {component.description && (
                    <p className="suggest-note">{component.description}</p>
                  )}
                  {component.specs && component.specs.length > 0 && (
                    <div className="criteria-chips">
                      {component.specs.map((spec, specIndex) => (
                        <span className="criteria-chip" key={`${spec.label}-${specIndex}`}>
                          <b>{spec.label}</b> {spec.value}
                        </span>
                      ))}
                    </div>
                  )}
                  {component.note && <p className="suggest-note">{component.note}</p>}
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
        {used && openHref ? (
          <>
            <a className="btn" href={openHref} onClick={onClose}>
              Open configuration
            </a>
            {missingCount > 0 && onUpdate && (
              <button type="button" className="btn primary" onClick={onUpdate}>
                Update configuration · +{missingCount}
              </button>
            )}
          </>
        ) : (
          <button type="button" className="btn primary" onClick={onApply}>
            Add configuration
          </button>
        )}
      </div>
    </Sheet>
  );
}
