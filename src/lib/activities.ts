import type { Activity } from "../types";

export interface ActivityOption {
  id: Activity;
  label: string;
}

export const ACTIVITIES: ActivityOption[] = [
  { id: "hiking", label: "Hiking" },
  { id: "climbing", label: "Climbing" },
  { id: "backpacking", label: "Backpacking" },
  { id: "caving", label: "Caving" },
  { id: "mountaineering", label: "Mountaineering" },
  { id: "camping", label: "Camping" },
  { id: "other", label: "Other adventure" },
];

const ACTIVITY_IDS = new Set<string>(ACTIVITIES.map((activity) => activity.id));

export function isActivity(value: unknown): value is Activity {
  return typeof value === "string" && ACTIVITY_IDS.has(value);
}

export function activityLabel(activity: Activity): string {
  return ACTIVITIES.find((entry) => entry.id === activity)?.label ?? "Other adventure";
}

/** Names for older packs that did not have an activity field. */
export function inferActivity(name: string): Activity {
  const lowered = name.toLowerCase();
  if (lowered.includes("climb") || lowered.includes("crag")) return "climbing";
  if (lowered.includes("cave") || lowered.includes("caving")) return "caving";
  if (lowered.includes("mountaineer") || lowered.includes("alpine")) return "mountaineering";
  if (lowered.includes("camp")) return "camping";
  if (lowered.includes("hike") || lowered.includes("walk")) return "hiking";
  if (lowered.includes("pack") || lowered.includes("ultralight")) return "backpacking";
  return "other";
}

export function normalizeActivities(raw: unknown): Activity[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(isActivity))];
}
