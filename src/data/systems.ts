/**
 * Legacy system groups and standard requirement categories.
 *
 * The app now uses personal setups, not systems. These groups remain because
 * suggested starting templates still refer to them, and requirement categories
 * use the same names for sorting and suggestions.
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
