import { useState } from "react";
import { clampQuantity } from "../lib/factories";
import { MinusIcon, PlusIcon } from "./icons";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
}

export function QuantityStepper({ value, onChange, label }: QuantityStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(value);

  const commit = () => {
    if (draft === null) return;
    const parsed = Number.parseInt(draft, 10);
    setDraft(null);
    if (Number.isFinite(parsed)) onChange(clampQuantity(parsed));
  };

  const step = (delta: number) => {
    setDraft(null);
    onChange(clampQuantity(value + delta));
  };

  return (
    <div className="qty-stepper" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={value <= 1}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <MinusIcon size={13} />
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={shown}
        aria-label={label}
        onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, ""))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }}
      />
      <button
        type="button"
        onClick={() => step(1)}
        disabled={value >= 999}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <PlusIcon size={13} />
      </button>
    </div>
  );
}
