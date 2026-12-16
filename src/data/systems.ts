/**
 * A system is a broad job made of several parts that work together, such as
 * Sleep, Clothing, or Climbing. Do not add a system for one product or gear
 * type, such as trekking poles, packs, or footwear. Those belong in My Gear
 * and can be components inside a system where needed.
 *
 * Each seed is a standard system for new libraries. suggestedConfigurations
 * are editable configuration names inside that system.
 */
interface SystemSeed {
  id: string;
  name: string;
  suggestedConfigurations: string[];
}

export const SYSTEM_SEEDS: SystemSeed[] = [
  {
    id: "sleep",
    name: "Sleep",
    suggestedConfigurations: [
      "3-season sleep system",
      "Winter sleep system",
      "Ultralight sleep system",
    ],
  },
  {
    id: "shelter",
    name: "Shelter",
    suggestedConfigurations: [
      "Backpacking tent shelter",
      "Hammock shelter",
      "Tarp shelter",
      "Winter shelter",
    ],
  },
  {
    id: "clothing",
    name: "Clothing",
    suggestedConfigurations: [
      "Summer clothing system",
      "3-season layering system",
      "Cold-weather clothing system",
      "Mountaineering clothing system",
    ],
  },
  {
    id: "cooking",
    name: "Cooking",
    suggestedConfigurations: ["Solo cooking system", "Two-person cooking system", "No-cook system"],
  },
  {
    id: "hydration",
    name: "Hydration",
    suggestedConfigurations: ["Filter and bottles", "Winter hydration"],
  },
  {
    id: "navigation",
    name: "Navigation & Electronics",
    suggestedConfigurations: ["Day hike navigation", "Offline navigation kit", "Headlamp and power"],
  },
  {
    id: "climbing",
    name: "Climbing",
    suggestedConfigurations: ["Bouldering", "Sport climbing", "Top rope", "Multipitch trad", "Via ferrata", "Glacier travel"],
  },
  {
    id: "safety",
    name: "Safety & Repair",
    suggestedConfigurations: ["Day kit", "Backcountry repair kit", "First aid kit", "Avalanche safety kit"],
  },
];

export const STANDARD_CATEGORIES: string[] = SYSTEM_SEEDS.map((seed) => seed.name);

export function seedSystemId(seedId: string): string {
  return `sys_${seedId}`;
}

export function seedForSystemId(systemId: string): SystemSeed | undefined {
  return SYSTEM_SEEDS.find((seed) => seedSystemId(seed.id) === systemId);
}

export function suggestionsForSystem(systemId: string): string[] {
  return seedForSystemId(systemId)?.suggestedConfigurations ?? [];
}
