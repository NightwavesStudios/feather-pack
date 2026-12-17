import { useMemo, useState, type FormEvent } from "react";
import type { Gear, SetupContainer, Unit } from "../types";
import { gearSubtitle } from "../lib/systems";
import { formatWeight } from "../lib/weight";
import { SearchIcon } from "./icons";
import { Sheet } from "./Sheet";
import { StatusBadge } from "./StatusBadge";

interface ContainerSheetProps {
  existingContainer?: SetupContainer;
  allGear: Gear[];
  unit: Unit;
  onSave: (container: SetupContainer) => void;
  onClose: () => void;
}

function containerScore(gear: Gear): number {
  let score = 0;
  if (gear.category.toLowerCase() === "packs") score += 6;
  if (/(backpack|pack|duffel|duffle|gear bin|storage|tote|haul|case)/i.test(`${gear.name} ${gear.category}`)) {
    score += 4;
  }
  if (gear.status === "owned") score += 2;
  return score;
}

export function ContainerSheet({
  existingContainer,
  allGear,
  unit,
  onSave,
  onClose,
}: ContainerSheetProps) {
  const [query, setQuery] = useState("");
  const [customName, setCustomName] = useState(
    existingContainer && !existingContainer.gearId ? existingContainer.name : "",
  );
  const [error, setError] = useState<string | null>(null);
  const lowered = query.trim().toLowerCase();

  const filteredGear = useMemo(
    () =>
      allGear
        .filter((entry) => {
          if (!lowered) return true;
          return `${entry.name} ${entry.brand ?? ""} ${entry.model ?? ""} ${entry.category}`
            .toLowerCase()
            .includes(lowered);
        })
        .sort((first, second) => {
          const scoreDiff = containerScore(second) - containerScore(first);
          return scoreDiff || first.name.localeCompare(second.name);
        }),
    [allGear, lowered],
  );

  const submitCustom = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) {
      setError("Type a name for the container.");
      return;
    }
    onSave({ name: trimmed });
  };

  return (
    <Sheet
      title={existingContainer ? "Change container" : "Choose a container"}
      subtitle="Pick a pack, duffel, or gear bin from My Gear, or name your own. A container is not a requirement."
      onClose={onClose}
    >
      {allGear.length > 0 ? (
        <>
          <div className="search-field">
            <SearchIcon size={15} />
            <input
              className="input"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search My Gear…"
              aria-label="Search My Gear for a container"
              spellCheck={false}
            />
          </div>
          <p className="form-hint container-hint">
            Packs, duffels and gear bins show first. Any product can be a container.
          </p>
          {filteredGear.length === 0 ? (
            <p className="pick-empty">No products match “{query.trim()}”.</p>
          ) : (
            <div className="pick-list container-list">
              {filteredGear.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="pick-row"
                  onClick={() => onSave({ name: entry.name, gearId: entry.id })}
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
      ) : (
        <p className="form-hint">My Gear has no products yet. You can still name a container below.</p>
      )}

      <form className="container-custom" onSubmit={submitCustom} noValidate>
        <label className="field">
          <span className="field-label">Or name a container</span>
          <div className="container-custom-row">
            <input
              className="input"
              value={customName}
              onChange={(event) => {
                setCustomName(event.target.value);
                setError(null);
              }}
              placeholder="e.g. Gear bin, Duffel bag"
              aria-label="Container name"
              spellCheck={false}
            />
            <button type="submit" className="btn">
              Use name
            </button>
          </div>
        </label>
        <div className="quick-chips">
          {["Backpack", "Duffel", "Gear bin"].map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              onClick={() => {
                setCustomName(name);
                setError(null);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <div className="sheet-actions">
        <button type="button" className="btn" onClick={onClose}>
          Cancel
        </button>
      </div>
    </Sheet>
  );
}
