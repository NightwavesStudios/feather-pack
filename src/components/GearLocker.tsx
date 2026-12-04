import { useMemo, useState } from "react";
import type { Activity, Gear, GearDraft, Pack, Unit } from "../types";
import { ACTIVITIES, activityLabel } from "../lib/activities";
import { gearStats, gearUsedIn } from "../lib/gear";
import { formatValue } from "../lib/value";
import { formatWeight } from "../lib/weight";
import { CheckIcon, PencilIcon, PlusIcon, TrashIcon } from "./icons";
import { GearDialog } from "./GearDialog";

type ActivityFilter = Activity | "all";
type StatusFilter = "all" | "owned" | "needed";

interface GearLockerProps {
  gear: Gear[];
  packs: Pack[];
  unit: Unit;
  defaultActivity: Activity;
  onAdd: (draft: GearDraft) => void;
  onUpdate: (gearId: string, patch: Partial<Gear>) => void;
  onDelete: (gear: Gear) => void;
}

export function GearLocker({
  gear,
  packs,
  unit,
  defaultActivity,
  onAdd,
  onUpdate,
  onDelete,
}: GearLockerProps) {
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<Gear | "new" | null>(null);

  const stats = useMemo(() => gearStats(gear, packs), [gear, packs]);
  const categories = useMemo(
    () => [...new Set(gear.map((entry) => entry.category))].sort((first, second) => first.localeCompare(second)),
    [gear],
  );
  const usageByGear = useMemo(() => {
    const usage = new Map<string, Pack[]>();
    for (const entry of gear) usage.set(entry.id, gearUsedIn(entry.id, packs));
    return usage;
  }, [gear, packs]);

  const filtered = useMemo(() => {
    const lowered = query.trim().toLowerCase();
    return gear
      .filter((entry) => {
        if (activityFilter !== "all" && !entry.activities.includes(activityFilter)) return false;
        if (statusFilter === "owned" && !entry.owned) return false;
        if (statusFilter === "needed" && entry.owned) return false;
        if (!lowered) return true;
        return `${entry.name} ${entry.brand ?? ""} ${entry.category} ${entry.activities
          .map(activityLabel)
          .join(" ")} ${entry.specs?.map((spec) => `${spec.label} ${spec.value}`).join(" ") ?? ""}`
          .toLowerCase()
          .includes(lowered);
      })
      .sort((first, second) => first.name.localeCompare(second.name));
  }, [activityFilter, gear, query, statusFilter]);

  const groups = useMemo(() => {
    const grouped = new Map<string, Gear[]>();
    for (const entry of filtered) {
      const existing = grouped.get(entry.category) ?? [];
      existing.push(entry);
      grouped.set(entry.category, existing);
    }
    return [...grouped.entries()].sort(([first], [second]) => first.localeCompare(second));
  }, [filtered]);

  const clearFilters = () => {
    setActivityFilter("all");
    setStatusFilter("all");
    setQuery("");
  };

  const saveGear = (draft: GearDraft) => {
    if (dialog === "new") {
      onAdd(draft);
      if (activityFilter !== "all" && !draft.activities.includes(activityFilter)) {
        setActivityFilter("all");
      }
      if (
        (statusFilter === "needed" && draft.owned) ||
        (statusFilter === "owned" && !draft.owned)
      ) {
        setStatusFilter("all");
      }
      if (query.trim()) setQuery("");
    } else if (dialog) {
      onUpdate(dialog.id, draft);
    }
    setDialog(null);
  };

  return (
    <div className="gear-locker">
      <header className="locker-head">
        <div>
          <span className="eyebrow">All adventures</span>
          <h1>Gear locker</h1>
          <p>Every piece you own, what it is worth, and every piece you still need — ready to sort into packs.</p>
        </div>
        <button type="button" className="btn primary" onClick={() => setDialog("new")}>
          <PlusIcon size={15} />
          Add gear
        </button>
      </header>

      <section className="locker-stats" aria-label="Locker totals">
        <div className="locker-stat">
          <span>In the locker</span>
          <strong>{stats.count}</strong>
          <small>{stats.count === 1 ? "item" : "items"}</small>
        </div>
        <div className="locker-stat">
          <span>Have</span>
          <strong>{stats.owned}</strong>
          <small>{formatWeight(stats.ownedWeight, unit)} owned</small>
        </div>
        <div className="locker-stat need">
          <span>Still need</span>
          <strong>{stats.needed}</strong>
          <small>{formatWeight(stats.neededWeight, unit)} to get</small>
        </div>
        <div className="locker-stat value">
          <span>Gear value</span>
          <strong>{formatValue(stats.ownedValue)}</strong>
          <small>
            {stats.count === 0
              ? "No gear yet"
              : stats.neededValue > 0
                ? `${formatValue(stats.neededValue)} still to get`
                : "Everything is owned"}
          </small>
        </div>
      </section>

      <section className="locker-insights" aria-label="Gear insights">
        <div className="locker-insight">
          <span>Wanted value</span>
          <strong>{formatValue(stats.neededValue)}</strong>
          <small>{stats.needed} {stats.needed === 1 ? "item" : "items"} still to get</small>
        </div>
        <div className="locker-insight">
          <span>Assigned to packs</span>
          <strong>{stats.inPacks}</strong>
          <small>of {stats.count} items</small>
        </div>
        <div className="locker-insight">
          <span>Categories</span>
          <strong>{stats.categories}</strong>
          <small>across your locker</small>
        </div>
        <div className="locker-insight">
          <span>Adventure types</span>
          <strong>{stats.activityCount}</strong>
          <small>represented</small>
        </div>
        <div className="locker-insight">
          <span>Avg. owned item</span>
          <strong>{formatValue(stats.averageOwnedValue)}</strong>
          <small>per owned item</small>
        </div>
      </section>

      <div className="locker-section-head">
        <div>
          <h2>Readiness by activity</h2>
          <p>Pick an adventure to filter the locker. Gear can belong to more than one.</p>
        </div>
        {activityFilter !== "all" && (
          <button type="button" className="text-btn" onClick={() => setActivityFilter("all")}>
            Show all gear
          </button>
        )}
      </div>

      <div className="activity-grid">
        {ACTIVITIES.map((activity) => {
          const entries = gear.filter((entry) => entry.activities.includes(activity.id));
          const owned = entries.filter((entry) => entry.owned).length;
          const needed = entries.length - owned;
          const packCount = packs.filter((pack) => pack.activity === activity.id).length;
          const percentage = entries.length > 0 ? Math.round((owned / entries.length) * 100) : 0;
          const active = activityFilter === activity.id;
          return (
            <button
              key={activity.id}
              type="button"
              className={`activity-card${active ? " active" : ""}`}
              aria-pressed={active}
              onClick={() => setActivityFilter(active ? "all" : activity.id)}
            >
              <span className="activity-card-top">
                <span className="activity-card-name">{activity.label}</span>
                <span className="activity-card-count">
                  {owned}/{entries.length}
                </span>
              </span>
              <span className="activity-card-bar" aria-hidden="true">
                <span style={{ width: `${percentage}%` }} />
              </span>
              <span className="activity-card-foot">
                {entries.length === 0
                  ? "No gear yet"
                  : needed === 0
                    ? "Ready"
                    : `${needed} to get`}
                {packCount > 0 ? ` · ${packCount} ${packCount === 1 ? "pack" : "packs"}` : ""}
              </span>
            </button>
          );
        })}
      </div>

      <div className="locker-toolbar">
        <input
          className="text-input locker-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search gear, brand, spec, or activity…"
          aria-label="Search gear locker"
          spellCheck={false}
        />
        <div className="status-segment" role="group" aria-label="Ownership filter">
          {(
            [
              ["all", "All"],
              ["owned", "Have"],
              ["needed", "Need"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={statusFilter === value}
              onClick={() => setStatusFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="locker-list-head">
        <h2>{activityFilter === "all" ? "All gear" : activityLabel(activityFilter)}</h2>
        <span>
          {filtered.length} {filtered.length === 1 ? "item" : "items"}
          {statusFilter !== "all" ? ` · ${statusFilter === "owned" ? "have" : "need"}` : ""}
        </span>
      </div>

      {gear.length === 0 ? (
        <div className="gear-empty">
          <h3>Your locker is empty</h3>
          <p>Add the gear you already own — and the gear you still want — then build packs around it.</p>
          <button type="button" className="btn primary" onClick={() => setDialog("new")}>
            <PlusIcon size={15} />
            Add your first item
          </button>
        </div>
      ) : groups.length === 0 ? (
        <div className="gear-empty">
          <h3>No matching gear</h3>
          <p>Try a different search or clear the filters to see your whole locker.</p>
          <button type="button" className="btn" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="gear-groups">
          {groups.map(([category, entries]) => {
            const ownedWeight = entries
              .filter((entry) => entry.owned)
              .reduce((sum, entry) => sum + entry.grams, 0);
            const needed = entries.filter((entry) => !entry.owned).length;
            return (
              <section className="gear-group" key={category}>
                <header className="gear-group-head">
                  <h3>{category}</h3>
                  <span>
                    {entries.length} {entries.length === 1 ? "item" : "items"} ·{" "}
                    {formatWeight(ownedWeight, unit)} owned
                    {needed > 0 ? ` · ${needed} to get` : ""}
                  </span>
                </header>
                <ul className="gear-list">
                  {entries.map((entry) => {
                    const used = usageByGear.get(entry.id) ?? [];
                    const usedTitle =
                      used.length > 0
                        ? used.map((pack) => pack.name || "Untitled pack").join(", ")
                        : "Not in a pack yet";
                    return (
                      <li className={`gear-row${entry.owned ? "" : " is-needed"}`} key={entry.id}>
                        <button
                          type="button"
                          className={`gear-check${entry.owned ? " checked" : ""}`}
                          aria-pressed={entry.owned}
                          onClick={() => onUpdate(entry.id, { owned: !entry.owned })}
                          title={
                            entry.owned
                              ? "In your locker — click to mark as needed"
                              : "Still needed — click to mark as owned"
                          }
                          aria-label={
                            entry.owned
                              ? `Mark ${entry.name} as needed`
                              : `Mark ${entry.name} as owned`
                          }
                        >
                          {entry.owned ? <CheckIcon size={14} /> : <span />}
                        </button>

                        <div className="gear-copy">
                          <div className="gear-title-line">
                            <span className="gear-title">{entry.name}</span>
                            {!entry.owned && <span className="need-pill">Need</span>}
                          </div>
                          <div className="gear-tags">
                            {entry.activities.map((activity) => (
                              <span key={activity}>{activityLabel(activity)}</span>
                            ))}
                            <span className="gear-usage" title={usedTitle}>
                              {used.length > 0
                                ? `In ${used.length} ${used.length === 1 ? "pack" : "packs"}`
                                : "Not in a pack"}
                            </span>
                            {entry.value > 0 && (
                              <span className="gear-price" title={`Value: ${formatValue(entry.value)}`}>
                                {formatValue(entry.value)}
                              </span>
                            )}
                          </div>
                          {(entry.specs?.length || entry.sourceUrl) && (
                            <details className="gear-details">
                              <summary>Specs</summary>
                              {entry.specs?.length ? (
                                <div className="catalog-spec-list">
                                  {entry.specs.map((spec, index) => (
                                    <span key={`${spec.label}-${index}`}>
                                      <b>{spec.label}</b> {spec.value}
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                              {entry.sourceUrl && (
                                <a href={entry.sourceUrl} target="_blank" rel="noreferrer noopener">
                                  Source: {entry.sourceName || "product page"}
                                </a>
                              )}
                            </details>
                          )}
                        </div>

                        <span className="gear-weight">{formatWeight(entry.grams, unit)}</span>

                        <div className="gear-actions">
                          <button
                            type="button"
                            className="icon-btn ghost"
                            aria-label={`Edit ${entry.name}`}
                            title="Edit gear"
                            onClick={() => setDialog(entry)}
                          >
                            <PencilIcon size={14} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn ghost"
                            aria-label={`Delete ${entry.name}`}
                            title="Delete gear"
                            onClick={() => onDelete(entry)}
                          >
                            <TrashIcon size={14} />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {dialog !== null && (
        <GearDialog
          gear={dialog === "new" ? undefined : dialog}
          categories={categories}
          defaultActivity={activityFilter !== "all" ? activityFilter : defaultActivity}
          unit={unit}
          onClose={() => setDialog(null)}
          onSave={saveGear}
        />
      )}
    </div>
  );
}
