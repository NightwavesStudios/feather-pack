import { useMemo, useState } from "react";
import type { CatalogItem } from "../data/catalog";
import type { Gear, GearDraft, Unit } from "../types";
import { draftFromCatalog } from "../lib/factories";
import { gearSubtitle } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { CatalogPicker } from "./CatalogPicker";
import { GearForm } from "./GearForm";
import { StatusBadge } from "./StatusBadge";
import { Sheet } from "./Sheet";
import { CheckIcon, SearchIcon } from "./icons";

type SourceTab = "mine" | "create" | "catalogue";

interface AddGearSheetProps {
  configurationName: string;
  existingGearIds: Set<string>;
  gear: Gear[];
  categories: string[];
  defaultCategory: string;
  unit: Unit;
  onAddExisting: (gearIds: string[]) => void;
  onCreateGear: (draft: GearDraft) => void;
  onClose: () => void;
}

export function AddGearSheet({
  configurationName,
  existingGearIds,
  gear,
  categories,
  defaultCategory,
  unit,
  onAddExisting,
  onCreateGear,
  onClose,
}: AddGearSheetProps) {
  const [tab, setTab] = useState<SourceTab>("mine");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [catalogItem, setCatalogItem] = useState<CatalogItem | null>(null);
  const [catalogKey, setCatalogKey] = useState(0);

  const available = useMemo(
    () => gear.filter((entry) => !existingGearIds.has(entry.id)),
    [existingGearIds, gear],
  );
  const filtered = useMemo(() => {
    const lowered = query.trim().toLowerCase();
    if (!lowered) return available;
    return available.filter((entry) =>
      `${entry.name} ${entry.brand ?? ""} ${entry.model ?? ""} ${entry.category} ${entry.notes ?? ""}`
        .toLowerCase()
        .includes(lowered),
    );
  }, [available, query]);

  const toggle = (gearId: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(gearId)) next.delete(gearId);
      else next.add(gearId);
      return next;
    });
  };

  const blankInitial = { category: defaultCategory };
  const createInitial = catalogItem
    ? draftFromCatalog(catalogItem, "owned")
    : blankInitial;

  return (
    <Sheet title="Add gear" subtitle={configurationName} onClose={onClose}>
      <div className="tabs" role="tablist" aria-label="Where to add gear from">
        {(
          [
            ["mine", "My Gear"],
            ["create", "Create new"],
            ["catalogue", "Catalogue"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className="tab"
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "mine" && (
        <div>
          {gear.length === 0 ? (
            <div className="pick-empty">
              <p>Your gear inventory is empty. Create an item to add it here and to My Gear.</p>
              <button type="button" className="btn primary" onClick={() => setTab("create")}>
                Create new item
              </button>
            </div>
          ) : available.length === 0 ? (
            <p className="pick-empty">All your gear is already in this configuration.</p>
          ) : (
            <>
              <div className="search-field">
                <SearchIcon size={15} />
                <input
                  className="input"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search My Gear…"
                  aria-label="Search My Gear"
                  spellCheck={false}
                />
              </div>
              {filtered.length === 0 ? (
                <p className="pick-empty">No gear matches “{query.trim()}”.</p>
              ) : (
                <div className="pick-list">
                  {filtered.map((entry) => {
                    const active = selected.has(entry.id);
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        className="pick-row"
                        aria-pressed={active}
                        onClick={() => toggle(entry.id)}
                      >
                        <span className="pick-check" aria-hidden="true">
                          {active && <CheckIcon size={12} />}
                        </span>
                        <span className="pick-copy">
                          <span className="pick-name">{entry.name}</span>
                          <span className="pick-sub">
                            {gearSubtitle(entry)}
                            {entry.grams > 0 ? ` · ${formatWeight(entry.grams, unit)}` : ""}
                          </span>
                        </span>
                        <StatusBadge status={entry.status} />
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
          <div className="sheet-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={selected.size === 0}
              onClick={() => onAddExisting(Array.from(selected))}
            >
              {selected.size > 0
                ? `Add ${selected.size} ${selected.size === 1 ? "item" : "items"}`
                : "Add selected"}
            </button>
          </div>
        </div>
      )}

      {tab === "catalogue" && (
        <div className="form-stack">
          <CatalogPicker
            unit={unit}
            selected={catalogItem}
            onSelect={(item) => {
              setCatalogItem(item);
              setCatalogKey((current) => current + 1);
              setTab("create");
            }}
            onClear={() => setCatalogItem(null)}
          />
          <div className="sheet-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {tab === "create" && (
        <GearForm
          key={catalogItem ? `${catalogItem.id}-${catalogKey}` : "blank"}
          initial={createInitial}
          catalogItem={catalogItem}
          categories={categories}
          unit={unit}
          submitLabel="Add to configuration"
          onSave={onCreateGear}
          onCancel={onClose}
        />
      )}
    </Sheet>
  );
}
