import { useMemo, useState, type FormEvent } from "react";
import type { SetupDraft } from "../types";
import type { StartingPoint } from "../data/startingPoints";
import { STARTING_POINTS } from "../data/startingPoints";
import { standardActivityLabels } from "../lib/activities";
import { startingPointCounts } from "../lib/systems";
import { ChevronDownIcon, ChevronRightIcon, CopyIcon, PlusIcon, GridIcon } from "./icons";
import { Sheet } from "./Sheet";

export type SetupCreatorStep = "choose" | "suggested" | "scratch" | "duplicate";

interface CreateSetupSheetProps {
  setupCount: number;
  setupOptions?: Array<{ id: string; name: string; activity: string; description?: string; requirementCount: number }>;
  initialStep?: SetupCreatorStep;
  initialActivity?: string;
  onUseStartingPoint: (startingPoint: StartingPoint) => void;
  onCreateScratch: (draft: SetupDraft) => void;
  onDuplicateSetup: (setupId: string) => void;
  onClose: () => void;
}

const STEP_COPY: Record<SetupCreatorStep, { title: string; subtitle: string }> = {
  choose: {
    title: "Create a setup",
    subtitle: "Start from a suggested setup, start empty, or copy a setup you already have.",
  },
  suggested: {
    title: "Suggested starting points",
    subtitle: "Pick a complete ready-made setup. You can edit every requirement after.",
  },
  scratch: {
    title: "Start from scratch",
    subtitle: "Give the setup a name and choose its activity.",
  },
  duplicate: {
    title: "Duplicate a setup",
    subtitle: "Copy a setup and adjust it. Products stay shared in My Gear.",
  },
};

export function CreateSetupSheet({
  setupCount,
  setupOptions = [],
  initialStep,
  initialActivity,
  onUseStartingPoint,
  onCreateScratch,
  onDuplicateSetup,
  onClose,
}: CreateSetupSheetProps) {
  const [step, setStep] = useState<SetupCreatorStep>(initialStep ?? (initialActivity ? "scratch" : "choose"));
  const [name, setName] = useState("");
  const [activity, setActivity] = useState(initialActivity ?? "Backpacking");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  const startsByActivity = useMemo(() => {
    const order = standardActivityLabels();
    const map = new Map<string, StartingPoint[]>();
    for (const startingPoint of STARTING_POINTS) {
      const list = map.get(startingPoint.activity) ?? [];
      list.push(startingPoint);
      map.set(startingPoint.activity, list);
    }
    const labels = [...map.keys()].sort((first, second) => {
      const firstIndex = order.indexOf(first);
      const secondIndex = order.indexOf(second);
      return (
        (firstIndex === -1 ? 99 : firstIndex) - (secondIndex === -1 ? 99 : secondIndex) ||
        first.localeCompare(second)
      );
    });
    return labels.map((label) => [label, map.get(label)!] as const);
  }, []);

  const activityOptions = standardActivityLabels();
  if (!activityOptions.includes(activity)) activityOptions.push(activity);

  const submitScratch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give this setup a name.");
      return;
    }
    onCreateScratch({
      name: trimmed,
      activity: activity.trim() || "Other adventure",
      description: description.trim() || undefined,
    });
  };

  const copy = STEP_COPY[step];

  return (
    <Sheet title={copy.title} subtitle={copy.subtitle} wide={step === "suggested"} onClose={onClose}>
      {step === "choose" && (
        <div className="setup-method-list">
          <button type="button" className="setup-method" onClick={() => setStep("suggested")}>
            <span className="setup-method-icon">
              <GridIcon size={18} />
            </span>
            <span className="setup-method-copy">
              <strong>Suggested starting point</strong>
              <span>Start with a complete list of equipment for an activity.</span>
            </span>
            <ChevronRightIcon size={15} />
          </button>
          <button type="button" className="setup-method" onClick={() => setStep("scratch")}>
            <span className="setup-method-icon">
              <PlusIcon size={18} />
            </span>
            <span className="setup-method-copy">
              <strong>Start from scratch</strong>
              <span>Begin with an empty list and add your own requirements.</span>
            </span>
            <ChevronRightIcon size={15} />
          </button>
          {setupCount > 0 && (
            <button type="button" className="setup-method" onClick={() => setStep("duplicate")}>
              <span className="setup-method-icon">
                <CopyIcon size={18} />
              </span>
              <span className="setup-method-copy">
                <strong>Duplicate an existing setup</strong>
                <span>Copy a setup you use, such as summer for winter trips.</span>
              </span>
              <ChevronRightIcon size={15} />
            </button>
          )}
        </div>
      )}

      {step === "suggested" && (
        <>
          <div className="start-groups">
            {startsByActivity.map(([activityLabel, startingPoints]) => (
              <section className="start-group" key={activityLabel}>
                <h3>{activityLabel}</h3>
                <div className="start-list">
                  {startingPoints.map((startingPoint) => {
                    const counts = startingPointCounts(startingPoint);
                    return (
                      <button
                        key={startingPoint.id}
                        type="button"
                        className="start-row"
                        onClick={() => onUseStartingPoint(startingPoint)}
                      >
                        <span className="start-copy">
                          <strong>{startingPoint.name}</strong>
                          <span>{startingPoint.description}</span>
                        </span>
                        <span className="start-meta">
                          {counts.required} required
                          {counts.optional > 0 ? ` · ${counts.optional} optional` : ""}
                          <ChevronRightIcon size={13} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
          <div className="sheet-actions">
            <button type="button" className="btn" onClick={() => setStep("choose")}>
              Back
            </button>
          </div>
        </>
      )}

      {step === "scratch" && (
        <form className="form-stack" onSubmit={submitScratch} noValidate>
          <label className="field">
            <span className="field-label">Setup name</span>
            <input
              className="input"
              autoFocus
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
                {activityOptions.map((label) => (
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
            <button
              type="button"
              className="btn"
              onClick={() => (initialActivity ? onClose() : setStep("choose"))}
            >
              Back
            </button>
            <button type="submit" className="btn primary">
              Create setup
            </button>
          </div>
        </form>
      )}

      {step === "duplicate" && (
        <>
          {setupOptions.length === 0 ? (
            <p className="pick-empty">No setups to copy yet.</p>
          ) : (
            <div className="start-list">
              {setupOptions.map((setup) => (
                <button
                  key={setup.id}
                  type="button"
                  className="start-row"
                  onClick={() => onDuplicateSetup(setup.id)}
                >
                  <span className="start-copy">
                    <strong>{setup.name}</strong>
                    <span>
                      {setup.activity}
                      {setup.description ? ` · ${setup.description}` : ""}
                    </span>
                  </span>
                  <span className="start-meta">
                    {setup.requirementCount}{" "}
                    {setup.requirementCount === 1 ? "requirement" : "requirements"}
                    <CopyIcon size={13} />
                  </span>
                </button>
              ))}
            </div>
          )}
          <div className="sheet-actions">
            <button type="button" className="btn" onClick={() => setStep("choose")}>
              Back
            </button>
          </div>
        </>
      )}
    </Sheet>
  );
}
