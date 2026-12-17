import { useMemo } from "react";
import type { SystemTemplate } from "../data/templates";
import { TEMPLATES } from "../data/templates";
import { ACTIVITIES, activityLabelForTemplate } from "../lib/activities";
import { templateCounts } from "../lib/systems";
import { PlusIcon } from "./icons";

interface DiscoverViewProps {
  onUseTemplate: (template: SystemTemplate) => void;
  onCreateForActivity: (activity: string) => void;
}

export function DiscoverView({ onUseTemplate, onCreateForActivity }: DiscoverViewProps) {
  const startsByActivity = useMemo(() => {
    const map = new Map<string, SystemTemplate[]>();
    for (const template of TEMPLATES) {
      const label = activityLabelForTemplate(template);
      const list = map.get(label) ?? [];
      list.push(template);
      map.set(label, list);
    }
    return map;
  }, []);

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>Discover</h1>
          <p className="page-lede">
            See what each outdoor activity needs. Use a suggested starting point to make a setup,
            or start from scratch with your own list.
          </p>
        </div>
      </header>

      <div className="discover-grid">
        {ACTIVITIES.map((activity) => {
          const templates = startsByActivity.get(activity.label) ?? [];
          return (
            <article className="discover-card" key={activity.id}>
              <div className="discover-head">
                <h2>{activity.label}</h2>
                {templates.length > 0 && (
                  <span className="discover-count">
                    {templates.length} {templates.length === 1 ? "starting point" : "starting points"}
                  </span>
                )}
              </div>
              <p className="discover-desc">{activity.description}</p>

              <div className="discover-needs">
                <h3>What you need</h3>
                <ul>
                  {activity.needs.map((need) => (
                    <li key={need}>{need}</li>
                  ))}
                </ul>
              </div>

              {templates.length > 0 && (
                <div className="discover-starts">
                  <h3>Suggested starting points</h3>
                  <div className="discover-start-list">
                    {templates.slice(0, 3).map((template) => {
                      const counts = templateCounts(template);
                      return (
                        <button
                          key={template.id}
                          type="button"
                          className="discover-start"
                          onClick={() => onUseTemplate(template)}
                        >
                          <span className="discover-start-copy">
                            <strong>{template.name}</strong>
                            <span>{template.description}</span>
                          </span>
                          <span className="discover-start-meta">
                            {counts.total} {counts.total === 1 ? "item" : "items"}
                            <PlusIcon size={13} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {templates.length > 3 && (
                    <p className="form-hint">
                      More starting points are in Create a setup.
                    </p>
                  )}
                </div>
              )}

              <div className="discover-actions">
                <button
                  type="button"
                  className="btn small"
                  onClick={() => onCreateForActivity(activity.label)}
                >
                  <PlusIcon size={13} />
                  Start from scratch
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
