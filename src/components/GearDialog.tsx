import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import type { Activity, Gear, GearDraft, GearSpec, Unit } from "../types";
import { ACTIVITIES, activityLabel } from "../lib/activities";
import { formatWeightInput, parseWeight, unitSuffix } from "../lib/weight";
import { parseValue } from "../lib/value";
import type { CatalogItem } from "../data/catalog/types";

// The catalogue is large; keep it out of the initial app bundle.
const GearCatalogSearch = lazy(() =>
  import("./GearCatalogSearch").then((module) => ({ default: module.GearCatalogSearch })),
);

interface GearDialogProps {
  gear?: Gear;
  categories: string[];
  defaultActivity: Activity;
  unit: Unit;
  onSave: (draft: GearDraft) => void;
  onClose: () => void;
}

export function GearDialog({
  gear,
  categories,
  defaultActivity,
  unit,
  onSave,
  onClose,
}: GearDialogProps) {
  const [name, setName] = useState(gear?.name ?? "");
  const [weight, setWeight] = useState(gear ? formatWeightInput(gear.grams, unit) : "");
  const [category, setCategory] = useState(gear?.category ?? "");
  const [activities, setActivities] = useState<Activity[]>(
    gear?.activities.length ? gear.activities : [defaultActivity],
  );
  const [owned, setOwned] = useState(gear?.owned ?? true);
  const [value, setValue] = useState(gear?.value ? String(gear.value) : "");
  const [brand, setBrand] = useState(gear?.brand ?? "");
  const [specs, setSpecs] = useState<GearSpec[]>(gear?.specs ?? []);
  const [sourceName, setSourceName] = useState(gear?.sourceName ?? "");
  const [sourceUrl, setSourceUrl] = useState(gear?.sourceUrl ?? "");
  const [catalogItem, setCatalogItem] = useState<CatalogItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const title = gear ? "Edit gear" : "Add gear";

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const clearCatalogDetails = () => {
    setCatalogItem(null);
    setBrand("");
    setSpecs([]);
    setSourceName("");
    setSourceUrl("");
  };

  const selectCatalogItem = (item: CatalogItem) => {
    setName(item.name);
    setWeight(formatWeightInput(item.grams, unit));
    setCategory(item.category);
    setActivities(item.activities.length > 0 ? item.activities : [defaultActivity]);
    setBrand(item.brand);
    setSpecs(item.specs);
    setSourceName(item.source.name);
    setSourceUrl(item.source.url);
    setCatalogItem(item);
    setError(null);
  };

  const toggleActivity = (activity: Activity) => {
    setActivities((current) =>
      current.includes(activity)
        ? current.filter((entry) => entry !== activity)
        : [...current, activity],
    );
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give this piece of gear a name.");
      nameRef.current?.focus();
      return;
    }

    const grams = parseWeight(weight, unit);
    if (grams === null) {
      setError("That weight doesn't look right. Try something like 450, 1.2 kg, or 2 lb.");
      return;
    }

    const parsedValue = parseValue(value);
    if (parsedValue === null) {
      setError("That value doesn't look right. Try a number like 120 or 19.99.");
      return;
    }

    onSave({
      name: trimmed,
      grams,
      category: category.trim() || "Uncategorised",
      activities: activities.length > 0 ? activities : ["other"],
      owned,
      value: parsedValue,
      brand: brand.trim() || undefined,
      specs: specs.length > 0 ? specs : undefined,
      sourceName: sourceName.trim() || undefined,
      sourceUrl: sourceUrl.trim() || undefined,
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
        className="modal gear-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gear-dialog-title"
      >
        <h2 id="gear-dialog-title">{title}</h2>
        <p className="gear-dialog-lede">
          {gear
            ? "Changes to the name and weight update this item in every pack that uses it."
            : "Add it once here, then pull it into any pack. Mark it as needed until you own it."}
        </p>

        {!gear && (
          <Suspense
            fallback={
              <div className="catalog-search catalog-loading" role="status">
                Loading catalogue…
              </div>
            }
          >
            <GearCatalogSearch
              defaultActivity={defaultActivity}
              unit={unit}
              selected={catalogItem}
              onSelect={selectCatalogItem}
              onClear={clearCatalogDetails}
            />
          </Suspense>
        )}

        {gear && (specs.length > 0 || sourceUrl) && (
          <div className="catalog-saved">
            <span className="catalog-eyebrow">Catalogue specs</span>
            {specs.length > 0 && (
              <div className="catalog-spec-list">
                {specs.map((spec, index) => (
                  <span key={`${spec.label}-${index}`}>
                    <b>{spec.label}</b> {spec.value}
                  </span>
                ))}
              </div>
            )}
            {sourceUrl && (
              <a href={sourceUrl} target="_blank" rel="noreferrer noopener">
                Source: {sourceName || "product page"}
              </a>
            )}
          </div>
        )}

        <form className="gear-form" onSubmit={submit}>
          <div className="form-row">
            <label className="form-field">
              <span>Gear name</span>
              <input
                ref={nameRef}
                className="text-input"
                value={name}
                onChange={(event) => {
                  const nextName = event.target.value;
                  setName(nextName);
                  if (catalogItem && nextName !== catalogItem.name) {
                    clearCatalogDetails();
                  }
                  setError(null);
                }}
                placeholder="e.g. Caving oversuit"
                spellCheck={false}
              />
            </label>
            <label className="form-field">
              <span>Weight</span>
              <span className="input-with-suffix">
                <input
                  className="text-input"
                  value={weight}
                  onChange={(event) => {
                    setWeight(event.target.value);
                    setError(null);
                  }}
                  placeholder="0"
                  inputMode="decimal"
                  aria-label="Gear weight"
                />
                <b>{unitSuffix(unit)}</b>
              </span>
            </label>
          </div>

          <div className="form-row">
            <label className="form-field">
              <span>Category</span>
              <input
                className="text-input"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="e.g. Shelter, Climbing, Safety"
                list="gear-category-options"
                spellCheck={false}
              />
              <datalist id="gear-category-options">
                {categories.map((entry) => (
                  <option key={entry} value={entry} />
                ))}
              </datalist>
            </label>
            <label className="form-field">
              <span>Value (USD)</span>
              <span className="input-with-prefix">
                <b>$</b>
                <input
                  className="text-input"
                  value={value}
                  onChange={(event) => {
                    setValue(event.target.value);
                    setError(null);
                  }}
                  placeholder="0"
                  inputMode="decimal"
                  aria-label="Gear value"
                />
              </span>
            </label>
          </div>

          <fieldset className="form-field activity-fieldset">
            <legend>Use it for</legend>
            <div className="activity-choices">
              {ACTIVITIES.map((activity) => (
                <button
                  key={activity.id}
                  type="button"
                  className="activity-choice"
                  aria-pressed={activities.includes(activity.id)}
                  onClick={() => toggleActivity(activity.id)}
                >
                  {activity.label}
                </button>
              ))}
            </div>
            {activities.length === 0 && (
              <span className="form-hint">No adventure picked — this will be filed under Other.</span>
            )}
          </fieldset>

          <fieldset className="form-field status-fieldset">
            <legend>Status</legend>
            <div className="status-choices">
              <button
                type="button"
                className="status-choice"
                aria-pressed={owned}
                onClick={() => setOwned(true)}
              >
                <strong>I have it</strong>
                <span>Counts toward ready packs</span>
              </button>
              <button
                type="button"
                className="status-choice"
                aria-pressed={!owned}
                onClick={() => setOwned(false)}
              >
                <strong>I need it</strong>
                <span>Shows up on your to-get list</span>
              </button>
            </div>
          </fieldset>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              {gear ? "Save changes" : "Add gear"}
            </button>
          </div>
        </form>

        <span className="sr-only" aria-live="polite">
          {activities.map(activityLabel).join(", ")}
        </span>
      </div>
    </div>
  );
}
