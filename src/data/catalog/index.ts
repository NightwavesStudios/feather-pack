import { ACTIVITIES } from "../../lib/activities";
import { HIKELAB_CARE_TOOLS_STORAGE_ITEMS } from "./hikelab-care-tools-storage";
import { HIKELAB_PACKS_KITCHEN_WATER_ITEMS } from "./hikelab-packs-kitchen-water";
import { HIKELAB_SHELTER_ITEMS } from "./hikelab-shelter";
import { HIKELAB_SLEEP_ITEMS } from "./hikelab-sleep";
import { CURATED_CLIMBING_MOUNTAINEERING_ITEMS } from "./curated-climbing-mountaineering";
import { CURATED_EVERYDAY_CARRY_SLEEP_SHELTER_ITEMS } from "./curated-everyday-carry-sleep-shelter";
import { CURATED_EVERYDAY_CLIMBING_CLOTHING_ITEMS } from "./curated-everyday-climbing-clothing";
import { CURATED_EVERYDAY_KITCHEN_COMFORT_ESSENTIALS_ITEMS } from "./curated-everyday-kitchen-comfort-essentials";
import { CURATED_WATER_PACKS_COMFORT_ITEMS } from "./curated-water-packs-comfort";
import { HIKELOAD_ITEMS } from "./hikeload";
import { REI_CLIMBING_ALPINE_PACKS_ITEMS } from "./rei-climbing-alpine-packs";
import { REI_CLIMBING_HARDWARE_ITEMS } from "./rei-climbing-hardware";
import { REI_CLIMBING_ROPES_PROTECTION_ITEMS } from "./rei-climbing-ropes-protection";
import { REI_CLIMBING_SHOES_ITEMS } from "./rei-climbing-shoes";
import { REI_CLIMBING_SOFTGOODS_ITEMS } from "./rei-climbing-softgoods";
import { SPECIALTY_ITEMS } from "./specialty";
import { HARVESTED_ITEMS } from "./harvested";
import type { CatalogItem } from "./types";

export type { CatalogItem } from "./types";

const CATALOG: CatalogItem[] = [
  ...HIKELOAD_ITEMS,
  ...HIKELAB_SLEEP_ITEMS,
  ...HIKELAB_SHELTER_ITEMS,
  ...HIKELAB_PACKS_KITCHEN_WATER_ITEMS,
  ...HIKELAB_CARE_TOOLS_STORAGE_ITEMS,
  ...CURATED_WATER_PACKS_COMFORT_ITEMS,
  ...CURATED_CLIMBING_MOUNTAINEERING_ITEMS,
  ...CURATED_EVERYDAY_CARRY_SLEEP_SHELTER_ITEMS,
  ...CURATED_EVERYDAY_CLIMBING_CLOTHING_ITEMS,
  ...CURATED_EVERYDAY_KITCHEN_COMFORT_ESSENTIALS_ITEMS,
  ...REI_CLIMBING_SOFTGOODS_ITEMS,
  ...REI_CLIMBING_HARDWARE_ITEMS,
  ...REI_CLIMBING_ROPES_PROTECTION_ITEMS,
  ...REI_CLIMBING_SHOES_ITEMS,
  ...REI_CLIMBING_ALPINE_PACKS_ITEMS,
  ...SPECIALTY_ITEMS,
  ...HARVESTED_ITEMS,
];

export const CATALOG_COUNT = CATALOG.length;

export const CATALOG_POPULAR_SEARCHES = [
  "tent",
  "sleeping pad",
  "backpack",
  "stove",
  "headlamp",
  "harness",
  "climbing shoes",
];

interface SearchEntry {
  item: CatalogItem;
  haystack: string;
  nameKey: string;
  brandKey: string;
  categoryKey: string;
}

const SEARCH_INDEX: SearchEntry[] = CATALOG.map((item) => ({
  item,
  haystack: [
    item.name,
    item.brand,
    item.model,
    item.category,
    ...item.activities.map((activity) => ACTIVITIES.find((entry) => entry.id === activity)?.label ?? activity),
    ...item.specs.flatMap((spec) => [spec.label, spec.value]),
  ]
    .join(" ")
    .toLowerCase(),
  nameKey: item.name.toLowerCase(),
  brandKey: item.brand.toLowerCase(),
  categoryKey: item.category.toLowerCase(),
}));

function tokensFor(query: string): string[] {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function matches(entry: SearchEntry, tokens: string[]): boolean {
  return tokens.every((token) => entry.haystack.includes(token));
}

export function searchCatalog(query: string, limit = 10): CatalogItem[] {
  const normalized = query.trim().toLowerCase();
  const tokens = tokensFor(normalized);
  if (tokens.length === 0) return [];

  const scored: Array<{ item: CatalogItem; score: number }> = [];
  for (const entry of SEARCH_INDEX) {
    if (!matches(entry, tokens)) continue;

    let score = 0;
    if (entry.nameKey.startsWith(normalized)) score += 120;
    if (entry.nameKey.includes(normalized)) score += 55;
    if (entry.brandKey.startsWith(normalized)) score += 40;
    if (entry.categoryKey === normalized) score += 30;
    for (const token of tokens) {
      if (entry.nameKey.startsWith(token)) score += 12;
      if (entry.brandKey.startsWith(token)) score += 8;
      if (entry.categoryKey.startsWith(token)) score += 5;
    }
    if (entry.item.source.name !== "HikeLoad") score += 3;
    scored.push({ item: entry.item, score });
  }

  scored.sort(
    (first, second) =>
      second.score - first.score ||
      first.item.name.localeCompare(second.item.name) ||
      first.item.grams - second.item.grams,
  );

  return scored.slice(0, Math.max(1, limit)).map((entry) => entry.item);
}

/** Number of items matching a query without applying the result limit. */
export function countCatalogMatches(query: string): number {
  const tokens = tokensFor(query);
  if (tokens.length === 0) return 0;
  return SEARCH_INDEX.filter((entry) => matches(entry, tokens)).length;
}
