import { useMemo, useState } from "react";
import { STANDARD_CATEGORIES } from "../data/systems";
import type {
  Configuration,
  Gear,
  GearDraft,
  GearSystem,
  Library,
  Requirement,
  Unit,
} from "../types";
import { compareCategories, gearSubtitle, readinessFor, type RequirementPatch } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { AddGearSheet } from "./AddGearSheet";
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
  onUpdateRequirement: (id: string, patch: RequirementPatch) => void;
  onRemoveRequirement: (id: string) => void;
  onAddExistingGear: (gearIds: string[]) => void;
  onCreateGear: (draft: GearDraft) => void;
}

export function ConfigurationView({
  system,
  configuration,
  library,
  unit,
  onRenameConfig,
  onDuplicateConfig,
  onRequestDeleteConfig,
  onUpdateRequirement,
  onRemoveRequirement,
  onAddExistingGear,
  onCreateGear,
}: ConfigurationViewProps) {
  const [renaming, setRenaming] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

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
  const existingGearIds = useMemo(
    () => new Set(requirements.map((requirement) => requirement.gearId)),
    [requirements],
  );

  const groups = useMemo(() => {
    const grouped = new Map<string, Array<{ requirement: Requirement; gear: Gear }>>();
    for (const requirement of requirements) {
      const gear = gearById.get(requirement.gearId);
      if (!gear) continue;
      const list = grouped.get(gear.category) ?? [];
      list.push({ requirement, gear });
      grouped.set(gear.category, list);
    }
    return [...grouped.entries()].sort(([first], [second]) => compareCategories(first, second));
  }, [gearById, requirements]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const category of STANDARD_CATEGORIES) {
      if (!seen.has(category)) {
        seen.add(category);
        result.push(category);
      }
    }
    for (const entry of library.gear) {
      if (!seen.has(entry.category)) {
        seen.add(entry.category);
        result.push(entry.category);
      }
    }
    return result;
  }, [library.gear]);

  const editingRequirement = editingId
    ? library.requirements.find((requirement) => requirement.id === editingId) ?? null
    : null;
  const editingGear = editingRequirement ? gearById.get(editingRequirement.gearId) ?? null : null;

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
          <button type="button" className="btn primary" onClick={() => setAddOpen(true)}>
            <PlusIcon size={15} />
            Add gear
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
                aria-label="Required items owned"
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
                {readiness.optionalUnits > 0 && (
                  <li>
                    <b>{readiness.optionalUnits}</b> optional
                  </li>
                )}
                {readiness.wantUnits > 0 && (
                  <li>
                    <b>{readiness.wantUnits}</b> wanted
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
                <p className="readiness-count">No required items yet</p>
              </div>
              <ul className="readiness-facts">
                {readiness.optionalUnits > 0 && (
                  <li>
                    <b>{readiness.optionalUnits}</b> optional
                  </li>
                )}
                {readiness.wantUnits > 0 && (
                  <li>
                    <b>{readiness.wantUnits}</b> wanted
                  </li>
                )}
              </ul>
              <p className="form-hint">
                Use Owned, Need, or Replace for required items. Optional and Want items never lower
                completion.
              </p>
            </>
          )}
        </section>
      )}

      {groups.length === 0 ? (
        <div className="empty-panel">
          <h2>No gear yet</h2>
          <p>
            Add items from My Gear or the catalogue. Mark each one Owned, Need, Want, Optional, or
            Replace.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn primary" onClick={() => setAddOpen(true)}>
              <PlusIcon size={15} />
              Add gear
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
                  {entries.length} {entries.length === 1 ? "item" : "items"}
                </span>
              </div>
              <ul className="req-list">
                {entries.map(({ requirement, gear }) => {
                  const status = requirement.status;
                  const ownedPartial =
                    status === "owned"
                      ? Math.min(requirement.qty, Math.max(1, gear.quantity))
                      : 0;
                  const missingPartial =
                    status === "owned" ? requirement.qty - ownedPartial : 0;
                  return (
                    <li key={requirement.id} className="req-row">
                      <button
                        type="button"
                        className="req-open"
                        onClick={() => setEditingId(requirement.id)}
                        aria-label={`Edit ${gear.name} in this configuration`}
                      >
                        <span
                          className={`status-dot req-dot status-${status}`}
                          aria-hidden="true"
                        />
                        <span className="req-copy">
                          <span className="req-name">{gear.name}</span>
                          <span className="req-sub">{gearSubtitle(gear)}</span>
                          {missingPartial > 0 && (
                            <span className="req-partial">
                              You own {ownedPartial} of {requirement.qty} · {missingPartial} still
                              needed
                            </span>
                          )}
                          {requirement.note && (
                            <span className="req-note">{requirement.note}</span>
                          )}
                        </span>
                        <span className="req-side">
                          <span className="req-weight">
                            {gear.grams > 0
                              ? formatWeight(gear.grams * requirement.qty, unit)
                              : "No weight"}
                          </span>
                          <span className="req-qty">
                            {gear.grams > 0
                              ? `${requirement.qty} × ${formatWeight(gear.grams, unit)}`
                              : `Qty ${requirement.qty}`}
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

      {addOpen && (
        <AddGearSheet
          configurationName={configuration.name}
          existingGearIds={existingGearIds}
          gear={library.gear}
          categories={categories}
          defaultCategory={system.name}
          unit={unit}
          onAddExisting={(gearIds) => {
            setAddOpen(false);
            onAddExistingGear(gearIds);
          }}
          onCreateGear={(draft) => {
            setAddOpen(false);
            onCreateGear(draft);
          }}
          onClose={() => setAddOpen(false)}
        />
      )}

      {editingRequirement && editingGear && (
        <RequirementSheet
          key={editingRequirement.id}
          requirement={editingRequirement}
          gear={editingGear}
          unit={unit}
          onSave={(patch) => {
            onUpdateRequirement(editingRequirement.id, patch);
            setEditingId(null);
          }}
          onRemove={() => {
            onRemoveRequirement(editingRequirement.id);
            setEditingId(null);
          }}
          onClose={() => setEditingId(null)}
        />
      )}
    </div>
  );
}
