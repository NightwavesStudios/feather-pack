import { useMemo, useState } from "react";
import { STANDARD_CATEGORIES } from "../data/systems";
import type { Gear, GearDraft, InventoryStatus, Library, Unit } from "../types";
import { compareCategories, gearSubtitle, gearUsageMap } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { GearDialog } from "./GearDialog";
import { StatusBadge } from "./StatusBadge";
import { ChevronDownIcon, PencilIcon, PlusIcon, SearchIcon, TrashIcon } from "./icons";

type StatusFilter = "all" | InventoryStatus;

interface MyGearViewProps {
  library: Library;
  unit: Unit;
  onAddGear: (draft: GearDraft) => void;
  onUpdateGear: (id: string, patch: Partial<Omit<Gear, "id">>) => void;
  onRequestDeleteGear: (gear: Gear) => void;
}

export function MyGearView({ library, unit, onAddGear, onUpdateGear, onRequestDeleteGear }: MyGearViewProps) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [dialog, setDialog] = useState<Gear | "new" | null>(null);

  const usageByGear = useMemo(() => gearUsageMap(library), [library]);
  const gear = library.gear;

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const category of STANDARD_CATEGORIES) {
      if (gear.some((entry) => entry.category === category) && !seen.has(category)) {
        seen.add(category);
        result.push(category);
      }
    }
    for (const entry of gear) {
      if (!seen.has(entry.category)) {
        seen.add(entry.category);
        result.push(entry.category);
      }
    }
    return result;
  }, [gear]);

  const formCategories = useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const category of [...STANDARD_CATEGORIES, ...gear.map((entry) => entry.category)]) {
      if (!seen.has(category)) {
        seen.add(category);
        result.push(category);
      }
    }
    return result;
  }, [gear]);

  const ownedCount = gear.filter((entry) => entry.status === "owned").length;
  const toGetCount = gear.filter((entry) => entry.status === "need" || entry.status === "replace").length;
  const wantCount = gear.filter((entry) => entry.status === "want").length;
  const lede =
    gear.length === 0
      ? "One shared inventory of real products for every system and configuration."
      : `${gear.length} ${gear.length === 1 ? "product" : "products"}${
          ownedCount > 0 ? ` · ${ownedCount} owned` : ""
        }${toGetCount > 0 ? ` · ${toGetCount} to get` : ""}${wantCount > 0 ? ` · ${wantCount} wanted` : ""}`;

  const filtered = useMemo(() => {
    const lowered = query.trim().toLowerCase();
    return gear
      .filter((entry) => {
        if (categoryFilter !== "all" && entry.category !== categoryFilter) return false;
        if (statusFilter !== "all" && entry.status !== statusFilter) return false;
        if (!lowered) return true;
        return `${entry.name} ${entry.brand ?? ""} ${entry.model ?? ""} ${entry.category} ${entry.notes ?? ""} ${
          entry.specs?.map((spec) => `${spec.label} ${spec.value}`).join(" ") ?? ""
        }`
          .toLowerCase()
          .includes(lowered);
      })
      .sort((first, second) => first.name.localeCompare(second.name));
  }, [categoryFilter, gear, query, statusFilter]);

  const groups = useMemo(() => {
    const grouped = new Map<string, Gear[]>();
    for (const entry of filtered) {
      const list = grouped.get(entry.category) ?? [];
      list.push(entry);
      grouped.set(entry.category, list);
    }
    return [...grouped.entries()].sort(([first], [second]) => compareCategories(first, second));
  }, [filtered]);

  const filtersActive = query.trim() !== "" || categoryFilter !== "all" || statusFilter !== "all";
  const clearFilters = () => {
    setQuery("");
    setCategoryFilter("all");
    setStatusFilter("all");
  };

  const saveGear = (draft: GearDraft) => {
    if (dialog === "new") {
      onAddGear(draft);
      if (categoryFilter !== "all" && categoryFilter !== draft.category) setCategoryFilter("all");
      if (statusFilter !== "all" && statusFilter !== draft.status) setStatusFilter("all");
      if (query.trim()) setQuery("");
    } else if (dialog) {
      onUpdateGear(dialog.id, draft);
    }
    setDialog(null);
  };

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>My Gear</h1>
          <p className="page-lede">{lede}</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn primary" onClick={() => setDialog("new")}>
            <PlusIcon size={15} />
            Add product
          </button>
        </div>
      </header>

      {gear.length === 0 ? (
        <div className="empty-panel">
          <h2>No products yet</h2>
          <p>
            Add the gear you own, need, and want. Each product is stored once and shared by every
            component that uses it.
          </p>
          <div className="empty-actions">
            <button type="button" className="btn primary" onClick={() => setDialog("new")}>
              <PlusIcon size={15} />
              Add your first product
            </button>
            <a className="btn" href="#/templates">
              Browse templates
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <div className="search-field">
              <SearchIcon size={15} />
              <input
                className="input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products, brand, model, or notes…"
                aria-label="Search My Gear"
                spellCheck={false}
              />
            </div>
            <div className="select-wrap">
              <select
                className="select"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDownIcon size={11} />
            </div>
            <div className="segmented" role="group" aria-label="Filter by ownership status">
              {(
                [
                  ["all", "All"],
                  ["owned", "Owned"],
                  ["need", "Need"],
                  ["want", "Want"],
                  ["replace", "Replace"],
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

          {filtersActive && (
            <div className="result-line">
              <span>
                Showing {filtered.length} of {gear.length} {gear.length === 1 ? "product" : "products"}
              </span>
              <button type="button" className="text-link" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}

          {groups.length === 0 ? (
            <div className="empty-panel">
              <h2>No matching products</h2>
              <p>Try a different search, or clear the filters to see your whole inventory.</p>
              <div className="empty-actions">
                <button type="button" className="btn" onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <div className="gear-groups">
              {groups.map(([category, entries]) => {
                const categoryWeight = entries
                  .filter((entry) => entry.status === "owned")
                  .reduce((sum, entry) => sum + entry.grams * entry.quantity, 0);
                return (
                  <section className="gear-group" key={category}>
                    <div className="gear-group-head">
                      <h2>{category}</h2>
                      <span>
                        {entries.length} {entries.length === 1 ? "product" : "products"}
                        {categoryWeight > 0 ? ` · ${formatWeight(categoryWeight, unit)} owned` : ""}
                      </span>
                    </div>
                    <ul className="gear-list">
                      {entries.map((entry) => {
                        const usage = usageByGear.get(entry.id) ?? [];
                        return (
                          <li className="gear-row" key={entry.id}>
                            <div className="gear-lead">
                              {entry.imageUrl && (
                                <img
                                  className="gear-thumb"
                                  src={entry.imageUrl}
                                  alt=""
                                  loading="lazy"
                                  onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                  }}
                                />
                              )}
                              <div className="gear-info">
                                <button
                                  type="button"
                                  className="gear-open"
                                  onClick={() => setDialog(entry)}
                                >
                                  {entry.name}
                                </button>
                                <div className="gear-sub">{gearSubtitle(entry)}</div>
                                {entry.notes && <p className="gear-notes">{entry.notes}</p>}
                                {usage.length > 0 && (
                                  <details className="gear-usage">
                                    <summary>
                                      Used in {usage.length}{" "}
                                      {usage.length === 1 ? "configuration" : "configurations"}
                                    </summary>
                                    <ul>
                                      {usage.map(({ system, configuration }) => (
                                        <li key={configuration.id}>
                                          <a
                                            href={`#/systems/${system.id}/configs/${configuration.id}`}
                                          >
                                            {system.name} · {configuration.name}
                                          </a>
                                        </li>
                                      ))}
                                    </ul>
                                  </details>
                                )}
                              </div>
                            </div>
                            <div className="gear-side">
                              <StatusBadge status={entry.status} />
                              <span className="gear-metric">
                                {entry.grams > 0
                                  ? `${formatWeight(entry.grams, unit)}${
                                      entry.quantity > 1 ? ` × ${entry.quantity}` : ""
                                    }`
                                  : entry.quantity > 1
                                    ? `Qty ${entry.quantity}`
                                    : "No weight"}
                              </span>
                            </div>
                            <div className="gear-actions">
                              <button
                                type="button"
                                className="icon-btn ghost"
                                onClick={() => setDialog(entry)}
                                aria-label={`Edit ${entry.name}`}
                                title="Edit product"
                              >
                                <PencilIcon size={14} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn ghost danger"
                                onClick={() => onRequestDeleteGear(entry)}
                                aria-label={`Delete ${entry.name}`}
                                title="Delete product"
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
        </>
      )}

      {dialog !== null && (
        <GearDialog
          key={dialog === "new" ? "new" : dialog.id}
          gear={dialog === "new" ? undefined : dialog}
          categories={formCategories}
          unit={unit}
          onSave={saveGear}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
