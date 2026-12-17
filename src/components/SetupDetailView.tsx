import { useMemo, useState } from "react";
import { STANDARD_CATEGORIES } from "../data/systems";
import type {
  Gear,
  GearDraft,
  Library,
  Requirement,
  RequirementDraft,
  Setup,
  SetupContainer,
  Unit,
} from "../types";
import { compareCategories, requirementSummary, setupReadiness, statusLabel } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { ContainerSheet } from "./ContainerSheet";
import { RequirementSheet } from "./RequirementSheet";
import { SetupDetailsSheet } from "./SetupDetailsSheet";
import { StatusBadge } from "./StatusBadge";
import { CheckIcon, CopyIcon, PencilIcon, PlusIcon, TrashIcon } from "./icons";

interface SetupDetailViewProps {
  setup: Setup;
  library: Library;
  unit: Unit;
  onUpdateSetup: (patch: { name?: string; activity?: string; description?: string }) => void;
  onDuplicateSetup: () => void;
  onRequestDeleteSetup: () => void;
  onCreateRequirement: (draft: RequirementDraft) => void;
  onUpdateRequirement: (id: string, draft: RequirementDraft) => void;
  onRemoveRequirement: (id: string) => void;
  onSetContainer: (container: SetupContainer | undefined) => void;
  onCreateProduct: (draft: GearDraft) => Gear;
}

interface EditorState {
  id: string | null;
  picker?: boolean;
}

