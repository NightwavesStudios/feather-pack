import { useMemo, useState } from "react";
import { STANDARD_CATEGORIES } from "../data/systems";
import type {
  Configuration,
  Gear,
  GearDraft,
  GearSystem,
  Library,
  Requirement,
  RequirementDraft,
  Unit,
} from "../types";
import {
  compareCategories,
  readinessFor,
  requirementSummary,
  statusLabel,
} from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { NameDialog } from "./NameDialog";
import { RequirementSheet } from "./RequirementSheet";
import { StatusBadge } from "./StatusBadge";
import { CheckIcon, CopyIcon, PencilIcon, PlusIcon, TrashIcon } from "./icons";

interface ConfigurationViewProps {
  system: GearSystem;
  configuration: Configuration;
  library: Library;
  unit: Unit;
  onRenameConfig: (name: string) => void;
  onDuplicateConfig: () => void;
  onRequestDeleteConfig: () => void;
  onCreateRequirement: (draft: RequirementDraft) => void;
  onUpdateRequirement: (id: string, draft: RequirementDraft) => void;
  onRemoveRequirement: (id: string) => void;
  onCreateProduct: (draft: GearDraft) => Gear;
}

interface EditorState {
  id: string | null;
  picker?: boolean;
}

export function ConfigurationView({
  system,
  configuration,
  library,
  unit,
  onRenameConfig,
  onDuplicateConfig,
  onRequestDeleteConfig,
  onCreateRequirement,
  onUpdateRequirement,
  onRemoveRequirement,
  onCreateProduct,
}: ConfigurationViewProps) {
  const [renaming, setRenaming] = useState(false);
  const [editor, setEditor] = useState<EditorState | null>(null);

  const gearById = useMemo(() => new Map(library.gear.map((entry) => [entry.id, entry])), [library.gear]);
  const requirements = useMemo(
    () =>
      library.requirements.filter(
        (requirement) => requirement.configurationId === configuration.id,
      ),
    [configuration.id, library.requirements],
  );
  const readiness = useMemo(
    () => readinessFor(configuration.id, library.requirements, gearById),
    [configuration.id, gearById, library.requirements],
  );
  const summaries = useMemo(
    () =>
      new Map(
        requirements.map((requirement) => [
          requirement.id,
          requirementSummary(requirement, gearById),
        ]),
      ),
    [gearById, requirements],
  );

  const groups = useMemo(() => {
    const grouped = new Map<string, Requirement[]>();
    for (const requirement of requirements) {
      const list = grouped.get(requirement.category) ?? [];
      list.push(requirement);
      grouped.set(requirement.category, list);
    }
    return [...grouped.entries()].sort(([first], [second]) => compareCategories(first, second, system.name));
  }, [requirements, system.name]);

  const formCategories = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const category of [
      ...STANDARD_CATEGORIES,
      ...library.gear.map((entry) => entry.category),
      ...library.requirements.map((entry) => entry.category),
    ]) {
      const clean = category.trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        result.push(clean);
      }
    }
    return result;
  }, [library.gear, library.requirements]);

  const editingRequirement =
    editor?.id !== null && editor?.id !== undefined
      ? library.requirements.find((requirement) => requirement.id === editor.id) ?? null
      : null;

  return (
    <div>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/systems">Systems</a>
        <span className="sep" aria-hidden="true">
          /
        </span>
        <a href={`#/systems/${system.id}`}>{system.name}</a>
        <span className="sep" aria-hidden="true">
          /
        </span>
        <span>{configuration.name}</span>
      </nav>

      <header className="page-head">
        <div className="page-title-block">
          <h1>{configuration.name}</h1>
        </div>
        <div className="head-actions">
          <button type="button" className="btn primary" onClick={() => setEditor({ id: null })}>
            <PlusIcon size={15} />
            Add component
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setRenaming(true)}
            aria-label="Rename configuration"
            title="Rename configuration"
          >
            <PencilIcon size={14} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onDuplicateConfig}
            aria-label="Duplicate configuration"
            title="Duplicate configuration"
          >
            <CopyIcon size={14} />
          </button>
          <button
            type="button"
            className="icon-btn danger"
            onClick={onRequestDeleteConfig}
            aria-label="Delete configuration"
            title="Delete configuration"
          >
            <TrashIcon size={14} />
          </button>
        </div>
      </header>

      {requirements.length > 0 && (
        <section className="readiness" aria-label="Readiness">
          {readiness.hasRequired ? (
            <>
              <div className="readiness-top">
                <p className="readiness-count">
                  <strong>{readiness.ownedUnits}</strong> of {readiness.requiredUnits} required owned
                </p>
                {readiness.ready && (
                  <span className="ready-label">
                    <CheckIcon size={13} />
                    Ready
                  </span>
                )}
              </div>
              <div
                className="progress"
                role="progressbar"
                aria-label="Required components owned"
                aria-valuemin={0}
                aria-valuemax={readiness.requiredUnits}
                aria-valuenow={readiness.ownedUnits}
              >
                <span style={{ width: `${Math.round(readiness.ratio * 100)}%` }} />
              </div>
              <ul className="readiness-facts">
                {readiness.toGetUnits > 0 && (
                  <li>
                    <b>{readiness.toGetUnits}</b> to get
                  </li>
                )}
                {readiness.replaceUnits > 0 && (
                  <li>
                    <b>{readiness.replaceUnits}</b> to replace
                  </li>
                )}
                {readiness.unassignedUnits > 0 && (
                  <li>
                    <b>{readiness.unassignedUnits}</b> unassigned
                  </li>
                )}
                {readiness.optionalUnits > 0 && (
                  <li>
                    <b>{readiness.optionalUnits}</b> optional
                  </li>
                )}
                {readiness.hasWeight && (
                  <li>
                    Estimated weight <b>{formatWeight(readiness.estimatedWeight, unit)}</b>
                  </li>
                )}
                {readiness.hasWeight && readiness.missingWeight > 0 && (
                  <li>
                    Weight to get <b>{formatWeight(readiness.missingWeight, unit)}</b>
                  </li>
                )}
              </ul>
            </>
          ) : (
            <>
              <div className="readiness-top">
                <p className="readiness-count">No required components yet</p>
              </div>
              {readiness.optionalUnits > 0 && (
                <ul className="readiness-facts">
                  <li>
                    <b>{readiness.optionalUnits}</b> optional
                  </li>
                </ul>
              )}
              <p className="form-hint">
                Mark components Required or Optional. Optional components never lower completion.
              </p>
            </>
          )}
        </section>
      )}

      {groups.length === 0 ? (
        <div className="empty-panel">
          <h2>No components yet</h2>
          <p>
            Add what this configuration needs, like Sleeping bag or Pillow. Leave components
            unassigned, or assign products from My Gear or the catalogue.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn primary" onClick={() => setEditor({ id: null })}>
              <PlusIcon size={15} />
              Add component
            </button>
            <a className="btn" href="#/templates">
              Browse templates
            </a>
          </div>
        </div>
      ) : (
        <div className="req-groups">
          {groups.map(([category, entries]) => (
            <section className="req-group" key={category}>
              <div className="req-group-head">
                <h2>{category}</h2>
                <span>
                  {entries.length} {entries.length === 1 ? "component" : "components"}
                </span>
              </div>
              <ul className="req-list">
                {entries.map((requirement) => {
                  const summary = summaries.get(requirement.id);
                  if (!summary) return null;
                  const status = summary.status;
                  const assigned = summary.products;
                  const partial =
                    !requirement.optional && summary.missingUnits > 0 && summary.ownedUnits > 0;
                  return (
                    <li key={requirement.id} className="req-row">
                      <button
                        type="button"
                        className="req-open"
                        onClick={() =>
                          setEditor({ id: requirement.id, picker: assigned.length === 0 })
                        }
                        aria-label={
                          assigned.length === 0
                            ? `Add a product for ${requirement.name}`
                            : `Edit component ${requirement.name}`
                        }
                      >
                        <span
                          className={`status-dot req-dot status-${status}`}
                          aria-hidden="true"
                        />
                        <span className="req-copy">
                          <span className="req-name">{requirement.name}</span>
                          {requirement.description && (
                            <span className="req-sub">{requirement.description}</span>
                          )}
                          {requirement.specs && requirement.specs.length > 0 && (
                            <span className="req-criteria">
                              {requirement.specs.map((spec, index) => (
                                <span className="req-criterion" key={`${spec.label}-${index}`}>
                                  <b>{spec.label}</b> {spec.value}
                                </span>
                              ))}
                            </span>
                          )}
                          {assigned.length === 0 ? (
                            <span className="req-unassigned">
                              <span>No product assigned</span>
                              <span className="req-quick-add">Add product</span>
                            </span>
                          ) : (
                            assigned.map((gear) => (
                              <span className="req-assigned" key={gear.id}>
                                <span className="req-assigned-name">
                                  <span className="req-assigned-label">Assigned:</span> {gear.name}
                                </span>
                                <span className="req-assigned-meta">
                                  {[
                                    gear.brand ? `Brand: ${gear.brand}` : null,
                                    gear.model ? `Model: ${gear.model}` : null,
                                    gear.grams > 0
                                      ? `Weight: ${formatWeight(gear.grams, unit)}`
                                      : null,
                                    statusLabel(gear.status),
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </span>
                              </span>
                            ))
                          )}
                          {partial && (
                            <span className="req-partial">
                              You own {summary.ownedUnits} of {summary.qty} · {summary.missingUnits}{" "}
                              still needed
                            </span>
                          )}
                          {requirement.note && <span className="req-note">{requirement.note}</span>}
                        </span>
                        <span className="req-side">
                          <span className="req-weight">
                            {summary.hasWeight
                              ? formatWeight(summary.estimatedWeight, unit)
                              : "No weight"}
                          </span>
                          <span className="req-qty">
                            {summary.qty > 1
                              ? `Qty ${summary.qty}`
                              : assigned.length > 1
                                ? `${assigned.length} products`
                                : ""}
                          </span>
                        </span>
                        <span className="req-status">
                          <StatusBadge status={status} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {renaming && (
        <NameDialog
          title="Rename configuration"
          label="Configuration name"
          initialValue={configuration.name}
          placeholder="e.g. 3-season sleep system"
          submitLabel="Save name"
          onSubmit={(name) => {
            setRenaming(false);
            onRenameConfig(name);
          }}
          onClose={() => setRenaming(false)}
        />
      )}

      {editor && (editor.id === null || editingRequirement) && (
        <RequirementSheet
          key={editor.id ?? "new"}
          mode={editor.id ? "edit" : "create"}
          requirement={editingRequirement ?? undefined}
          defaultCategory={system.name}
          initiallyPicking={Boolean(editor.picker)}
          allGear={library.gear}
          categories={formCategories}
          requirementCategories={formCategories}
          unit={unit}
          onSave={(draft) => {
            if (editor.id) onUpdateRequirement(editor.id, draft);
            else onCreateRequirement(draft);
            setEditor(null);
          }}
          onRemove={
            editor.id
              ? () => {
                  onRemoveRequirement(editor.id as string);
                  setEditor(null);
                }
              : undefined
          }
          onCreateProduct={onCreateProduct}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
