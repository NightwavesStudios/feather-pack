import { useMemo } from "react";
import type { Library } from "../types";
import { setupReadiness } from "../lib/systems";
import { ChevronRightIcon, PlusIcon } from "./icons";

interface MySetupsViewProps {
  library: Library;
  onCreateSetup: () => void;
}

export function MySetupsView({ library, onCreateSetup }: MySetupsViewProps) {
  const entries = useMemo(() => {
    const gearById = new Map(library.gear.map((entry) => [entry.id, entry]));
    return library.setups.map((setup) => ({
      setup,
      readiness: setupReadiness(setup.id, library.requirements, gearById),
    }));
  }, [library.gear, library.requirements, library.setups]);

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>My Setups</h1>
          <p className="page-lede">
            Your personal equipment setups. Keep one list for each activity or trip style, and
            change it as your gear changes.
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn primary" onClick={onCreateSetup}>
            <PlusIcon size={15} />
            Create a setup
          </button>
        </div>
      </header>

      {entries.length === 0 ? (
        <div className="empty-panel setup-empty">
          <h2>No setups yet</h2>
          <p>
            Start with a suggested equipment list, start from scratch, or explore activities in
            Discover to see what you need.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn primary" onClick={onCreateSetup}>
              <PlusIcon size={15} />
              Create a setup
            </button>
            <a className="btn" href="#/discover">
              Explore Discover
            </a>
          </div>
        </div>
      ) : (
        <div className="setup-grid">
          {entries.map(({ setup, readiness }) => {
            const completion = readiness.ready
              ? "All required gear owned"
              : `${readiness.ownedUnits} of ${readiness.requiredUnits} owned`;
            return (
              <a
                className={`setup-card${readiness.ready ? " is-ready" : ""}`}
                href={`#/setups/${setup.id}`}
                key={setup.id}
              >
                <span className="setup-card-top">
                  <span className="setup-activity">{setup.activity}</span>
                  <ChevronRightIcon size={14} />
                </span>
                <h2>{setup.name}</h2>
                <p className="setup-desc">{setup.description || "No description yet."}</p>
                {readiness.hasRequired ? (
                  <span className="setup-completion">
                    <span className="progress" aria-hidden="true">
                      <span style={{ width: `${Math.round(readiness.ratio * 100)}%` }} />
                    </span>
                    <span className="setup-completion-label">
                      {completion}
                      {readiness.stillNeededUnits > 0
                        ? ` · ${readiness.stillNeededUnits} missing`
                        : ""}
                    </span>
                  </span>
                ) : (
                  <span className="setup-completion setup-completion-empty">
                    No requirements yet
                  </span>
                )}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
