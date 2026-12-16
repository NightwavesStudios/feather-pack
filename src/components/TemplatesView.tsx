import { useMemo, useState } from "react";
import { SYSTEM_SEEDS } from "../data/systems";
import { TEMPLATES, templateCounts, type SystemTemplate } from "../data/templates";
import type { Library } from "../types";
import { templateUsageFor } from "../lib/systems";
import { TemplatePreview } from "./TemplatePreview";
import { ChevronRightIcon } from "./icons";

interface TemplatesViewProps {
  library: Library;
  onApplyTemplate: (template: SystemTemplate) => void;
  onUpdateTemplate: (template: SystemTemplate) => void;
}

export function TemplatesView({ library, onApplyTemplate, onUpdateTemplate }: TemplatesViewProps) {
  const [preview, setPreview] = useState<SystemTemplate | null>(null);

  const groups = useMemo(
    () =>
      SYSTEM_SEEDS.map((seed) => ({
        seed,
        templates: TEMPLATES.filter((template) => template.systemId === seed.id),
      })).filter((group) => group.templates.length > 0),
    [],
  );

  const previewUsage = preview ? templateUsageFor(library, preview) : null;

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>Templates</h1>
          <p className="page-lede">
            Templates define the components of a starting configuration. Each template belongs to one
            system. Nothing is added to My Gear; applying a template creates an editable
            configuration only. A used template shows Update when it has new slots to add.
          </p>
        </div>
      </header>

      {groups.map(({ seed, templates }) => (
        <section className="template-system" key={seed.id}>
          <h2>{seed.name}</h2>
          <div className="template-grid">
            {templates.map((template) => {
              const counts = templateCounts(template);
              const usage = templateUsageFor(library, template);
              const linked = usage?.configuration ?? null;
              const missingCount = usage?.missingComponents.length ?? 0;
              return (
                <article
                  key={template.id}
                  className={`template-card${usage ? " is-used" : ""}`}
                >
                  <button
                    type="button"
                    className="template-card-main"
                    onClick={() => setPreview(template)}
                  >
                    <span className="template-card-title">
                      <h3>{template.name}</h3>
                      {usage && <span className="template-used">Used</span>}
                    </span>
                    <span className="template-desc">{template.description}</span>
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
                  {usage && linked && (
                    <div className="template-use-row">
                      <span className="template-use-note">
                        In{" "}
                        <a href={`#/systems/${linked.systemId}/configs/${linked.id}`}>
                          {linked.name}
                        </a>
                      </span>
                      {missingCount > 0 ? (
                        <button
                          type="button"
                          className="btn small template-update-btn"
                          onClick={() => onUpdateTemplate(template)}
                        >
                          Update <span aria-hidden="true">+{missingCount}</span>
                        </button>
                      ) : (
                        <a
                          className="text-link"
                          href={`#/systems/${linked.systemId}/configs/${linked.id}`}
                        >
                          Open configuration
                        </a>
                      )}
                    </div>
                  )}
                </article>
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
          linkedConfiguration={previewUsage?.configuration ?? null}
          missingCount={previewUsage?.missingComponents.length ?? 0}
          onApply={() => {
            const chosen = preview;
            setPreview(null);
            onApplyTemplate(chosen);
          }}
          onUpdate={() => {
            const chosen = preview;
            setPreview(null);
            onUpdateTemplate(chosen);
          }}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
