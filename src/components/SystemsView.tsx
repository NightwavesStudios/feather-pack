import { useMemo, useState } from "react";
import { suggestionsForSystem } from "../data/systems";
import type { Library } from "../types";
import { readinessFor } from "../lib/systems";
import { ChevronRightIcon, PlusIcon } from "./icons";
import { NameDialog } from "./NameDialog";

interface SystemsViewProps {
  library: Library;
  onCreateSystem: (name: string) => void;
  onQuickAddConfig: (systemId: string, name: string) => void;
}

export function SystemsView({ library, onCreateSystem, onQuickAddConfig }: SystemsViewProps) {
  const [creating, setCreating] = useState(false);
  const gearById = useMemo(() => new Map(library.gear.map((entry) => [entry.id, entry])), [library.gear]);

  const totals = useMemo(() => {
    let ready = 0;
    let stillNeeded = 0;
    let optional = 0;
    for (const config of library.configurations) {
      const readiness = readinessFor(config.id, library.requirements, gearById);
      if (readiness.ready) ready += 1;
      stillNeeded += readiness.stillNeededUnits;
      optional += readiness.optionalUnits;
    }
    return { ready, stillNeeded, optional };
  }, [gearById, library.configurations, library.requirements]);

  const configsBySystem = useMemo(() => {
    const map = new Map<string, Library["configurations"]>();
    for (const config of library.configurations) {
      const list = map.get(config.systemId) ?? [];
      list.push(config);
      map.set(config.systemId, list);
    }
    return map;
  }, [library.configurations]);

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>Systems</h1>
          <p className="page-lede">
            A system is a group of parts that work together for one job, like Sleep, Clothing, or
            Climbing. Each system holds the configurations you use in different conditions. Single
            products belong in My Gear.
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn primary" onClick={() => setCreating(true)}>
            <PlusIcon size={15} />
            New system
          </button>
        </div>
      </header>

      {library.configurations.length === 0 ? (
        <div className="welcome">
          <div>
            <h2>Build your first gear system.</h2>
            <p>
              Start with a template, or add a configuration to any system below. A system is not one
              item; it is a group of parts that work together. Your products stay in one shared
              inventory.
            </p>
          </div>
          <div className="welcome-actions">
            <a className="btn primary" href="#/templates">
              Browse templates
            </a>
            <a className="btn" href="#/gear">
              Open My Gear
            </a>
          </div>
        </div>
      ) : (
        <div className="summary-line">
          <span>
            <strong>{totals.ready}</strong> of {library.configurations.length}{" "}
            {library.configurations.length === 1 ? "configuration" : "configurations"} ready
          </span>
          {totals.stillNeeded > 0 && (
            <>
              <span className="summary-sep" aria-hidden="true">
                ·
              </span>
              <span>
                <strong>{totals.stillNeeded}</strong> still needed
              </span>
            </>
          )}
          {totals.optional > 0 && (
            <>
              <span className="summary-sep" aria-hidden="true">
                ·
              </span>
              <span>
                <strong>{totals.optional}</strong> optional
              </span>
            </>
          )}
        </div>
      )}

      <div className="system-grid">
        {library.systems.map((system) => {
          const configs = configsBySystem.get(system.id) ?? [];
          const taken = new Set(configs.map((config) => config.name.trim().toLowerCase()));
          const suggestions = suggestionsForSystem(system.id)
            .filter((name) => !taken.has(name.toLowerCase()))
            .slice(0, 3);
          return (
            <article className="system-card" key={system.id}>
              <a className="system-card-head" href={`#/systems/${system.id}`}>
                <h2>{system.name}</h2>
                <span className="meta">
                  {configs.length === 0
                    ? "Empty"
                    : `${configs.length} ${configs.length === 1 ? "configuration" : "configurations"}`}
                  <ChevronRightIcon size={13} />
                </span>
              </a>

              {configs.length > 0 ? (
                <div className="system-configs">
                  {configs.map((config) => {
                    const readiness = readinessFor(config.id, library.requirements, gearById);
                    const meta = readiness.ready
                      ? "Ready"
                      : readiness.hasRequired
                        ? `${readiness.ownedUnits}/${readiness.requiredUnits} owned`
                        : "No required components";
                    return (
                      <a
                        key={config.id}
                        className={`system-config${readiness.ready ? " is-ready" : ""}`}
                        href={`#/systems/${system.id}/configs/${config.id}`}
                      >
                        <span className="system-config-top">
                          <span className="system-config-name">{config.name}</span>
                          <span className="system-config-meta">{meta}</span>
                        </span>
                        {readiness.hasRequired && (
                          <span className="progress" aria-hidden="true">
                            <span style={{ width: `${Math.round(readiness.ratio * 100)}%` }} />
                          </span>
                        )}
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="system-empty">
                  <p>No configurations yet.</p>
                  {suggestions.length > 0 && (
                    <div className="quick-chips">
                      {suggestions.map((name) => (
                        <button
                          key={name}
                          type="button"
                          className="chip"
                          onClick={() => onQuickAddConfig(system.id, name)}
                        >
                          <PlusIcon size={11} />
                          {name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}

        <button type="button" className="system-card add-card" onClick={() => setCreating(true)}>
          <PlusIcon size={16} />
          New system
        </button>
      </div>

      {creating && (
        <NameDialog
          title="New system"
          subtitle="Group parts that work together for one job, like Sleep or Climbing. A single product or gear type is not a system."
          label="System name"
          placeholder="e.g. Caving"
          submitLabel="Create system"
          suggestions={["Caving", "Packrafting", "Winter travel"]}
          onSubmit={(name) => {
            setCreating(false);
            onCreateSystem(name);
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </div>
  );
}
