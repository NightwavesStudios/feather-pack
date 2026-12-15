import { useEffect, useRef, useState, type FormEvent } from "react";
import { Sheet } from "./Sheet";

interface NameDialogProps {
  title: string;
  subtitle?: string;
  label: string;
  initialValue?: string;
  placeholder: string;
  submitLabel: string;
  suggestions?: string[];
  onSubmit: (name: string) => void;
  onClose: () => void;
}

export function NameDialog({
  title,
  subtitle,
  label,
  initialValue,
  placeholder,
  submitLabel,
  suggestions,
  onSubmit,
  onClose,
}: NameDialogProps) {
  const [name, setName] = useState(initialValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give it a name first.");
      inputRef.current?.focus();
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <Sheet title={title} subtitle={subtitle} onClose={onClose}>
      <form className="form-stack" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field-label">{label}</span>
          <input
            ref={inputRef}
            className="input"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            placeholder={placeholder}
            spellCheck={false}
          />
        </label>

        {suggestions && suggestions.length > 0 && (
          <div className="field">
            <span className="field-label">Suggestions</span>
            <div className="quick-chips">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="chip"
                  onClick={() => {
                    setName(suggestion);
                    setError(null);
                    inputRef.current?.focus();
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="sheet-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </Sheet>
  );
}
