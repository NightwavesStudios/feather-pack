import { useMemo, useState } from "react";
import { SYSTEM_SEEDS } from "../data/systems";
import { TEMPLATES, templateCounts, type SystemTemplate } from "../data/templates";
import { TemplatePreview } from "./TemplatePreview";
import { ChevronRightIcon } from "./icons";

interface TemplatesViewProps {
  onApplyTemplate: (template: SystemTemplate) => void;
}

export function TemplatesView({ onApplyTemplate }: TemplatesViewProps) {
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
            Templates define the components of a starting configuration. Each template belongs to one
            system. Nothing is added to My Gear; applying a template creates an editable
            configuration only.
          </p>
        </div>
      </header>

      {groups.map(({ seed, templates }) => (
        <section className="template-system" key={seed.id}>
          <h2>{seed.name}</h2>
          <div className="template-grid">
            {templates.map((template) => {
              const counts = templateCounts(template);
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
                      {counts.total} {counts.total === 1 ? "component" : "components"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{counts.required} required</span>
                    {counts.optional > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{counts.optional} optional</span>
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
