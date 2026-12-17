import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { CatalogItem } from "../data/catalog";
import type { Gear, GearDraft, Requirement, RequirementDraft, Unit } from "../types";
import { draftFromCatalog } from "../lib/factories";
import { rankGear, type ProductContext } from "../lib/recommend";
import { gearSubtitle } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { CatalogPicker } from "./CatalogPicker";
import { GearForm } from "./GearForm";
import { QuantityStepper } from "./QuantityStepper";
import { Sheet } from "./Sheet";
import { StatusBadge } from "./StatusBadge";
import { PlusIcon, SearchIcon } from "./icons";

type PickerTab = "mine" | "catalogue" | "new";

interface PickerState {
  mode: "add" | "change";
  replaceId: string | null;
  tab: PickerTab;
}

interface RequirementSheetProps {
  mode: "create" | "edit";
  requirement?: Requirement;
  defaultCategory: string;
  initiallyPicking?: boolean;
  allGear: Gear[];
  categories: string[];
  requirementCategories: string[];
  unit: Unit;
  onSave: (draft: RequirementDraft) => void;
  onRemove?: () => void;
  onCreateProduct: (draft: GearDraft) => Gear;
  onClose: () => void;
}

export function RequirementSheet({
  mode,
  requirement,
  defaultCategory,
  initiallyPicking = false,
  allGear,
  categories,
  requirementCategories,
  unit,
  onSave,
  onRemove,
  onCreateProduct,
  onClose,
}: RequirementSheetProps) {
  const [name, setName] = useState(requirement?.name ?? "");
  const [category, setCategory] = useState(requirement?.category ?? defaultCategory);
  const [description, setDescription] = useState(requirement?.description ?? "");
  const [optional, setOptional] = useState(requirement?.optional ?? false);
  const [perishable, setPerishable] = useState(requirement?.perishable ?? false);
  const [qty, setQty] = useState(requirement?.qty ?? 1);
  const [note, setNote] = useState(requirement?.note ?? "");
  const [productIds, setProductIds] = useState<string[]>(requirement?.productIds ?? []);
  const [error, setError] = useState<string | null>(null);
  const [picker, setPicker] = useState<PickerState | null>(
    initiallyPicking ? { mode: "add", replaceId: null, tab: "mine" } : null,
  );
  const [query, setQuery] = useState("");
  const [catalogItem, setCatalogItem] = useState<CatalogItem | null>(null);
  const [catalogKey, setCatalogKey] = useState(0);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mode === "create" && !initiallyPicking) nameRef.current?.focus();
  }, [initiallyPicking, mode]);

  const gearById = useMemo(() => new Map(allGear.map((entry) => [entry.id, entry])), [allGear]);
  const assigned = useMemo(
    () =>
      productIds
        .map((id) => gearById.get(id))
        .filter((entry): entry is Gear => entry !== undefined),
    [gearById, productIds],
  );

  const recommendationContext = useMemo<ProductContext>(
    () => ({
      name: name.trim() || undefined,
      category: category.trim() || defaultCategory,
      description: description.trim() || undefined,
      note: note.trim() || undefined,
      specs: requirement?.specs,
    }),
    [category, defaultCategory, description, name, note, requirement?.specs],
  );

  const available = useMemo(() => {
    const currentIds = new Set(productIds);
    return allGear.filter((entry) => !currentIds.has(entry.id));
  }, [allGear, productIds]);

  const filteredRanked = useMemo(() => {
    const lowered = query.trim().toLowerCase();
    const matching = lowered
      ? available.filter((entry) =>
          `${entry.name} ${entry.brand ?? ""} ${entry.model ?? ""} ${entry.category} ${
            entry.notes ?? ""
          } ${entry.specs?.map((spec) => `${spec.label} ${spec.value}`).join(" ") ?? ""}`
            .toLowerCase()
            .includes(lowered),
        )
      : available;
    return rankGear(matching, recommendationContext, query);
  }, [available, query, recommendationContext]);

  const openPicker = (pickMode: PickerState["mode"], replaceId: string | null = null) => {
    setPicker({ mode: pickMode, replaceId, tab: "mine" });
    setQuery("");
    setCatalogItem(null);
  };

  const setPickerTab = (tab: PickerTab) => {
    setPicker((current) => (current ? { ...current, tab } : current));
  };

  const unlinkProduct = (gearId: string) => {
    setProductIds((current) => current.filter((id) => id !== gearId));
  };

  const applyProductChoice = (gearId: string) => {
    setProductIds((current) => {
      if (picker?.mode === "change" && picker.replaceId) {
        return Array.from(new Set(current.map((id) => (id === picker.replaceId ? gearId : id))));
      }
      return current.includes(gearId) ? current : [...current, gearId];
    });
    setPicker(null);
    setQuery("");
  };

  const handleCreateProduct = (draft: GearDraft) => {
    const gear = onCreateProduct(draft);
    setCatalogItem(null);
    applyProductChoice(gear.id);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Give this requirement a name.");
      nameRef.current?.focus();
      return;
    }
    const knownIds = new Set(allGear.map((entry) => entry.id));
    onSave({
      name: trimmedName,
      description: description.trim() || undefined,
      category: category.trim() || "Uncategorised",
      optional,
      perishable,
      qty,
      note: note.trim() || undefined,
      productIds: productIds.filter((id) => knownIds.has(id)),
    });
  };

  const requirementLabel = name.trim() || (mode === "edit" ? requirement?.name : "") || "this requirement";
  const sheetTitle = picker
    ? picker.mode === "change"
      ? "Change product"
      : "Add product"
    : mode === "edit"
      ? requirement?.name ?? "Edit requirement"
      : "Add requirement";
  const sheetSubtitle = picker
    ? `For ${requirementLabel}.`
    : mode === "edit"
      ? "Edit the requirement. Assigned products stay in My Gear."
      : "Describe what this setup needs. Assign a product now or later.";

  return (
    <Sheet title={sheetTitle} subtitle={sheetSubtitle} wide onClose={onClose}>
      {picker ? (
        <div className="product-picker">
          <div className="tabs" role="tablist" aria-label="Where to find a product">
            {(
              [
                ["mine", "My Gear"],
                ["catalogue", "Catalogue"],
                ["new", "New product"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={picker.tab === id}
                className="tab"
                onClick={() => {
                  if ((id === "new" || id === "mine") && picker.tab !== id) setCatalogItem(null);
                  setPickerTab(id);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {picker.tab === "mine" && (
            <div>
              {allGear.length === 0 ? (
                <div className="pick-empty">
                  <p>My Gear has no products yet. Search the catalogue or create a new product.</p>
                  <div className="pick-empty-actions">
                    <button type="button" className="btn primary" onClick={() => setPickerTab("catalogue")}>
                      Search catalogue
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setCatalogItem(null);
                        setPickerTab("new");
                      }}
                    >
                      Create new product
                    </button>
                  </div>
                </div>
              ) : available.length === 0 ? (
                <div className="pick-empty">
                  <p>All products in My Gear are already assigned to this requirement.</p>
                  <div className="pick-empty-actions">
                    <button type="button" className="btn primary" onClick={() => setPickerTab("catalogue")}>
                      Search catalogue
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setCatalogItem(null);
                        setPickerTab("new");
                      }}
                    >
                      Create new product
                    </button>
                  </div>
                </div>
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
                  <p className="form-hint pick-hint">
                    Closest matches for {requirementLabel} come first. Owned gear comes before items
                    to get.
                  </p>
                  {filteredRanked.length === 0 ? (
                    <p className="pick-empty">No products match “{query.trim()}”.</p>
                  ) : (
                    <div className="pick-list">
                      {filteredRanked.map(({ gear: entry, matchLabel }, index) => (
                        <button
                          key={entry.id}
                          type="button"
                          className="pick-row"
                          onClick={() => applyProductChoice(entry.id)}
                        >
                          {entry.imageUrl && (
                            <img
                              className="pick-thumb"
                              src={entry.imageUrl}
                              alt=""
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          )}
                          <span className="pick-copy">
                            <span className="pick-name">{entry.name}</span>
                            {index === 0 && matchLabel && !query.trim() && (
                              <span className="pick-match">Suggested · {matchLabel}</span>
                            )}
                            <span className="pick-sub">
                              {gearSubtitle(entry)}
                              {entry.grams > 0 ? ` · ${formatWeight(entry.grams, unit)}` : ""}
                            </span>
                          </span>
                          <StatusBadge status={entry.status} />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
              <div className="sheet-actions">
                <button type="button" className="btn" onClick={() => setPicker(null)}>
                  Back
                </button>
              </div>
            </div>
          )}

          {picker.tab === "catalogue" && (
            <div className="form-stack">
              <CatalogPicker
                unit={unit}
                selected={catalogItem}
                context={recommendationContext}
                onSelect={(item) => {
                  setCatalogItem(item);
                  setCatalogKey((current) => current + 1);
                  setPickerTab("new");
                }}
                onClear={() => setCatalogItem(null)}
              />
              <div className="sheet-actions">
                <button type="button" className="btn" onClick={() => setPicker(null)}>
                  Back
                </button>
              </div>
            </div>
          )}

          {picker.tab === "new" && (
            <GearForm
              key={catalogItem ? `${catalogItem.id}-${catalogKey}` : "blank"}
              initial={
                catalogItem
                  ? draftFromCatalog(catalogItem, "owned")
                  : { category: category.trim() || defaultCategory }
              }
              catalogItem={catalogItem}
              existingGear={allGear}
              categories={categories}
              unit={unit}
              submitLabel={catalogItem ? "Add and assign" : "Add product & assign"}
              onSave={handleCreateProduct}
              onCancel={() => {
                setCatalogItem(null);
                setPicker(null);
              }}
            />
          )}
        </div>
      ) : (
        <form className="form-stack" onSubmit={submit} noValidate>
          <section className="assign-block" aria-label="Assigned products">
            <div className="assign-head">
              <span className="field-label">Assigned products</span>
              {assigned.length > 0 && (
                <span className="assign-count">
                  {assigned.length} {assigned.length === 1 ? "product" : "products"}
                </span>
              )}
            </div>

            {assigned.length === 0 ? (
              <div className="assign-empty">
                <p>No product assigned</p>
                <button type="button" className="btn primary" onClick={() => openPicker("add")}>
                  <PlusIcon size={14} />
                  Add product
                </button>
              </div>
            ) : (
              <>
                <ul className="product-cards">
                  {assigned.map((gear) => (
                    <li className="product-card" key={gear.id}>
                      {gear.imageUrl && (
                        <img
                          className="product-thumb"
                          src={gear.imageUrl}
                          alt=""
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                      <div className="product-card-body">
                        <div className="product-card-head">
                          <strong className="product-card-name">{gear.name}</strong>
                          <StatusBadge status={gear.status} />
                        </div>
                        <dl className="product-facts">
                          {gear.brand && (
                            <div>
                              <dt>Brand</dt>
                              <dd>{gear.brand}</dd>
                            </div>
                          )}
                          {gear.model && (
                            <div>
                              <dt>Model</dt>
                              <dd>{gear.model}</dd>
                            </div>
                          )}
                          <div>
                            <dt>Weight</dt>
                            <dd>
                              {gear.grams > 0 ? formatWeight(gear.grams, unit) : "Not listed"}
                              {gear.grams > 0 && (
                                <span
                                  className={`origin-tag${gear.weightSource === "source" ? " in" : ""}`}
                                >
                                  {gear.weightSource === "source" ? "From source" : "Your entry"}
                                </span>
                              )}
                            </dd>
                          </div>
                        </dl>
                        {gear.specs && gear.specs.length > 0 && (
                          <dl className="product-specs">
                            {gear.specs.map((spec, index) => (
                              <div key={`${spec.label}-${index}`}>
                                <dt>
                                  {spec.label}
                                  <span
                                    className={`origin-tag${spec.origin === "source" ? " in" : ""}`}
                                  >
                                    {spec.origin === "source" ? "Source" : "Yours"}
                                  </span>
                                </dt>
                                <dd>{spec.value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                        {gear.sourceUrl && (
                          <a
                            className="product-source"
                            href={gear.sourceUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                          >
                            Source: {gear.sourceName ?? "product page"}
                          </a>
                        )}
                        {gear.notes && <p className="product-notes">{gear.notes}</p>}
                        <div className="product-card-actions">
                          <button
                            type="button"
                            className="btn small"
                            onClick={() => openPicker("change", gear.id)}
                          >
                            Change product
                          </button>
                          <button
                            type="button"
                            className="btn small ghost-danger"
                            onClick={() => unlinkProduct(gear.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <button type="button" className="add-inline" onClick={() => openPicker("add")}>
                  <PlusIcon size={13} />
                  Add another product
                </button>
              </>
            )}
            <p className="form-hint">Products stay in My Gear and can be used in other setups too.</p>
          </section>

          <section className="requirement-fields form-stack">
            <div className="field">
              <label className="field-label" htmlFor="requirement-name">
                Requirement name
              </label>
              <input
                id="requirement-name"
                ref={nameRef}
                className="input"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setError(null);
                }}
                placeholder="e.g. Sleeping bag, Tent, Water filter"
                spellCheck={false}
              />
              <span className="form-hint">The equipment role, not a product name.</span>
            </div>

            <div className="form-row">
              <div className="field">
                <label className="field-label" htmlFor="requirement-category">
                  Category
                </label>
                <input
                  id="requirement-category"
                  className="input"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  placeholder="e.g. Sleep, Shelter, General"
                  list="requirement-category-options"
                  spellCheck={false}
                />
                <datalist id="requirement-category-options">
                  {requirementCategories.map((entry) => (
                    <option key={entry} value={entry} />
                  ))}
                </datalist>
              </div>
              <div className="field">
                <span className="field-label">Quantity needed</span>
                <QuantityStepper value={qty} onChange={setQty} label="Required quantity" />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="requirement-description">
                Description
              </label>
              <textarea
                id="requirement-description"
                className="textarea"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What this equipment is for in the setup."
                rows={2}
              />
            </div>

            <div className="field">
              <span className="field-label">Need level</span>
              <div className="segmented" role="group" aria-label="Need level">
                <button type="button" aria-pressed={!optional} onClick={() => setOptional(false)}>
                  Required
                </button>
                <button type="button" aria-pressed={optional} onClick={() => setOptional(true)}>
                  Optional
                </button>
              </div>
              <span className="form-hint">Optional items do not count as missing equipment.</span>
            </div>

            <div className="field">
              <span className="field-label">Perishable</span>
              <div className="segmented" role="group" aria-label="Perishable item">
                <button type="button" aria-pressed={!perishable} onClick={() => setPerishable(false)}>
                  No
                </button>
                <button type="button" aria-pressed={perishable} onClick={() => setPerishable(true)}>
                  Yes
                </button>
              </div>
              <span className="form-hint">
                Perishable and consumable items run out or expire. Restock or replace them before
                each trip.
              </span>
            </div>

            {requirement?.specs && requirement.specs.length > 0 && (
              <div className="field">
                <span className="field-label">Suggested criteria</span>
                <div className="criteria-chips">
                  {requirement.specs.map((spec, index) => (
                    <span className="criteria-chip" key={`${spec.label}-${index}`}>
                      <b>{spec.label}</b> {spec.value}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="field">
              <label className="field-label" htmlFor="requirement-note">
                Note for this setup
              </label>
              <textarea
                id="requirement-note"
                className="textarea"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="e.g. Use the light pillow for summer trips."
                rows={2}
              />
            </div>
          </section>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="sheet-actions">
            {mode === "edit" && onRemove && (
              <button type="button" className="btn ghost-danger spacer" onClick={onRemove}>
                Remove requirement
              </button>
            )}
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn primary">
              {mode === "edit" ? "Save changes" : "Add requirement"}
            </button>
          </div>
        </form>
      )}
    </Sheet>
  );
}
