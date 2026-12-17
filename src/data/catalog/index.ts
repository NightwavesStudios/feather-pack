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

export interface CatalogSearchContext {
  name?: string;
  category?: string;
  description?: string;
  note?: string;
  specs?: Array<{ label: string; value: string }>;
}

const CATEGORY_SEARCH_RULES: Array<{ keywords: string[]; searches: string[] }> = [
  {
    keywords: ["sleep"],
    searches: ["sleeping bag", "sleeping pad", "pillow", "quilt", "sleeping bag liner"],
  },
  {
    keywords: ["shelter", "tent", "tarp", "hammock"],
    searches: ["tent", "tarp", "tent stakes", "sleeping pad", "hammock"],
  },
  {
    keywords: ["cloth", "apparel", "wear"],
    searches: ["fleece", "jacket", "base layer", "socks", "gloves", "beanie"],
  },
  {
    keywords: ["cook", "kitchen", "food"],
    searches: ["stove", "pot", "spork", "windscreen", "mug"],
  },
  {
    keywords: ["hydrat", "water", "filter"],
    searches: ["water filter", "water bottle", "hydration bladder", "water bag"],
  },
  {
    keywords: ["navig", "electronic", "light", "power", "gps"],
    searches: ["headlamp", "compass", "power bank", "gps watch", "map"],
  },
  {
    keywords: ["climb", "mountaineer", "alpine"],
    searches: ["harness", "carabiner", "rope", "climbing shoes", "belay device"],
  },
  {
    keywords: ["safety", "repair", "first aid", "emergency", "medical"],
    searches: ["first aid kit", "headlamp", "repair kit", "emergency blanket", "whistle"],
  },
  {
    keywords: ["pack", "carry", "storage", "bag"],
    searches: ["backpack", "stuff sack", "dry bag", "packing cube"],
  },
  {
    keywords: ["foot", "shoe", "boot"],
    searches: ["hiking shoes", "trail running shoes", "socks", "camp shoes"],
  },
  {
    keywords: ["comfort", "camp", "furniture"],
    searches: ["camp chair", "sleeping pad", "pillow", "headlamp"],
  },
  {
    keywords: ["tool", "care", "hygiene", "toiletry"],
    searches: ["knife", "trowel", "toiletry bag", "towel"],
  },
];

/** Search shortcuts for the component being filled. */
export function suggestedCatalogSearches(
  context: CatalogSearchContext | undefined,
  limit = 6,
): string[] {
  const suggestions: string[] = [];
  const seen = new Set<string>();
  const add = (value: string) => {
    const clean = value.trim();
    if (clean.length < 2) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    suggestions.push(clean);
  };

  add(context?.name ?? "");
  const category = (context?.category ?? "").trim().toLowerCase();
  if (category) {
    for (const rule of CATEGORY_SEARCH_RULES) {
      if (!rule.keywords.some((keyword) => category.includes(keyword))) continue;
      for (const search of rule.searches) add(search);
    }
  }
  for (const search of CATALOG_POPULAR_SEARCHES) add(search);
  return suggestions.slice(0, Math.max(1, limit));
}

const SEARCH_STOP_WORDS = new Set([
  "and",
  "are",
  "all",
  "for",
  "from",
  "into",
  "not",
  "other",
  "per",
  "that",
  "the",
  "their",
  "this",
  "use",
  "used",
  "using",
  "value",
  "with",
  "your",
]);

function contextSearchTokens(context: CatalogSearchContext): string[] {
  const parts = [
    context.name,
    context.category,
    context.description,
    context.note,
    ...(context.specs ?? []).flatMap((spec) => [spec.label, spec.value]),
  ];
  const seen = new Set<string>();
  const tokens: string[] = [];
  for (const raw of parts.filter(Boolean).join(" ").toLowerCase().split(/[^a-z0-9]+/)) {
    if (raw.length < 3 || SEARCH_STOP_WORDS.has(raw) || seen.has(raw)) continue;
    seen.add(raw);
    tokens.push(raw);
    if (tokens.length >= 16) break;
  }
  return tokens;
}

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

export function searchCatalog(
  query: string,
  limit = 10,
  context?: CatalogSearchContext,
): CatalogItem[] {
  const normalized = query.trim().toLowerCase();
  const tokens = tokensFor(normalized);
  if (tokens.length === 0) return [];
  const contextCategory = context?.category?.trim().toLowerCase() ?? "";
  const contextTokens = context ? contextSearchTokens(context) : [];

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

    if (context) {
      let contextScore = 0;
      if (contextCategory) {
        if (entry.categoryKey === contextCategory) contextScore += 36;
        else if (
          entry.categoryKey.includes(contextCategory) ||
          contextCategory.includes(entry.categoryKey)
        ) {
          contextScore += 16;
        }
      }
      for (const token of contextTokens) {
        if (entry.nameKey.includes(token)) contextScore += 5;
        else if (entry.categoryKey.includes(token)) contextScore += 3;
        else if (entry.haystack.includes(token)) contextScore += 1;
      }
      score += Math.min(contextScore, 60);
    }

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
