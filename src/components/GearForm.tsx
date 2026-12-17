import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { CatalogItem } from "../data/catalog";
import type { Gear, GearDraft, GearSpec, InventoryStatus, SourceOrigin, Unit } from "../types";
import { findPossibleMatches } from "../lib/duplicates";
import { INVENTORY_STATUSES } from "../lib/systems";
import { formatWeightInput, parseWeight, unitSuffix } from "../lib/weight";
import { CatalogPicker } from "./CatalogPicker";
import { QuantityStepper } from "./QuantityStepper";
import { ChevronDownIcon, CloseIcon, PlusIcon } from "./icons";

const MAX_SPECS = 12;

interface GearFormProps {
  initial?: Partial<GearDraft>;
  catalogItem?: CatalogItem | null;
  existingGear?: Gear[];
  editingId?: string;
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
  existingGear,
  editingId,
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
  const [weightSource, setWeightSource] = useState<SourceOrigin>(
    initial?.weightSource ?? (initial?.sourceUrl && initial?.grams ? "source" : "user"),
  );
  const [quantity, setQuantity] = useState(initial?.quantity ?? 1);
  const [status, setStatus] = useState<InventoryStatus>(initial?.status ?? "owned");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [sourceName, setSourceName] = useState(initial?.sourceName ?? "");
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrl ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [imageBroken, setImageBroken] = useState(false);
  const [specs, setSpecs] = useState<GearSpec[]>(
    initial?.specs
      ? initial.specs.map((spec) => ({
          ...spec,
          origin: spec.origin === "source" ? "source" : "user",
        }))
      : [],
  );
  const [appliedCatalog, setAppliedCatalog] = useState<CatalogItem | null>(catalogItem ?? null);
  const [showDetails, setShowDetails] = useState(
    Boolean(initial?.notes || initial?.sourceUrl || initial?.imageUrl || (initial?.specs && initial.specs.length > 0)),
  );
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const possibleMatches = useMemo(
    () =>
      findPossibleMatches({ name, brand, model, sourceUrl }, existingGear ?? [], editingId),
    [brand, editingId, existingGear, model, name, sourceUrl],
  );

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const applyCatalog = (item: CatalogItem) => {
    setAppliedCatalog(item);
    setName(item.name);
    setBrand(item.brand);
    setModel(item.model);
    setCategory(item.category);
    setWeight(item.grams > 0 ? formatWeightInput(item.grams, unit) : "");
    setExactGrams(item.grams > 0 ? item.grams : null);
    setWeightSource(item.grams > 0 ? "source" : "user");
    setSourceName(item.source.name);
    setSourceUrl(item.source.url);
    setSpecs(item.specs.map((spec) => ({ ...spec, origin: "source" as const })));
    setShowDetails(item.specs.length > 0);
    setError(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Give this product a name.");
      nameRef.current?.focus();
      return;
    }

    const grams = exactGrams !== null ? exactGrams : parseWeight(weight, unit);
    if (grams === null) {
      setError("That weight doesn't look right. Try 450, 1.2 kg, or 12 oz.");
      return;
    }

    const trimmedSource = sourceUrl.trim();
    if (trimmedSource && !/^https?:\/\//i.test(trimmedSource)) {
      setError("Enter a full source link starting with http:// or https://.");
      setShowDetails(true);
      return;
    }

    const trimmedImage = imageUrl.trim();
    if (trimmedImage && !/^https?:\/\//i.test(trimmedImage)) {
      setError("Enter a full image link starting with http:// or https://.");
      setShowDetails(true);
      return;
    }

    const cleanSpecs = specs
      .map((spec) => ({
        label: spec.label.trim(),
        value: spec.value.trim(),
        origin: spec.origin === "source" ? ("source" as const) : ("user" as const),
      }))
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
      sourceUrl: trimmedSource || undefined,
      specs: cleanSpecs.length > 0 ? cleanSpecs : undefined,
      imageUrl: trimmedImage || undefined,
      weightSource: grams > 0 ? weightSource : "user",
    });
  };

  const updateSpec = (index: number, patch: Partial<GearSpec>) => {
    setSpecs((current) =>
      current.map((spec, position) =>
        position === index ? { ...spec, ...patch, origin: "user" } : spec,
      ),
    );
  };

  const showImagePreview = /^https?:\/\//i.test(imageUrl.trim()) && !imageBroken;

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
        <span className="field-label">Product name</span>
        <input
          ref={nameRef}
          className="input"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="e.g. NEMO Fillo Elite"
          spellCheck={false}
        />
      </label>

      {possibleMatches.length > 0 && (
        <div className="duplicate-inline" role="status">
          <strong>Already in My Gear</strong>
          <p>
            This looks like{" "}
            {possibleMatches
              .slice(0, 2)
              .map((entry) => `“${entry.name}”`)
              .join(" and ")}
            {possibleMatches.length > 2 ? ` and ${possibleMatches.length - 2} more` : ""}.
            Add it only if it is a different product. If it is the same, merge the records from the
            duplicate warning in My Gear.
          </p>
        </div>
      )}

      <div className="form-row">
        <label className="field">
          <span className="field-label">Brand</span>
          <input
            className="input"
            value={brand}
            onChange={(event) => setBrand(event.target.value)}
            placeholder="e.g. NEMO"
            spellCheck={false}
          />
        </label>
        <label className="field">
          <span className="field-label">Model</span>
          <input
            className="input"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            placeholder="e.g. Fillo Elite"
            spellCheck={false}
          />
        </label>
      </div>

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
        <div className="field">
          <label className="field-label" htmlFor="gear-weight">
            Weight per unit
          </label>
          <span className="input-affix">
            <input
              id="gear-weight"
              value={weight}
              onChange={(event) => {
                setWeight(event.target.value);
                setExactGrams(null);
                setWeightSource("user");
                setError(null);
              }}
              placeholder="0"
              inputMode="decimal"
              aria-label="Weight per unit"
            />
            <span className="affix">{unitSuffix(unit)}</span>
          </span>
          {weightSource === "source" && (
            <span className="form-hint">Listed at source. Edit it to mark your own value.</span>
          )}
        </div>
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
            <span className="details-hint"> Notes, source, image, specs</span>
          </span>
          <ChevronDownIcon size={12} />
        </button>
      </div>

      {showDetails && (
        <div className="details-body">
          <label className="field">
            <span className="field-label">Notes</span>
            <textarea
              className="textarea"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Fit, condition, care, or anything to remember."
              rows={2}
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

          <label className="field">
            <span className="field-label">Product image URL (optional)</span>
            <input
              className="input"
              value={imageUrl}
              onChange={(event) => {
                setImageUrl(event.target.value);
                setImageBroken(false);
                setError(null);
              }}
              placeholder="https://"
              inputMode="url"
              spellCheck={false}
            />
          </label>
          {showImagePreview && (
            <img
              className="image-preview"
              src={imageUrl.trim()}
              alt="Product preview"
              onError={() => setImageBroken(true)}
            />
          )}

          <div className="field">
            <span className="field-label">Specifications</span>
            {specs.length > 0 && (
              <>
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
                      <span className={`spec-origin${spec.origin === "source" ? " is-source" : ""}`}>
                        {spec.origin === "source" ? "Source" : "Yours"}
                      </span>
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
                <span className="form-hint">
                  Source means listed by the product source. Anything you edit or add is marked Yours.
                </span>
              </>
            )}
            <button
              type="button"
              className="add-inline"
              disabled={specs.length >= MAX_SPECS}
              onClick={() =>
                setSpecs((current) =>
                  current.length >= MAX_SPECS
                    ? current
                    : [...current, { label: "", value: "", origin: "user" }],
                )
              }
            >
              <PlusIcon size={13} />
              Add specification
            </button>
            {specs.length >= MAX_SPECS && (
              <p className="form-hint">
                You can keep up to {MAX_SPECS} specifications per product. Remove one to add another.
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
