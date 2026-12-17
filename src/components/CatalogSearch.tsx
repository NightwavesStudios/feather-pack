import { useMemo, useRef, useState } from "react";
import {
  CATALOG_COUNT,
  countCatalogMatches,
  searchCatalog,
  suggestedCatalogSearches,
  type CatalogItem,
  type CatalogSearchContext,
} from "../data/catalog";
import type { Unit } from "../types";
import { formatWeight } from "../lib/weight";
import { CloseIcon, SearchIcon } from "./icons";

interface CatalogSearchProps {
  unit: Unit;
  selected: CatalogItem | null;
  context?: CatalogSearchContext;
  onSelect: (item: CatalogItem) => void;
  onClear: () => void;
}

export function CatalogSearch({ unit, selected, context, onSelect, onClear }: CatalogSearchProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const trimmed = query.trim();
  const searching = trimmed.length >= 2;
  const results = useMemo(
    () => (searching ? searchCatalog(trimmed, 10, context) : []),
    [context, searching, trimmed],
  );
  const matches = useMemo(() => (searching ? countCatalogMatches(trimmed) : 0), [searching, trimmed]);
  const trySearches = useMemo(
    () =>
      suggestedCatalogSearches(context)
        .filter((search) => countCatalogMatches(search) > 0)
        .slice(0, 6),
    [context],
  );

  const choose = (item: CatalogItem) => {
    onSelect(item);
    setQuery("");
    inputRef.current?.blur();
  };

  const chooseQuery = (value: string) => {
    setQuery(value);
    inputRef.current?.focus();
  };

  return (
    <section className="catalog" aria-label="Gear catalogue">
      <div className="catalog-input-wrap">
        <SearchIcon size={15} />
        <input
          ref={inputRef}
          className="input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) {
              event.preventDefault();
              event.stopPropagation();
              setQuery("");
              inputRef.current?.blur();
              return;
            }
            if (event.key === "Enter") {
              event.preventDefault();
              event.stopPropagation();
              if (searching && results[0]) choose(results[0]);
            }
          }}
          placeholder="Search the gear catalogue…"
          aria-label="Search the gear catalogue"
          aria-expanded={searching}
          aria-controls="catalog-results"
          spellCheck={false}
        />
        {query && (
          <button
            type="button"
            className="catalog-clear"
            aria-label="Clear catalogue search"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
          >
            <CloseIcon size={12} />
          </button>
        )}
      </div>

      {searching ? (
        <div className="catalog-results" id="catalog-results">
          <div className="catalog-meta">
            <span>
              {matches} {matches === 1 ? "match" : "matches"}
            </span>
            {matches > results.length && <span>Best {results.length} shown</span>}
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
                  <span className="catalog-result-tags">{item.category}</span>
                </span>
                <span className="catalog-result-side">
                  <strong>{formatWeight(item.grams, unit)}</strong>
                  <span>{item.source.name}</span>
                </span>
              </button>
            ))
          ) : (
            <p className="catalog-empty">
              Nothing matches “{trimmed}”. Try a broader term like “tent” or “sleeping pad”.
            </p>
          )}
        </div>
      ) : selected ? (
        <div className="catalog-selected">
          <div className="catalog-selected-head">
            <div>
              <span className="catalog-result-brand">{selected.brand}</span>
              <strong>{selected.model}</strong>
            </div>
            <span className="catalog-selected-weight">{formatWeight(selected.grams, unit)}</span>
          </div>
          <div className="catalog-selected-meta">
            <span>{selected.category}</span>
            <span>{selected.source.name}</span>
          </div>
          {selected.specs.length > 0 && (
            <div className="catalog-spec-list">
              {selected.specs.map((spec, index) => (
                <span key={`${spec.label}-${index}`}>
                  <b>{spec.label}</b> {spec.value}
                </span>
              ))}
            </div>
          )}
          <div className="catalog-selected-foot">
            <a href={selected.source.url} target="_blank" rel="noreferrer noopener">
              View source
            </a>
            <button
              type="button"
              className="text-link"
              onClick={() => {
                onClear();
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              Change model
            </button>
          </div>
        </div>
      ) : (
        <div className="catalog-suggestions">
          <span>{context?.name || context?.category ? "For this requirement" : "Try"}</span>
          {trySearches.map((search) => (
            <button key={search} type="button" className="chip" onClick={() => chooseQuery(search)}>
              {search}
            </button>
          ))}
        </div>
      )}

      <p className="form-hint">
        {CATALOG_COUNT.toLocaleString()} source-linked presets. Listed specs, not measured. Check the exact
        model, size, and year at the source.
        {selected?.weightNote ? ` ${selected.weightNote}` : ""}
      </p>
    </section>
  );
}
