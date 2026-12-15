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
