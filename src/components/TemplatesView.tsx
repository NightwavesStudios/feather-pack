import { useMemo, useState } from "react";
import { SYSTEM_SEEDS } from "../data/systems";
import { TEMPLATES, type SystemTemplate } from "../data/templates";
import type { Library, Unit } from "../types";
import { templateRequiredWeight } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { TemplatePreview } from "./TemplatePreview";
import { ChevronRightIcon } from "./icons";

interface TemplatesViewProps {
  library: Library;
  unit: Unit;
  onApplyTemplate: (template: SystemTemplate) => void;
}

export function TemplatesView({ library, unit, onApplyTemplate }: TemplatesViewProps) {
  const [preview, setPreview] = useState<SystemTemplate | null>(null);

  const groups = useMemo(
    () =>
      SYSTEM_SEEDS.map((seed) => ({
        seed,
        templates: TEMPLATES.filter((template) => template.systemId === seed.id),
      })).filter((group) => group.templates.length > 0),
    [],
  );

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>Templates</h1>
          <p className="page-lede">
            Start from a proven kit. Every template becomes an editable configuration, and nothing
            new is marked as owned.
          </p>
        </div>
      </header>

      {groups.map(({ seed, templates }) => (
        <section className="template-system" key={seed.id}>
          <h2>{seed.name}</h2>
          <div className="template-grid">
            {templates.map((template) => {
              const requiredWeight = templateRequiredWeight(template);
              return (
                <button
                  key={template.id}
                  type="button"
                  className="template-card"
                  onClick={() => setPreview(template)}
                >
                  <h3>{template.name}</h3>
                  <p className="template-desc">{template.description}</p>
                  <span className="template-foot">
                    <span>
                      {template.items.length} {template.items.length === 1 ? "component" : "components"}
                    </span>
                    {requiredWeight > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{formatWeight(requiredWeight, unit)} required</span>
                      </>
                    )}
                    <span className="view">
                      Preview
                      <ChevronRightIcon size={12} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {preview && (
        <TemplatePreview
          key={preview.id}
          template={preview}
          systemName={SYSTEM_SEEDS.find((seed) => seed.id === preview.systemId)?.name ?? "System"}
          gear={library.gear}
          unit={unit}
          onApply={() => {
            const chosen = preview;
            setPreview(null);
            onApplyTemplate(chosen);
          }}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
