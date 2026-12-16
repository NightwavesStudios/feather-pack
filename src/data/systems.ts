/**
 * A system is a broad job made of several parts that work together, such as
 * Sleep, Clothing, or Climbing. Do not add a system for one product or gear
 * type, such as trekking poles. Those belong in My Gear and can be components
 * inside a system template where needed.
 *
 * Each seed is a standard system. suggestedConfigurations are editable
 * configuration names inside that system.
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
      "Summer sleep system",
      "3-season sleep system",
      "Winter sleep system",
      "Ultralight sleep system",
    ],
  },
  {
    id: "shelter",
    name: "Shelter",
    suggestedConfigurations: [
      "Backpacking tent",
      "Hammock camping",
      "Tarp camping",
      "Winter shelter",
      "Lightweight shelter",
    ],
  },
  {
    id: "clothing",
    name: "Clothing",
    suggestedConfigurations: [
      "Summer clothing",
      "3-season clothing",
      "Cold-weather clothing",
      "Mountaineering clothing",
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
    suggestedConfigurations: ["Filter and bottles", "Water bladder setup", "Winter hydration"],
  },
  {
    id: "navigation",
    name: "Navigation & Electronics",
    suggestedConfigurations: ["Day hike navigation", "Offline navigation kit", "Headlamp and power"],
  },
  {
    id: "climbing",
    name: "Climbing",
    suggestedConfigurations: ["Bouldering", "Sport climbing", "Top rope", "Multipitch", "Via ferrata", "Glacier travel"],
  },
  {
    id: "safety",
    name: "Safety & Repair",
    suggestedConfigurations: ["Day kit", "Backcountry repair kit", "First aid kit", "Avalanche safety kit"],
  },
  {
    id: "comfort",
    name: "Personal & Comfort",
    suggestedConfigurations: ["Camp comfort", "Personal care", "Ultralight comfort"],
  },
  {
    id: "packs",
    name: "Packs & Carry",
    suggestedConfigurations: ["Daypack", "Multi-day backpacking pack", "Ultralight backpacking pack", "Crag pack"],
  },
  {
    id: "footwear",
    name: "Footwear",
    suggestedConfigurations: ["Trail runners", "Hiking boots", "Mountaineering boots", "Camp shoes"],
  },
];

export const STANDARD_CATEGORIES: string[] = SYSTEM_SEEDS.map((seed) => seed.name);

export function seedSystemId(seedId: string): string {
  return `sys_${seedId}`;
}

function seedForSystemId(systemId: string): SystemSeed | undefined {
  return SYSTEM_SEEDS.find((seed) => seedSystemId(seed.id) === systemId);
}

export function suggestionsForSystem(systemId: string): string[] {
  return seedForSystemId(systemId)?.suggestedConfigurations ?? [];
}
