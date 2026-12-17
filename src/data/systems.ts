/**
 * Legacy system groups and standard requirement categories.
 *
 * Setups no longer use systems. These names remain to order requirement
 * categories in My Gear and My Setups, and to map old version 4 libraries
 * (which stored systems) to an activity during upgrade.
 */
interface SystemSeed {
  id: string;
  name: string;
}

export const SYSTEM_SEEDS: SystemSeed[] = [
  { id: "sleep", name: "Sleep" },
  { id: "shelter", name: "Shelter" },
  { id: "clothing", name: "Clothing" },
  { id: "cooking", name: "Cooking" },
  { id: "hydration", name: "Hydration" },
  { id: "navigation", name: "Navigation & Electronics" },
  { id: "climbing", name: "Climbing" },
  { id: "safety", name: "Safety & Repair" },
];

export const STANDARD_CATEGORIES: string[] = SYSTEM_SEEDS.map((seed) => seed.name);
