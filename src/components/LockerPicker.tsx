import { useEffect, useRef, useState } from "react";
import type { Gear, Pack, Unit } from "../types";
import { activityLabel } from "../lib/activities";
import { formatWeight } from "../lib/weight";
import { CheckIcon } from "./icons";

interface LockerPickerProps {
  pack: Pack;
  gear: Gear[];
  unit: Unit;
  onAdd: (gearIds: string[]) => void;
  onClose: () => void;
}

export function LockerPicker({ pack, gear, unit, onAdd, onClose }: LockerPickerProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const usedGearIds = new Set(
    pack.categories.flatMap((category) => category.items.map((item) => item.gearId)),
  );
  const available = gear
    .filter((entry) => !usedGearIds.has(entry.id))
    .sort((first, second) => first.name.localeCompare(second.name));
  const lowered = query.trim().toLowerCase();
  const filtered = available.filter((entry) => {
    if (!lowered) return true;
    return `${entry.name} ${entry.brand ?? ""} ${entry.category} ${entry.activities
      .map(activityLabel)
      .join(" ")} ${entry.specs?.map((spec) => `${spec.label} ${spec.value}`).join(" ") ?? ""}`
      .toLowerCase()
      .includes(lowered);
  });

  const groups = new Map<string, Gear[]>();
  for (const entry of filtered) {
    const existing = groups.get(entry.category) ?? [];
    existing.push(entry);
    groups.set(entry.category, existing);
  }
  const sortedGroups = [...groups.entries()].sort(([first], [second]) => first.localeCompare(second));

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    setSelected((current) => {
      const next = new Set(current);
      for (const entry of filtered) next.add(entry.id);
      return next;
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal picker-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="picker-title"
      >
        <h2 id="picker-title">Add gear to “{pack.name || "Untitled pack"}”</h2>
        <p className="picker-lede">
          Pick from your locker. Items go into a matching category, and their have/need status comes
          along with them.
        </p>

        {available.length > 0 ? (
          <>
            <div className="picker-toolbar">
              <input
                ref={searchRef}
                className="text-input picker-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your locker…"
                aria-label="Search locker"
                spellCheck={false}
              />
              <button type="button" className="text-btn" onClick={selectAll}>
                Select all shown
              </button>
            </div>

            <div className="picker-list" role="group" aria-label="Gear available to add">
              {sortedGroups.map(([category, entries]) => (
                <div className="picker-group" key={category}>
                  <div className="picker-group-head">
                    <span>{category}</span>
                    <span>{entries.length}</span>
                  </div>
                  {entries.map((entry) => {
                    const checked = selected.has(entry.id);
                    return (
                      <label className={`picker-row${checked ? " is-selected" : ""}`} key={entry.id}>
                        <span className={`picker-check${checked ? " checked" : ""}`} aria-hidden="true">
                          {checked && <CheckIcon size={12} />}
                        </span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(entry.id)}
                          aria-label={`Add ${entry.name}`}
                        />
                        <span className="picker-copy">
                          <span className="picker-name">{entry.name}</span>
                          <span className="picker-tags">
                            {entry.activities.map((activity) => activityLabel(activity)).join(" · ")}
                          </span>
                        </span>
                        <span className={`picker-status${entry.owned ? "" : " needed"}`}>
                          {entry.owned ? "Have" : "Need"}
                        </span>
                        <span className="picker-weight">{formatWeight(entry.grams, unit)}</span>
                      </label>
                    );
                  })}
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="picker-empty">No locker gear matches “{query.trim()}”.</p>
              )}
            </div>
          </>
        ) : (
          <p className="picker-empty">
            {gear.length === 0
              ? "Your locker is empty. Add some gear there first, then come back to build the pack."
              : "Every item in your locker is already in this pack."}
          </p>
        )}

        <div className="modal-actions picker-actions">
          <span className="picker-count">
            {selected.size} {selected.size === 1 ? "item" : "items"} selected
          </span>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn primary"
            disabled={selected.size === 0}
            onClick={() => onAdd([...selected])}
          >
            Add selected
          </button>
        </div>
      </div>
    </div>
  );
}
