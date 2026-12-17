import type { Gear, GearSpec, InventoryStatus } from "../types";

export interface ProductContext {
  name?: string;
  category?: string;
  description?: string;
  note?: string;
  specs?: GearSpec[];
}

export interface RankedGear {
  gear: Gear;
  score: number;
  matchLabel: string | null;
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "have",
  "in",
  "into",
  "is",
  "it",
  "its",
  "of",
  "on",
  "or",
  "per",
  "that",
  "the",
  "their",
  "this",
  "to",
  "use",
  "used",
  "using",
  "value",
  "with",
  "you",
  "your",
]);

const STATUS_BOOST: Record<InventoryStatus, number> = {
  owned: 16,
  need: 8,
  replace: 5,
  want: 3,
};

const STATUS_ORDER: Record<InventoryStatus, number> = {
  owned: 0,
  need: 1,
  replace: 2,
  want: 3,
};

function normalizeText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function stemToken(token: string): string {
  if (token.length > 4 && token.endsWith("ies")) return `${token.slice(0, -3)}y`;
  if (token.length > 3 && token.endsWith("s") && !token.endsWith("ss")) return token.slice(0, -1);
  return token;
}

function tokenKeys(value: string): string[] {
  if (!value) return [];
  const keys: string[] = [];
  for (const raw of normalizeText(value).split(" ")) {
    if (raw.length < 2 || STOP_WORDS.has(raw)) continue;
    keys.push(stemToken(raw));
  }
  return keys;
}

function tokensMatch(first: string, second: string): boolean {
  if (first === second) return true;
  if (first.length >= 4 && second.length >= 4) {
    return first.startsWith(second) || second.startsWith(first);
  }
  return false;
}

function addGearText(tokens: Set<string>, value: string | undefined) {
  if (!value) return;
  for (const token of tokenKeys(value)) tokens.add(token);
}

function gearTokensFor(gear: Gear): Set<string> {
  const tokens = new Set<string>();
  addGearText(tokens, gear.name);
  addGearText(tokens, gear.brand);
  addGearText(tokens, gear.model);
  addGearText(tokens, gear.category);
  addGearText(tokens, gear.notes);
  for (const spec of gear.specs ?? []) {
    addGearText(tokens, spec.label);
    addGearText(tokens, spec.value);
  }
  return tokens;
}

function anyTokenMatches(needle: string, tokens: Iterable<string>): boolean {
  for (const token of tokens) {
    if (tokensMatch(needle, token)) return true;
  }
  return false;
}

/**
 * Orders My Gear products for a requirement. Products whose name, category, or
 * criteria fit the requirement come first, then products with a useful status.
 * Ties fall back to weight (lightest first) and name.
 */
export function rankGear(
  gear: Gear[],
  context: ProductContext,
  query = "",
): RankedGear[] {
  const weightedTokens = new Map<string, number>();
  const addContextText = (value: string | undefined, weight: number) => {
    if (!value) return;
    for (const token of tokenKeys(value)) {
      weightedTokens.set(token, Math.max(weightedTokens.get(token) ?? weight, weight));
    }
  };

  addContextText(context.name, 6);
  addContextText(context.description, 1);
  addContextText(context.note, 1);
  for (const spec of context.specs ?? []) {
    addContextText(`${spec.label} ${spec.value}`, 2);
  }

  const contextNameTokens = tokenKeys(context.name ?? "");
  const contextCategoryTokens = tokenKeys(context.category ?? "");
  const contextCategoryKey = normalizeText(context.category ?? "");
  const normalizedQuery = normalizeText(query);
  const queryTokens = tokenKeys(query);

  const ranked = gear.map((entry) => {
    const tokens = gearTokensFor(entry);
    let score = STATUS_BOOST[entry.status] ?? 0;

    let categoryMatched = false;
    const gearCategoryTokens = tokenKeys(entry.category);
    if (contextCategoryKey) {
      const gearCategoryKey = normalizeText(entry.category);
      if (gearCategoryKey && gearCategoryKey === contextCategoryKey) {
        categoryMatched = true;
        score += 42;
      } else if (
        contextCategoryTokens.some((contextToken) =>
          gearCategoryTokens.some((gearToken) => tokensMatch(contextToken, gearToken)),
        )
      ) {
        categoryMatched = true;
        score += 26;
      }
    }

    const nameTokens = new Set<string>();
    addGearText(nameTokens, entry.name);
    addGearText(nameTokens, entry.brand);
    addGearText(nameTokens, entry.model);
    const nameMatched =
      contextNameTokens.length > 0 &&
      contextNameTokens.filter((token) => anyTokenMatches(token, nameTokens)).length > 0;

    let tokenScore = 0;
    let criteriaMatched = false;
    for (const [token, weight] of weightedTokens) {
      if (!anyTokenMatches(token, tokens)) continue;
      const isNameToken = contextNameTokens.some((nameToken) => tokensMatch(token, nameToken));
      tokenScore += weight * (isNameToken ? 5 : 3);
      if (!isNameToken) criteriaMatched = true;
    }
    score += Math.min(tokenScore, 90);

    if (normalizedQuery) {
      const gearNameKey = normalizeText(entry.name);
      if (gearNameKey === normalizedQuery) score += 140;
      else if (gearNameKey.startsWith(normalizedQuery)) score += 70;
      else if (gearNameKey.includes(normalizedQuery)) score += 35;
      score +=
        queryTokens.filter((queryToken) => anyTokenMatches(queryToken, tokens)).length * 10;
      const brandModelKey = normalizeText(`${entry.brand ?? ""} ${entry.model ?? ""}`);
      if (brandModelKey.includes(normalizedQuery)) score += 15;
    }

    let matchLabel: string | null = null;
    if (categoryMatched && nameMatched) matchLabel = "Name and category match";
    else if (nameMatched) matchLabel = "Name match";
    else if (categoryMatched) matchLabel = "Category match";
    else if (criteriaMatched) matchLabel = "Criteria match";

    return { gear: entry, score, matchLabel };
  });

  ranked.sort((first, second) => {
    if (first.score !== second.score) return second.score - first.score;
    const statusDiff =
      (STATUS_ORDER[first.gear.status] ?? 9) - (STATUS_ORDER[second.gear.status] ?? 9);
    if (statusDiff !== 0) return statusDiff;
    const firstWeight = first.gear.grams > 0 ? first.gear.grams : Number.POSITIVE_INFINITY;
    const secondWeight = second.gear.grams > 0 ? second.gear.grams : Number.POSITIVE_INFINITY;
    if (firstWeight !== secondWeight) return firstWeight - secondWeight;
    return (
      first.gear.name.localeCompare(second.gear.name) ||
      first.gear.id.localeCompare(second.gear.id)
    );
  });

  return ranked;
}
