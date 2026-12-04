import { useMemo, useRef, useState } from "react";
import type { Activity, Unit } from "../types";
import {
  CATALOG_COUNT,
  CATALOG_POPULAR_SEARCHES,
  countCatalogMatches,
  searchCatalog,
  type CatalogItem,
} from "../data/catalog";
import { activityLabel } from "../lib/activities";
import { formatWeight } from "../lib/weight";
import { SearchIcon } from "./icons";

interface GearCatalogSearchProps {
  defaultActivity: Activity;
  unit: Unit;
  selected: CatalogItem | null;
  onSelect: (item: CatalogItem) => void;
  onClear: () => void;
}

export function GearCatalogSearch({
  defaultActivity,
  unit,
  selected,
  onSelect,
  onClear,
}: GearCatalogSearchProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const trimmed = query.trim();
  const results = useMemo(
    () => (trimmed.length >= 2 ? searchCatalog(trimmed) : []),
    [trimmed],
  );
  const matches = useMemo(
    () => (trimmed.length >= 2 ? countCatalogMatches(trimmed) : 0),
    [trimmed],
  );
  const showResults = focused && trimmed.length >= 2;
  const selectedActivity = selected?.activities.includes(defaultActivity)
    ? defaultActivity
    : selected?.activities[0];

  const choose = (item: CatalogItem) => {
    onSelect(item);
    setQuery("");
    setFocused(false);
    inputRef.current?.blur();
  };

  const chooseQuery = (value: string) => {
    setQuery(value);
    setFocused(true);
    inputRef.current?.focus();
  };

  return (
    <section className="catalog-search" aria-label="Gear catalogue">
      <div className="catalog-head">
        <div>
          <span className="catalog-eyebrow">Source-backed catalogue</span>
          <h3>Find it, then fill it in.</h3>
        </div>
        <span className="catalog-count">{CATALOG_COUNT.toLocaleString()} items</span>
      </div>

      <div className="catalog-input-wrap">
        <SearchIcon size={15} />
        <input
          ref={inputRef}
          className="catalog-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setFocused(true)}
          onClick={() => setFocused(true)}
          onBlur={() => {
            // Let a result receive the click, and don't close if the input
            // has already been re-focused, before hiding the list.
            window.setTimeout(() => {
              if (document.activeElement !== inputRef.current) setFocused(false);
            }, 150);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setFocused(false);
              inputRef.current?.blur();
            }
            if (event.key === "Enter" && showResults && results[0]) {
              event.preventDefault();
              choose(results[0]);
            }
          }}
          placeholder="Search brand, model, or spec…"
          aria-label="Search the gear catalogue"
          aria-expanded={showResults}
          aria-controls="catalog-results"
          spellCheck={false}
        />
        {query && (
          <button
            type="button"
            className="catalog-clear-input"
            aria-label="Clear catalogue search"
            onClick={() => {
              setQuery("");
              setFocused(true);
              inputRef.current?.focus();
            }}
          >
            ×
          </button>
        )}
      </div>

      {showResults ? (
        <div className="catalog-results" id="catalog-results">
          <div className="catalog-results-head">
            <span>
              {matches} {matches === 1 ? "match" : "matches"}
            </span>
            {matches > results.length && <span>showing the best {results.length}</span>}
          </div>
          {results.length > 0 ? (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                className="catalog-result"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(item)}
              >
                <span className="catalog-result-main">
                  <span className="catalog-result-brand">{item.brand}</span>
                  <span className="catalog-result-name">{item.model}</span>
                  <span className="catalog-result-tags">
                    {item.category}
                    {item.activities.includes(defaultActivity) ? " · fits this adventure" : ""}
                  </span>
                  <span className="catalog-result-specs">
                    {item.specs
                      .slice(0, 2)
                      .map((spec) => `${spec.label}: ${spec.value}`)
                      .join(" · ")}
                  </span>
                </span>
                <span className="catalog-result-side">
                  <strong>{formatWeight(item.grams, unit)}</strong>
                  <span>{item.source.name}</span>
                </span>
              </button>
            ))
          ) : (
            <p className="catalog-no-results">
              Nothing matches “{trimmed}”. Try a broader term like “tent” or “harness”.
            </p>
          )}
        </div>
      ) : selected ? (
        <div className="catalog-selected">
          <div className="catalog-selected-head">
            <div>
              <span className="catalog-selected-brand">{selected.brand}</span>
              <strong>{selected.model}</strong>
            </div>
            <span className="catalog-selected-weight">{formatWeight(selected.grams, unit)}</span>
          </div>
          <div className="catalog-selected-meta">
            <span>{selected.category}</span>
            {selectedActivity && activityLabel(selectedActivity) !== selected.category && (
              <span>{activityLabel(selectedActivity)}</span>
            )}
            <span>{selected.source.name}</span>
          </div>
          <div className="catalog-spec-list">
            {selected.specs.map((spec, index) => (
              <span key={`${spec.label}-${index}`}>
                <b>{spec.label}</b> {spec.value}
              </span>
            ))}
          </div>
          <div className="catalog-selected-foot">
            <a href={selected.source.url} target="_blank" rel="noreferrer noopener">
              View source
            </a>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                onClear();
                setQuery("");
                setFocused(true);
                inputRef.current?.focus();
              }}
            >
              Change model
            </button>
          </div>
        </div>
      ) : (
        <div className="catalog-suggestions">
          <span>Try</span>
          {CATALOG_POPULAR_SEARCHES.map((search) => (
            <button key={search} type="button" onClick={() => chooseQuery(search)}>
              {search}
            </button>
          ))}
        </div>
      )}

      <p className="catalog-note">
        Listed specs, not measured. Check the exact size, variant and model year at the source.
        {selected?.weightNote ? ` ${selected.weightNote}` : ""}
      </p>
    </section>
  );
}