export function SetupDetailView({
  setup,
  library,
  unit,
  onUpdateSetup,
  onDuplicateSetup,
  onRequestDeleteSetup,
  onCreateRequirement,
  onUpdateRequirement,
  onRemoveRequirement,
  onSetContainer,
  onCreateProduct,
}: SetupDetailViewProps) {
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [editingContainer, setEditingContainer] = useState(false);

  const gearById = useMemo(() => new Map(library.gear.map((entry) => [entry.id, entry])), [library.gear]);
  const requirements = useMemo(
    () => library.requirements.filter((requirement) => requirement.setupId === setup.id),
    [library.requirements, setup.id],
  );
  const readiness = useMemo(
    () => setupReadiness(setup.id, library.requirements, gearById),
    [gearById, library.requirements, setup.id],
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
    return [...grouped.entries()].sort(([first], [second]) => compareCategories(first, second));
  }, [requirements]);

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

  const containerGear = setup.container?.gearId ? gearById.get(setup.container.gearId) : undefined;
  const containerLabel = containerGear?.name ?? setup.container?.name;

  return (
    <div>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/setups">My Setups</a>
        <span className="sep" aria-hidden="true">
          /
        </span>
        <span>{setup.name}</span>
      </nav>

      <header className="page-head">
        <div className="page-title-block">
          <span className="setup-activity">{setup.activity}</span>
          <div className="title-line">
            <h1>{setup.name}</h1>
            <div className="title-actions">
              <button
                type="button"
                className="icon-btn ghost"
                onClick={() => setEditingDetails(true)}
                aria-label="Edit setup details"
                title="Edit setup details"
              >
                <PencilIcon size={14} />
              </button>
              <button
                type="button"
                className="icon-btn ghost"
                onClick={onDuplicateSetup}
                aria-label="Duplicate setup"
                title="Duplicate setup"
              >
                <CopyIcon size={14} />
              </button>
              <button
                type="button"
                className="icon-btn ghost danger"
                onClick={onRequestDeleteSetup}
                aria-label="Delete setup"
                title="Delete setup"
              >
                <TrashIcon size={14} />
              </button>
            </div>
          </div>
          {setup.description && <p className="page-lede">{setup.description}</p>}
        </div>
        <div className="head-actions">
          <button type="button" className="btn primary" onClick={() => setEditor({ id: null })}>
            <PlusIcon size={15} />
            Add requirement
          </button>
        </div>
      </header>

      <section className="readiness" aria-label="Equipment completion">
        {readiness.hasRequired ? (
          <>
            <div className="readiness-top">
              <p className="readiness-count">
                <strong>{readiness.ownedUnits}</strong> of {readiness.requiredUnits} required owned
              </p>
              {readiness.ready ? (
                <span className="ready-label">
                  <CheckIcon size={13} />
                  All required gear owned
                </span>
              ) : (
                <span className="missing-label">{readiness.stillNeededUnits} still needed</span>
              )}
            </div>
            <div
              className="progress"
              role="progressbar"
              aria-label="Required equipment owned"
              aria-valuemin={0}
              aria-valuemax={readiness.requiredUnits}
              aria-valuenow={readiness.ownedUnits}
            >
              <span style={{ width: `${Math.round(readiness.ratio * 100)}%` }} />
            </div>
            {readiness.stillNeededUnits > 0 && (
              <ul className="readiness-facts">
                {readiness.unassignedUnits > 0 && (
                  <li>
                    <b>{readiness.unassignedUnits}</b> without a product
                  </li>
                )}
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
              </ul>
            )}
          </>
        ) : (
          <>
            <div className="readiness-top">
              <p className="readiness-count">No required equipment yet</p>
              {readiness.optionalUnits > 0 && (
                <span className="readiness-optional">{readiness.optionalUnits} optional</span>
              )}
            </div>
            <p className="form-hint">Add equipment to see what this setup still needs.</p>
          </>
        )}
      </section>

      <section className="setup-container" aria-label="Container">
        <div className="setup-container-copy">
          <span className="field-label">Container</span>
          {containerLabel ? (
            <p className="setup-container-name">
              <strong>{containerLabel}</strong>
              {containerGear && (
                <span>
                  {" "}
                  · {statusLabel(containerGear.status)}
                  {containerGear.grams > 0 ? ` · ${formatWeight(containerGear.grams, unit)}` : ""}
                </span>
              )}
            </p>
          ) : (
            <p className="setup-container-empty">
              No container yet. Pick a pack, duffel, or gear bin to carry this setup.
            </p>
          )}
        </div>
        <div className="setup-container-actions">
          {containerLabel ? (
            <>
              <button type="button" className="btn small" onClick={() => setEditingContainer(true)}>
                Change
              </button>
              <button
                type="button"
                className="btn small ghost-danger"
                onClick={() => onSetContainer(undefined)}
              >
                Remove
              </button>
            </>
          ) : (
            <button type="button" className="btn small" onClick={() => setEditingContainer(true)}>
              Choose container
            </button>
          )}
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="empty-panel">
          <h2>No equipment requirements yet</h2>
          <p>
            Add what this setup needs, such as shelter, a sleeping bag, or water treatment. You can
            mark items as optional.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn primary" onClick={() => setEditor({ id: null })}>
              <PlusIcon size={15} />
              Add requirement
            </button>
          </div>
        </div>
      ) : (
        <div className="req-groups">
          {groups.map(([category, entries]) => (
            <section className="req-group" key={category}>
              <div className="req-group-head">
                <h2>{category}</h2>
                <span>
                  {entries.length} {entries.length === 1 ? "requirement" : "requirements"}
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
                            ? `Assign a product for ${requirement.name}`
                            : `Edit requirement ${requirement.name}`
                        }
                      >
                        <span
                          className={`status-dot req-dot status-${status}`}
                          aria-hidden="true"
                        />
                        <span className="req-copy">
                          <span className="req-name-line">
                            <span className="req-name">{requirement.name}</span>
                            {requirement.perishable && (
                              <span className="req-tag">Perishable</span>
                            )}
                          </span>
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
                            <span
                              className={`req-unassigned${requirement.optional ? "" : " is-missing"}`}
                            >
                              <span>{requirement.optional ? "No product yet" : "Missing product"}</span>
                              <span className="req-quick-add">Assign product</span>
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
                              You own {summary.ownedUnits} of {summary.qty} ·{" "}
                              {summary.missingUnits} still needed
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

      {editingDetails && (
        <SetupDetailsSheet
          setup={setup}
          onSave={(details) => {
            onUpdateSetup(details);
            setEditingDetails(false);
          }}
          onClose={() => setEditingDetails(false)}
        />
      )}

      {editingContainer && (
        <ContainerSheet
          existingContainer={setup.container}
          allGear={library.gear}
          unit={unit}
          onSave={(container) => {
            onSetContainer(container);
            setEditingContainer(false);
          }}
          onClose={() => setEditingContainer(false)}
        />
      )}

      {editor && (editor.id === null || editingRequirement) && (
        <RequirementSheet
          key={editor.id ?? "new"}
          mode={editor.id ? "edit" : "create"}
          requirement={editingRequirement ?? undefined}
          defaultCategory="General"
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
