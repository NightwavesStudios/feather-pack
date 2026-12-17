import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Setup } from "../types";
import { standardActivityLabels } from "../lib/activities";
import { ChevronDownIcon } from "./icons";
import { Sheet } from "./Sheet";

interface SetupDetailsSheetProps {
  setup: Setup;
  onSave: (details: { name: string; activity: string; description?: string }) => void;
  onClose: () => void;
}

export function SetupDetailsSheet({ setup, onSave, onClose }: SetupDetailsSheetProps) {
  const [name, setName] = useState(setup.name);
  const [activity, setActivity] = useState(setup.activity);
  const [description, setDescription] = useState(setup.description ?? "");
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
    nameRef.current?.select();
  }, []);

  const activities = standardActivityLabels();
  if (!activities.includes(activity)) activities.push(activity);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give this setup a name.");
      nameRef.current?.focus();
      return;
    }
    onSave({
      name: trimmed,
      activity: activity.trim() || "Other adventure",
      description: description.trim() || undefined,
    });
  };

  return (
    <Sheet title="Edit setup details" subtitle="Name, activity, and short description." onClose={onClose}>
      <form className="form-stack" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field-label">Setup name</span>
          <input
            ref={nameRef}
            className="input"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            placeholder="e.g. Summer backpacking"
            spellCheck={false}
          />
        </label>

        <label className="field">
          <span className="field-label">Activity</span>
          <span className="select-wrap">
            <select
              className="select"
              value={activity}
              onChange={(event) => setActivity(event.target.value)}
            >
              {activities.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
            <ChevronDownIcon size={11} />
          </span>
        </label>

        <label className="field">
          <span className="field-label">Short description</span>
          <textarea
            className="textarea"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What is this setup for?"
            rows={3}
          />
        </label>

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
            Save details
          </button>
        </div>
      </form>
    </Sheet>
  );
}
