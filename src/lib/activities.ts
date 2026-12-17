import type { Activity } from "../types";

interface ActivityOption {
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
  { id: "bikepacking", label: "Bikepacking" },
  { id: "paddling", label: "Paddling" },
  { id: "ski-touring", label: "Ski touring" },
  { id: "other", label: "Other adventure" },
];

export function standardActivityLabels(): string[] {
  return ACTIVITIES.map((activity) => activity.label);
}
