import { useMemo, useState } from "react";
import { suggestionsForSystem } from "../data/systems";
import { templatesForSystem, type SystemTemplate } from "../data/templates";
import type { GearSystem, Library, Unit } from "../types";
import type { ConfigurationReadiness } from "../lib/systems";
import { readinessFor } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { NameDialog } from "./NameDialog";
import { PencilIcon, PlusIcon, TrashIcon } from "./icons";

interface SystemViewProps {
  system: GearSystem;
  library: Library;
  unit: Unit;
  onRenameSystem: (name: string) => void;
  onRequestDeleteSystem: () => void;
  onCreateConfig: (name: string) => void;
  onApplyTemplate: (template: SystemTemplate) => void;
}

function readinessSummary(readiness: ConfigurationReadiness): string {
  if (!readiness.hasRequired) {
    const extras: string[] = [];
    if (readiness.optionalUnits > 0) extras.push(`${readiness.optionalUnits} optional`);
    return extras.length > 0 ? extras.join(" · ") : "No required components yet.";
  }
  if (readiness.ready) return "All required components owned.";
  const parts: string[] = [];
  if (readiness.toGetUnits > 0) parts.push(`${readiness.toGetUnits} to get`);
  if (readiness.replaceUnits > 0) parts.push(`${readiness.replaceUnits} to replace`);
  if (readiness.unassignedUnits > 0) parts.push(`${readiness.unassignedUnits} unassigned`);
  if (readiness.optionalUnits > 0) parts.push(`${readiness.optionalUnits} optional`);
  return parts.join(" · ") || "All required components owned.";
}

export function SystemView({
  system,
  library,
  unit,
  onRenameSystem,
  onRequestDeleteSystem,
  onCreateConfig,
  onApplyTemplate,
}: SystemViewProps) {
  const [renaming, setRenaming] = useState(false);
  const [creating, setCreating] = useState(false);
  const gearById = useMemo(() => new Map(library.gear.map((entry) => [entry.id, entry])), [library.gear]);
  const configs = useMemo(
    () => library.configurations.filter((config) => config.systemId === system.id),
    [library.configurations, system.id],
  );
  const taken = useMemo(
    () => new Set(configs.map((config) => config.name.trim().toLowerCase())),
    [configs],
  );
  const suggestions = suggestionsForSystem(system.id).filter((name) => !taken.has(name.toLowerCase()));
  const templates = useMemo(() => templatesForSystem(system.id, system.name), [system.id, system.name]);
  const lede =
    configs.length === 0
      ? "Add a configuration to start building this system."
      : `${configs.length} ${configs.length === 1 ? "configuration" : "configurations"} · every one draws from the same products.`;

  return (
    <div>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/systems">Systems</a>
        <span className="sep" aria-hidden="true">
          /
        </span>
        <span>{system.name}</span>
      </nav>

      <header className="page-head">
        <div className="page-title-block">
          <div className="title-line">
            <h1>{system.name}</h1>
            <div className="title-actions">
              <button
                type="button"
                className="icon-btn ghost"
                onClick={() => setRenaming(true)}
                aria-label="Rename system"
                title="Rename system"
              >
                <PencilIcon size={14} />
              </button>
              <button
                type="button"
                className="icon-btn ghost danger"
                onClick={onRequestDeleteSystem}
                aria-label="Delete system"
                title="Delete system"
              >
                <TrashIcon size={14} />
              </button>
            </div>
          </div>
          <p className="page-lede">{lede}</p>
        </div>
        <div className="head-actions">
          <a className="btn" href="#/templates">
            Browse templates
          </a>
          <button type="button" className="btn primary" onClick={() => setCreating(true)}>
            <PlusIcon size={15} />
            New configuration
          </button>
        </div>
      </header>

      {configs.length === 0 ? (
        <div className="empty-panel">
          <h2>No configurations yet</h2>
          <p>
            Configurations are versions of this system for different trips or conditions. A system
            holds parts that work together, not one product. Add a configuration from scratch, or
            start with a template.
          </p>
          {templates.length > 0 && (
            <div className="quick-chips">
              {templates.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className="chip"
                  title={template.description}
                  onClick={() => onApplyTemplate(template)}
                >
                  <PlusIcon size={11} />
                  {template.name}
                </button>
              ))}
            </div>
          )}
          <div className="empty-actions">
            <button type="button" className="btn primary" onClick={() => setCreating(true)}>
              <PlusIcon size={15} />
              New configuration
            </button>
          </div>
        </div>
      ) : (
        <div className="config-list">
          {configs.map((config) => {
            const readiness = readinessFor(config.id, library.requirements, gearById);
            return (
              <a
                className="config-card"
                key={config.id}
                href={`#/systems/${system.id}/configs/${config.id}`}
              >
                <div className="config-card-top">
                  <div className="config-main">
                    <h2>{config.name}</h2>
                    <p className="config-meta">{readinessSummary(readiness)}</p>
                  </div>
                  <div className="config-card-right">
                    <span className="config-count">
                      {readiness.hasRequired
                        ? `${readiness.ownedUnits} of ${readiness.requiredUnits} required owned`
                        : "No required components yet"}
                    </span>
                    {readiness.ready && <span className="config-ready-label">Ready</span>}
                    {readiness.hasWeight && (
                      <span className="config-weight">
                        {formatWeight(readiness.estimatedWeight, unit)} estimated
                      </span>
                    )}
                  </div>
                </div>
                {readiness.hasRequired && (
                  <div className="progress" aria-hidden="true">
                    <span style={{ width: `${Math.round(readiness.ratio * 100)}%` }} />
                  </div>
                )}
              </a>
            );
          })}
        </div>
      )}

      {renaming && (
        <NameDialog
          title="Rename system"
          label="System name"
          initialValue={system.name}
          placeholder="e.g. Shelter"
          submitLabel="Save name"
          onSubmit={(name) => {
            setRenaming(false);
            onRenameSystem(name);
          }}
          onClose={() => setRenaming(false)}
        />
      )}

      {creating && (
        <NameDialog
          title="New configuration"
          subtitle={`Add a version of ${system.name} for a trip, season, or style.`}
          label="Configuration name"
          placeholder="e.g. Backpacking tent"
          submitLabel="Create configuration"
          suggestions={suggestions}
          onSubmit={(name) => {
            setCreating(false);
            onCreateConfig(name);
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </div>
  );
}
