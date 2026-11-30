import type { PackReadiness as PackReadinessData } from "../lib/gear";
import type { Unit } from "../types";
import { formatWeight } from "../lib/weight";
import { PlusIcon } from "./icons";

interface PackReadinessProps {
  readiness: PackReadinessData;
  unit: Unit;
  onAddFromLocker: () => void;
}

export function PackReadiness({ readiness, unit, onAddFromLocker }: PackReadinessProps) {
  const ready = readiness.total > 0 && readiness.needed === 0;
  const missingNames = readiness.missing.slice(0, 4).map((entry) =>
    entry.qty > 1 ? `${entry.name} ×${entry.qty}` : entry.name,
  );
  const extraMissing = readiness.missing.length - missingNames.length;

  return (
    <section
      className={`readiness${ready ? " is-ready" : ""}`}
      aria-label="Pack gear readiness"
    >
      <div className="readiness-main">
        <div className="readiness-head">
          <span className="eyebrow">Kit readiness</span>
          <b>
            {readiness.owned}/{readiness.total} have
          </b>
        </div>
        <div
          className="readiness-bar"
          role="img"
          aria-label={`${readiness.owned} of ${readiness.total} items owned`}
        >
          <span style={{ width: `${Math.round(readiness.coverage * 100)}%` }} />
        </div>
        <p className="readiness-sub">
          {readiness.total === 0
            ? "This pack is empty. Pull gear in from your locker."
            : readiness.needed === 0
              ? "Everything in this pack is in your locker."
              : `${readiness.needed} ${readiness.needed === 1 ? "item" : "items"} still to get · ${formatWeight(
                  readiness.missingWeight,
                  unit,
                )}`}
        </p>
      </div>

      <div className="readiness-missing">
        {readiness.missing.length > 0 ? (
          <>
            <span className="eyebrow">Still to get</span>
            <p title={readiness.missing.map((entry) => entry.name).join(", ")}>
              {missingNames.join(", ")}
              {extraMissing > 0 ? ` +${extraMissing} more` : ""}
            </p>
          </>
        ) : (
          <p className="readiness-ready-note">{ready ? "Ready for adventure." : "No missing gear."}</p>
        )}
      </div>

      <button type="button" className="btn readiness-action" onClick={onAddFromLocker}>
        <PlusIcon size={14} />
        Add from locker
      </button>
    </section>
  );
}
