import { useMemo } from "react";
import type { StartingPoint } from "../data/startingPoints";
import { STARTING_POINTS } from "../data/startingPoints";
import { ACTIVITIES } from "../lib/activities";
import { startingPointCounts } from "../lib/systems";
import { PlusIcon } from "./icons";

interface DiscoverViewProps {
  onUseStartingPoint: (startingPoint: StartingPoint) => void;
  onCreateForActivity: (activity: string) => void;
}

export function DiscoverView({ onUseStartingPoint, onCreateForActivity }: DiscoverViewProps) {
  const startsByActivity = useMemo(() => {
    const map = new Map<string, StartingPoint[]>();
    for (const startingPoint of STARTING_POINTS) {
      const list = map.get(startingPoint.activity) ?? [];
      list.push(startingPoint);
      map.set(startingPoint.activity, list);
    }
    return map;
  }, []);

  return (
    <div>
      <header className="page-head">
        <div className="page-title-block">
          <h1>Discover</h1>
          <p className="page-lede">
            See what each outdoor activity needs. Use a suggested starting point to make a
            complete setup, or start from scratch with your own list.
          </p>
        </div>
      </header>

      <div className="discover-grid">
        {ACTIVITIES.map((activity) => {
          const startingPoints = startsByActivity.get(activity.label) ?? [];
          return (
            <article className="discover-card" key={activity.id}>
              <div className="discover-head">
                <h2>{activity.label}</h2>
                {startingPoints.length > 0 && (
                  <span className="discover-count">
                    {startingPoints.length}{" "}
                    {startingPoints.length === 1 ? "starting point" : "starting points"}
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

              {startingPoints.length > 0 && (
                <div className="discover-starts">
                  <h3>Suggested starting points</h3>
                  <div className="discover-start-list">
                    {startingPoints.map((startingPoint) => {
                      const counts = startingPointCounts(startingPoint);
                      return (
                        <button
                          key={startingPoint.id}
                          type="button"
                          className="discover-start"
                          onClick={() => onUseStartingPoint(startingPoint)}
                        >
                          <span className="discover-start-copy">
                            <strong>{startingPoint.name}</strong>
                            <span>{startingPoint.description}</span>
                          </span>
                          <span className="discover-start-meta">
                            {counts.total} {counts.total === 1 ? "item" : "items"}
                            <PlusIcon size={13} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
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
