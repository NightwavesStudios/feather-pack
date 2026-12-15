import { useEffect, useRef, useState, type FormEvent } from "react";
import type { CatalogItem } from "../data/catalog";
import type { GearDraft, GearSpec, InventoryStatus, Unit } from "../types";
import { INVENTORY_STATUSES } from "../lib/systems";
import { formatWeightInput, parseWeight, unitSuffix } from "../lib/weight";
import { CatalogPicker } from "./CatalogPicker";
import { QuantityStepper } from "./QuantityStepper";
import { ChevronDownIcon, CloseIcon, PlusIcon } from "./icons";

const MAX_SPECS = 12;

export interface GearFormInitial {
  name?: string;
  brand?: string;
  model?: string;
  category?: string;
  grams?: number;
  quantity?: number;
  status?: InventoryStatus;
  notes?: string;
  sourceName?: string;
  sourceUrl?: string;
  specs?: GearSpec[];
}

interface GearFormProps {
  initial?: GearFormInitial;
  catalogItem?: CatalogItem | null;
  categories: string[];
  unit: Unit;
  submitLabel: string;
  showCatalogSearch?: boolean;
  onSave: (draft: GearDraft) => void;
  onCancel: () => void;
}

export function GearForm({
  initial,
  catalogItem,
  categories,
  unit,
  submitLabel,
  showCatalogSearch = false,
  onSave,
  onCancel,
}: GearFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [brand, setBrand] = useState(initial?.brand ?? "");
  const [model, setModel] = useState(initial?.model ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [weight, setWeight] = useState(
    initial?.grams ? formatWeightInput(initial.grams, unit) : "",
  );
  const [exactGrams, setExactGrams] = useState<number | null>(
    initial?.grams ? initial.grams : null,
  );
  const [quantity, setQuantity] = useState(initial?.quantity ?? 1);
  const [status, setStatus] = useState<InventoryStatus>(initial?.status ?? "owned");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [sourceName, setSourceName] = useState(initial?.sourceName ?? "");
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrl ?? "");
  const [specs, setSpecs] = useState<GearSpec[]>(
    initial?.specs ? initial.specs.map((spec) => ({ ...spec })) : [],
  );
  const [appliedCatalog, setAppliedCatalog] = useState<CatalogItem | null>(catalogItem ?? null);
  const [showDetails, setShowDetails] = useState(
    Boolean(
      initial?.brand ||
        initial?.model ||
        initial?.notes ||
        initial?.sourceUrl ||
        (initial?.specs && initial.specs.length > 0),
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const applyCatalog = (item: CatalogItem) => {
    setAppliedCatalog(item);
    setName(item.name);
    setBrand(item.brand);
    setModel(item.model);
    setCategory(item.category);
    setWeight(formatWeightInput(item.grams, unit));
    setExactGrams(item.grams > 0 ? item.grams : null);
    setSourceName(item.source.name);
    setSourceUrl(item.source.url);
    setSpecs(item.specs.map((spec) => ({ ...spec })));
    setError(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Give this item a name.");
      nameRef.current?.focus();
      return;
    }

    const grams = exactGrams !== null ? exactGrams : parseWeight(weight, unit);
    if (grams === null) {
      setError("That weight doesn't look right. Try 450, 1.2 kg, or 12 oz.");
      return;
    }

    const trimmedUrl = sourceUrl.trim();
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setError("Enter a full source link starting with http:// or https://.");
      setShowDetails(true);
      return;
    }

    const cleanSpecs = specs
      .map((spec) => ({ label: spec.label.trim(), value: spec.value.trim() }))
      .filter((spec) => spec.label && spec.value);

    onSave({
      name: trimmedName,
      brand: brand.trim() || undefined,
      model: model.trim() || undefined,
      category: category.trim() || "Uncategorised",
      grams,
      quantity,
      status,
      notes: notes.trim() || undefined,
      sourceName: sourceName.trim() || undefined,
      sourceUrl: trimmedUrl || undefined,
      specs: cleanSpecs.length > 0 ? cleanSpecs : undefined,
    });
  };

  const updateSpec = (index: number, patch: Partial<GearSpec>) => {
    setSpecs((current) =>
      current.map((spec, position) => (position === index ? { ...spec, ...patch } : spec)),
    );
  };

  return (
    <form className="form-stack" onSubmit={submit} noValidate>
      {showCatalogSearch && (
        <CatalogPicker
          unit={unit}
          selected={appliedCatalog}
          onSelect={applyCatalog}
          onClear={() => setAppliedCatalog(null)}
        />
      )}

      {appliedCatalog && (
        <div className="catalog-applied">
          <span>
            {showCatalogSearch ? "Catalogue details filled in." : "Filled from the catalogue."}
          </span>
          <a href={appliedCatalog.source.url} target="_blank" rel="noreferrer noopener">
            View source
          </a>
        </div>
      )}

      <label className="field">
        <span className="field-label">Name</span>
        <input
          ref={nameRef}
          className="input"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="e.g. Sleeping bag"
          spellCheck={false}
        />
      </label>

      <div className="form-row">
        <label className="field">
          <span className="field-label">Category</span>
          <input
            className="input"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="e.g. Sleep"
            list="gear-category-options"
            spellCheck={false}
          />
          <datalist id="gear-category-options">
            {categories.map((entry) => (
              <option key={entry} value={entry} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span className="field-label">Weight per unit</span>
          <span className="input-affix">
            <input
              value={weight}
              onChange={(event) => {
                setWeight(event.target.value);
                setExactGrams(null);
                setError(null);
              }}
              placeholder="0"
              inputMode="decimal"
              aria-label="Weight per unit"
            />
            <span className="affix">{unitSuffix(unit)}</span>
          </span>
        </label>
      </div>

      <div className="field">
        <span className="field-label">Quantity</span>
        <div className="field-inline">
          <QuantityStepper value={quantity} onChange={setQuantity} label="Gear quantity" />
          <span className="form-hint">Units you own, or plan to get.</span>
        </div>
      </div>

      <fieldset className="field-group">
        <legend className="field-label">Ownership status</legend>
        <div className="status-options">
          {INVENTORY_STATUSES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`status-option status-${entry.id}`}
              aria-pressed={status === entry.id}
              onClick={() => setStatus(entry.id as InventoryStatus)}
            >
              <span className="status-option-title">
                <span className="status-dot" aria-hidden="true" />
                {entry.label}
              </span>
              <span className="status-option-desc">{entry.description}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <button
          type="button"
          className="details-toggle"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((current) => !current)}
        >
          <span>
            More details
            <span className="details-hint"> Brand, model, notes, source, specs</span>
          </span>
          <ChevronDownIcon size={12} />
        </button>
      </div>

      {showDetails && (
        <div className="details-body">
          <div className="form-row">
            <label className="field">
              <span className="field-label">Brand</span>
              <input
                className="input"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                placeholder="e.g. Sea to Summit"
                spellCheck={false}
              />
            </label>
            <label className="field">
              <span className="field-label">Model</span>
              <input
                className="input"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                placeholder="e.g. Spark SP II"
                spellCheck={false}
              />
            </label>
          </div>

          <label className="field">
            <span className="field-label">Notes</span>
            <textarea
              className="textarea"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Fit, condition, care, or anything to remember."
              rows={3}
            />
          </label>

          <label className="field">
            <span className="field-label">Source URL</span>
            <input
              className="input"
              value={sourceUrl}
              onChange={(event) => {
                setSourceUrl(event.target.value);
                setError(null);
              }}
              placeholder="https://"
              inputMode="url"
              spellCheck={false}
            />
          </label>

          <div className="field">
            <span className="field-label">Specifications</span>
            {specs.length > 0 && (
              <div className="spec-rows">
                {specs.map((spec, index) => (
                  <div className="spec-row" key={index}>
                    <input
                      className="input"
                      value={spec.label}
                      onChange={(event) => updateSpec(index, { label: event.target.value })}
                      placeholder="Label"
                      aria-label={`Specification ${index + 1} label`}
                    />
                    <input
                      className="input"
                      value={spec.value}
                      onChange={(event) => updateSpec(index, { value: event.target.value })}
                      placeholder="Value"
                      aria-label={`Specification ${index + 1} value`}
                    />
                    <button
                      type="button"
                      className="icon-btn ghost danger"
                      aria-label={`Remove specification ${index + 1}`}
                      onClick={() =>
                        setSpecs((current) => current.filter((_, position) => position !== index))
                      }
                    >
                      <CloseIcon size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="add-inline"
              disabled={specs.length >= MAX_SPECS}
              onClick={() =>
                setSpecs((current) =>
                  current.length >= MAX_SPECS ? current : [...current, { label: "", value: "" }],
                )
              }
            >
              <PlusIcon size={13} />
              Add specification
            </button>
            {specs.length >= MAX_SPECS && (
              <p className="form-hint">
                You can keep up to {MAX_SPECS} specifications per item. Remove one to add another.
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="sheet-actions">
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
