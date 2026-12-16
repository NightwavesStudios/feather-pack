#!/usr/bin/env node
/**
 * Harvest real gear presets from public Shopify product feeds.
 *
 * Usage:
 *   node scripts/catalog-harvester/harvest.mjs
 *   node scripts/catalog-harvester/harvest.mjs --cache /tmp/catalog-cache
 *
 * Each source in sources.json records its feed, terms page, robots check and
 * weight policy. The script checks robots.txt again before each fetch and
 * skips any source whose robots rules disallow /products.json.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { decodeEntities, htmlToText, bestBodyWeight } from "./weights.mjs";
import { CATEGORY_LIMITS, classifyByKeyword, activitiesFor } from "./classify.mjs";
import { parseColourways, candidateColourBase, optionColours, colourKey } from "./colorways.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "../..");
const CATALOG_DIR = path.join(ROOT, "src/data/catalog");
const OUT_DIR = path.join(CATALOG_DIR, "harvested");
const SOURCES = JSON.parse(fs.readFileSync(path.join(__dirname, "sources.json"), "utf8"));
const REPORT_PATH = path.join(__dirname, "report.json");

const USER_AGENT =
  "KitnestCatalogHarvester/1.0 (static catalogue build; https://github.com/NightwavesStudios/feather-pack)";
const REQUEST_DELAY_MS = 250;
const PAGE_LIMIT = 250;
const MAX_PAGES = 20;

const args = process.argv.slice(2);
let cacheDir = null;
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--cache" && args[i + 1]) cacheDir = path.resolve(args[i + 1]);
  if (args[i].startsWith("--cache=")) cacheDir = path.resolve(args[i].slice("--cache=".length));
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithRetry(url, asJson) {
  let lastError = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: asJson ? "application/json" : "text/plain,*/*",
        },
        signal: AbortSignal.timeout(35000),
      });
      if (response.status === 429 || response.status >= 500) {
        lastError = new Error(`HTTP ${response.status}`);
        await sleep(1500 * (attempt + 1));
        continue;
      }
      if (!response.ok) return { ok: false, status: response.status, text: "" };
      const text = await response.text();
      return { ok: true, status: response.status, text };
    } catch (error) {
      lastError = error;
      await sleep(1000 * (attempt + 1));
    }
  }
  return { ok: false, status: 0, error: String(lastError) };
}

function parseRobotsGroups(text) {
  const groups = [];
  let current = null;
  for (const rawLine of String(text ?? "").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === "user-agent") {
      if (!current || current.rules.length > 0) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if (current && (key === "allow" || key === "disallow")) {
      if (value) current.rules.push({ allow: key === "allow", path: value });
    }
  }
  return groups;
}

function robotsAllowsProductsJson(text) {
  const groups = parseRobotsGroups(text);
  const starRules = groups.filter((group) => group.agents.includes("*")).flatMap((group) => group.rules);
  const testPath = "/products.json";
  let winner = null;
  for (const rule of starRules) {
    const pattern = rule.path.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    const anchored = pattern.endsWith("$") ? `^${pattern}` : `^${pattern}`;
    const matches = new RegExp(anchored).test(testPath);
    if (!matches) continue;
    const length = rule.path.replace(/\*/g, "").length;
    if (!winner || length > winner.length || (length === winner.length && rule.allow)) {
      winner = { ...rule, length };
    }
  }
  return !winner || winner.allow;
}

async function fetchFeed(source) {
  const cacheFile = cacheDir ? path.join(cacheDir, `${source.domain}.json`) : null;
  if (cacheFile && fs.existsSync(cacheFile)) {
    return { products: JSON.parse(fs.readFileSync(cacheFile, "utf8")), cached: true };
  }
  const products = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const url = `https://${source.domain}/products.json?limit=${PAGE_LIMIT}&page=${page}`;
    const result = await fetchWithRetry(url, true);
    if (!result.ok) throw new Error(`${source.domain} products.json page ${page}: ${result.error ?? result.status}`);
    let payload;
    try {
      payload = JSON.parse(result.text);
    } catch {
      throw new Error(`${source.domain} products.json page ${page}: response was not JSON`);
    }
    const pageProducts = Array.isArray(payload.products) ? payload.products : [];
    if (pageProducts.length === 0) break;
    products.push(...pageProducts);
    if (pageProducts.length < PAGE_LIMIT) break;
    await sleep(REQUEST_DELAY_MS);
  }
  if (cacheFile) {
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify(products));
  }
  return { products, cached: false };
}

// --- Text and key helpers ---------------------------------------------------

function cleanText(value) {
  return decodeEntities(String(value ?? ""))
    .replace(/[®™©]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normKey(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function slugify(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}

const BRAND_CLEANUP = {
  "outdoorvitals": "Outdoor Vitals",
  "sea to summit north america": "Sea to Summit",
  "farm to feet warehouse": "Farm to Feet",
  "vapurhydration": "Vapur",
  "vapurhydration2024": "Vapur",
  "abmt apparel": "Ibex",
  "usa": "TOAKS",
  "metoliusclimbing": "Metolius",
  "keen": "Keen",
  "garage grown gear": "Garage Grown Gear",
  "hilltop packs llc": "Hilltop Packs",
};

function cleanBrand(rawBrand, source) {
  const decoded = cleanText(rawBrand);
  const lower = decoded.toLowerCase();
  if (source?.brandCleanup && source.brandCleanup[lower]) return source.brandCleanup[lower];
  const mapped = BRAND_CLEANUP[lower];
  return mapped ?? decoded;
}

function stripBrandPrefix(title, brand) {
  if (!brand) return title;
  const words = brand.split(/\s+/).filter(Boolean).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return title;
  const pattern = new RegExp(`^${words.join("\\s+")}\\s*[:\\-–|]?\\s*`, "i");
  const stripped = title.replace(pattern, "").trim();
  return stripped.length >= 2 ? stripped : title;
}

// --- Existing catalogue -----------------------------------------------------

function loadExistingCatalogue() {
  const files = fs
    .readdirSync(CATALOG_DIR)
    .filter((name) => name.endsWith(".ts") && !["index.ts", "types.ts"].includes(name));
  const items = [];
  for (const file of files) {
    const sourceText = fs.readFileSync(path.join(CATALOG_DIR, file), "utf8");
    const { outputText } = ts.transpileModule(sourceText, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    });
    const module = { exports: {} };
    try {
      new Function("exports", "module", "require", outputText)(module.exports, module, () => ({}));
    } catch (error) {
      throw new Error(`Could not read existing catalogue file ${file}: ${error}`);
    }
    for (const value of Object.values(module.exports)) {
      if (!Array.isArray(value)) continue;
      for (const entry of value) {
        if (entry && typeof entry === "object" && typeof entry.id === "string" && typeof entry.brand === "string" && typeof entry.model === "string") {
          items.push(entry);
        }
      }
    }
  }
  return items;
}

// --- Product selection ------------------------------------------------------

const GLOBAL_SKIP_TITLE = /\b(sunscreen|sunblock|sun screen|lip balm|lip care|after bite|afterbite|after ivy|poison ivy|insect repellent|insect repellant|mosquito repellent|mosquito repeller|bug spray|tick spray|insect spray|mosquito spray|tick & insect|tick and insect|permethrin|picaridin|deet|natrapel|ben's|hand sanitizer|sanitizer|toothpaste|mouthwash|dental floss|deodorant|body wipes|bathroom wipes|cleansing wipes|wilderness wipes|wipes?|dishwashing|chalk(?!\s*(?:bag|pot|bucket))|fuel canister|fuel bottle|fuel cylinder|fuel tablets?|solid fuel|isobutane|butane canister|propane canister|white gas|alcohol fuel|fire starter|windproof matches|all-weather matches|refillable lighter|pocket torch|camping food|emergency food|food ration|herbs & spices|seasoning|gift ?cards?|e-?gift|skin wax|repair service|decal|matches|match kit|typhoon match|gauze)\b/i;
const GLOBAL_SKIP_EXTRA = [
  /\b(go gas|(?<!high[\s-])power gas|winter gas|gas refill|refill gas|gas growler)\b/i,
  /\bgas (?:canisters?|cartridges?|cylinders?)(?!\s+(?:adapter|adaptor|holder|stand|mount|cover|carrier|bag|case|sleeve|bracket|stabilizer|pump|hose|connector|valve|converter|cooker|stove|heater))\b/i,
  /\b(?:butane|propane|isobutane) (?:canisters?|cartridges?|cylinders?|refills?)\b/i,
  /\bfuel (?:canisters?|bottles?|cylinders?|tablets?|pouches?|refills?)\b/i,
  /\bco2\b.*\bcartridges?\b/i,
  /(?:plasma|utility|candle|windproof|refillable|electronic|torch|jet|butane|gas) lighter\b|\blighters\b/i,
  /\b(fire ?starters?|fire ?steels?|ferro ?rods?|ferrocerium|magnesium fire|flint striker|char ?cloth|hexamine|esbit|matchsticks?|windproof matches|all-weather matches)\b/i,
  /\b(sport drink|recovery drink|drink mix|hydration mix|energy gel|energy bars?|protein bars?|snack bars?|granola bars?|food bars?|instant ramen|ramen noodles|instant noodles?|oatmeal|muesli|porridge|beef jerky|jerky|soup mix|hot chocolate mix|instant coffee|ground coffee|coffee pods?|coffee bags?|tea bags?|freeze[- ]?dried|backpacking meals?|camp meals?|field rations?|field meals?|dehydrated meals?)\b/i,
  /trail mix(?!\s+xt\b)/i,
  /\b(clif|skratch|nuun|tailwind|maurten|honey stinger|gu energy|hammer nutrition|rxbar|larabar|probar|mountain house|backpackers pantry|peak refuel|good to-?go|alpine aire|firepot|summit to eat|lyo foods?|real turmat|expedition foods|patagonia provisions|heather'?s choice|wild zora|green belly|liquid i.?v.?|dripdrop|precision fuel)\b/i,
  /\b(spf\s*\d+|sun gel|after ?sun|lip screen|chap ?stick|lip protect|body lotion|hand lotion|face lotion|moisturi[sz]er|shampoo|conditioner|antiperspirant|body wash|chamois cream|beeswax|sun stick)\b/i,
  /\bsoap\b(?!\s*(?:bar case|case|holder|dish|box|bag|pouch|tin))/i,
  /\b(secret stuff|liquid chalk)\b/i,
  /\b(candle (?:kit|set|refill|pack|tins?|tealights?)|tea ?lights?|taper candles?|pillar candles?|wax candles?)\b/i,
  /\b(mystery box|mystery bag|mystery item|blind box|sample pack|itty keychain|koozie|stickers?|field books?|guide ?books?|playing cards?)\b/i,
  /\b(tire sealant|tubeless sealant|sealant)\b/i,
  /\b(sports? drink|sports? nutrition|nutrition shot|energy shot|crampfix|protein powder|recovery drink mix|electrolyte powder|hydration powder|greens powder|vitamins?|supplements?|isotonic)\b/i,
  /\b(charcoal|lump charcoal|bbq briquettes?)\b/i,
  /\b(glow sticks?|light ?sticks?)\b/i,
  /\b(fire strand|fire paracord)\b/i,
  /\b(sanitiser|hand sanitiser)\b/i,
  /\b(flying disc|frisbee|hacky sack|footbag|bocce|disc golf)\b/i,
  /\b(cleaning kit|cleaning cloths?|scrub pads?|sponges?)\b/i,
];

function compileRegexList(list, sourceId, field) {
  return (list ?? []).map((pattern) => {
    try {
      return new RegExp(pattern, "i");
    } catch (error) {
      throw new Error(`Bad regex in ${field} for source ${sourceId}: ${pattern}`);
    }
  });
}

function normalizeTypeKey(type) {
  return cleanText(type).toLowerCase();
}

function plainDescription(html) {
  return cleanText(
    String(html ?? "")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z#0-9]+;/gi, " "),
  );
}

/** Classify only the product-defining first sentence of a description. */
function classifyDescriptionLead(html) {
  const text = plainDescription(html);
  if (!text) return null;
  const first = (text.split(/(?<=[.!?])\s+/)[0] || text).slice(0, 320);
  const lead = first
    .replace(/\bpant\b/gi, "pants")
    .replace(/\bshort\b(?!\s*sleeves?)/gi, "shorts")
    .replace(/\bglove\b/gi, "gloves")
    .replace(/\bmitten\b/gi, "mittens")
    .replace(/\bsandal\b/gi, "sandals")
    .replace(/\bboot\b/gi, "boots")
    .replace(/\bshoe\b/gi, "shoes")
    .replace(/\bsock\b/gi, "socks");
  const direct = classifyByKeyword(lead);
  if (direct) return direct;
  if (/\b(filter|purifier)\b/i.test(lead) && /\bwater\b/i.test(lead)) return "Water";
  if (/\b(jetboil|boil system|boil stove|stove system|cook system)\b/i.test(lead)) return "Kitchen";
  if (/\b(backpack|daypack|rucksack|duffel|duffle)\b/i.test(lead) || /\bpack\b(?!\s+of\b)/i.test(lead)) return "Packs";
  if (/\b(flask|bottle|canteen)\b/i.test(lead)) return "Water";
  if (/\b(softshell|hardshell|wind ?shell|rain ?shell|waterproof shell|shell jacket|outerwear|hooded)\b/i.test(lead)) return "Clothing";
  if (/\b(compass|binoculars?)\b/i.test(lead)) return "Navigation";
  if (/\b(chair|table|stool|umbrella|pouch|case|wallet|belt|organizer|tripod|dry bag|stuff sack)\b/i.test(lead)) return "Accessories";
  return null;
}

function categoryForProduct(source, type, title, titleRules = [], tags = [], bodyHtml = "") {
  for (const rule of titleRules) {
    if (!rule.pattern.test(title)) continue;
    if (rule.category === "@skip") return { skip: "type" };
    return { category: rule.category };
  }
  const typeKey = normalizeTypeKey(type);
  const typeMap = source.typeCategories ?? null;
  let category = null;
  let mode = null;
  if (typeMap && Object.prototype.hasOwnProperty.call(typeMap, typeKey)) {
    const mapped = typeMap[typeKey];
    if (mapped === "@skip") return { skip: "type" };
    if (mapped === "@keyword") mode = "keyword";
    else category = mapped;
  } else if (source.unmappedTypes === "keyword") {
    mode = "keyword";
  } else {
    return { skip: "type" };
  }
  if (mode === "keyword") {
    category = classifyByKeyword(title);
    if (!category && source.useTagCategories) {
      for (const tag of tags) {
        const key = cleanText(tag).toLowerCase();
        let tagCategory = source.tagCategories?.[key] ?? null;
        if (!tagCategory) tagCategory = classifyByKeyword(tag);
        if (tagCategory === "@skip") return { skip: "tagRule" };
        if (tagCategory && CATEGORY_LIMITS[tagCategory]) {
          category = tagCategory;
          break;
        }
      }
    }
    if (!category && source.useBodyCategories) category = classifyDescriptionLead(bodyHtml);
    if (!category && source.fallbackCategory) category = source.fallbackCategory;
    if (!category) return { skip: "category" };
  }
  if (category && !CATEGORY_LIMITS[category]) return { skip: "category" };
  return { category };
}

function chooseVariant(product, source) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  for (const variant of variants) {
    const grams = Number(variant?.grams);
    if (Number.isFinite(grams) && grams > 0) {
      return { variant, grams: Math.round(grams) };
    }
  }
  return null;
}

function processProduct(product, source, ctx) {
  const title = cleanText(product.title).replace(/\s*\|\s*/g, " - ");
  const vendor = cleanText(product.vendor);
  const type = cleanText(product.product_type);
  if (!title || !product.handle) return { skip: "invalid" };
  const productTags = Array.isArray(product.tags) ? product.tags.map((tag) => cleanText(tag)) : [];

  if (GLOBAL_SKIP_TITLE.test(title) || GLOBAL_SKIP_EXTRA.some((pattern) => pattern.test(title))) {
    return { skip: "consumable" };
  }
  if (/\bbundle\b/i.test(title)) return { skip: "titleRule" };
  for (const pattern of ctx.skipTitle) {
    if (pattern.test(title)) return { skip: "titleRule" };
  }
  for (const pattern of ctx.skipTags ?? []) {
    if (productTags.some((tag) => pattern.test(tag))) return { skip: "tagRule" };
  }
  if (ctx.requireTitle.length > 0 && !ctx.requireTitle.some((pattern) => pattern.test(title))) {
    return { skip: "titleRule" };
  }

  const classified = categoryForProduct(source, type, title, ctx.titleCategories, productTags, product.body_html);
  if (classified.skip) return { skip: classified.skip };
  const category = classified.category;

  let grams = null;
  let weightNote = "";
  let listedVariant = "";
  if (source.weightMode === "variant") {
    const chosen = chooseVariant(product, source);
    if (!chosen) return { skip: "noWeight" };
    grams = chosen.grams;
    listedVariant = cleanText(chosen.variant.title);
    weightNote =
      listedVariant && listedVariant.toLowerCase() !== "default title"
        ? `Store lists ${grams} g for the "${listedVariant}" variant. Other variants and sizes may differ.`
        : `Store lists ${grams} g for this item. Sizes or colors may differ.`;
  } else {
    const bodyWeight = bestBodyWeight(product.body_html);
    if (!bodyWeight) return { skip: "noWeight" };
    grams = bodyWeight.grams;
    const quoted = bodyWeight.raw.length > 78 ? `${bodyWeight.raw.slice(0, 75)}...` : bodyWeight.raw;
    weightNote = `Product description states "${quoted}". Check the linked page for the exact size or set.`;
    if (
      /\b(?:weight|weighs?)\s*(?:per|each)\s+(?:stake|piece|item|peg|unit|pouch|bag|bar|towel|bottle|can)\b/i.test(bodyWeight.raw) &&
      /\b(?:pack of|set of|\d+\s*(?:pack|pk))\b/i.test(title)
    ) {
      return { skip: "ambiguousWeight" };
    }
  }

  if (Array.isArray(source.skipWeightValues) && source.skipWeightValues.includes(grams)) {
    return { skip: "placeholderWeight", detail: `${category}:${grams}` };
  }

  const [minGrams, maxGrams] = CATEGORY_LIMITS[category];
  const lower = source.minGrams ?? Math.min(minGrams, 1);
  const upper = source.maxGrams ?? maxGrams;
  if (!Number.isFinite(grams) || grams < lower || grams > upper) {
    return { skip: "weightRange", detail: `${category}:${grams}` };
  }

  let brand = source.brand === "vendor" ? cleanBrand(vendor, source) : cleanText(source.brand);
  for (const override of source.titleBrandMap ?? []) {
    if (title.toLowerCase().startsWith(override.prefix.toLowerCase())) {
      brand = override.brand;
      break;
    }
  }
  if (!brand) brand = cleanText(source.brandFallback ?? "");
  if (!brand) return { skip: "invalid" };

  // A few shops list third-party goods with their own vendor field. Skip
  // titles that clearly belong to another brand when the source is a shop.
  for (const prefix of source.foreignBrandPrefixes ?? []) {
    if (new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(title)) {
      return { skip: "foreignBrand" };
    }
  }

  let model = title;
  model = model.replace(new RegExp(`\\s+by\\s+${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"), "").trim();
  for (const pattern of ctx.stripModel) model = model.replace(pattern, "").trim();
  model = stripBrandPrefix(model, brand);
  const brandSuffix = new RegExp(`\\s*[-–|]\\s*${brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
  const withoutBrandSuffix = model.replace(brandSuffix, "").trim();
  if (withoutBrandSuffix.length >= 2) model = withoutBrandSuffix;
  if (model.length < 2) model = title;

  const name = `${brand} ${model}`;
  const key = `${normKey(brand)}|${normKey(model)}`;
  const colourInfo = parseColourways(model);
  const variantColours = optionColours(product);

  const idBase = `hv-${source.id}-${slugify(product.handle)}`;
  const id = ctx.nextId(idBase);
  const typeLabel = type ? type.replace(/\s*:\s*/g, " - ") : category;
  const specs = [{ label: "Type", value: typeLabel }];
  if (listedVariant && listedVariant.toLowerCase() !== "default title") {
    specs.push({ label: "Listed variant", value: listedVariant.slice(0, 110) });
  }

  return {
    item: {
      id,
      name,
      brand,
      model,
      category,
      activities: activitiesFor(category),
      grams,
      weightNote,
      specs,
      source: {
        name: `${source.name} product page`,
        url: `https://${source.domain}/products/${product.handle}`,
      },
    },
    key,
    colourInfo,
    titleColours: colourInfo.colors,
    variantColours,
  };
}

// --- Colourway merge --------------------------------------------------------

function appendColourNote(item, values) {
  const labels = [];
  const seen = new Set();
  for (const value of values ?? []) {
    const clean = cleanText(value);
    if (!clean) continue;
    const key = colourKey(clean);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    labels.push(clean);
  }
  if (labels.length === 0) return;
  const label = labels.join(", ");
  if (!/Colours:/i.test(item.weightNote)) item.weightNote = `${item.weightNote} Colours: ${label}.`;
  item.specs = (item.specs ?? []).filter((spec) => spec.label !== "Colours");
  item.specs.push({ label: "Colours", value: label });
}

/**
 * Merge colourways of one base model into one item. Equal-weight groups are
 * merged for all sources (existing catalogue rule). New sources also merge
 * colourways with different listed weights and keep the trusted source entry.
 */
function mergeColourways(entries) {
  const definiteBases = new Map();
  for (const entry of entries) {
    if (entry.titleColours.length === 0) continue;
    const baseKey = `${normKey(entry.item.brand)}|${normKey(entry.colourInfo.base)}`;
    if (!definiteBases.has(baseKey)) definiteBases.set(baseKey, entry.colourInfo.base);
  }

  const groups = new Map();
  const grouped = new Set();
  for (const entry of entries) {
    let groupKey = null;
    let base = null;
    let colours = entry.titleColours.slice();
    if (colours.length > 0) {
      base = entry.colourInfo.base;
      groupKey = `${normKey(entry.item.brand)}|${normKey(base)}`;
    } else {
      const exactKey = `${normKey(entry.item.brand)}|${normKey(entry.item.model)}`;
      if (definiteBases.has(exactKey)) {
        base = definiteBases.get(exactKey);
        groupKey = exactKey;
      } else {
        const candidate = candidateColourBase(entry.item.model);
        if (candidate) {
          const candidateKey = `${normKey(entry.item.brand)}|${normKey(candidate.base)}`;
          if (definiteBases.has(candidateKey)) {
            base = definiteBases.get(candidateKey);
            groupKey = candidateKey;
            colours = candidate.colors;
          }
        }
      }
    }
    if (!groupKey) continue;
    grouped.add(entry);
    if (!groups.has(groupKey)) groups.set(groupKey, { base, members: [] });
    groups.get(groupKey).members.push({ entry, colours });
  }

  const mergedAway = new Set();
  let mergedCount = 0;
  for (const [, group] of groups) {
    const { members } = group;
    if (members.length < 2) {
      const only = members[0].entry;
      appendColourNote(only.item, only.variantColours);
      continue;
    }
    const weights = new Set(members.map((member) => member.entry.item.grams));
    const allEqualWeight = weights.size === 1;
    const hasNewItem = members.some((member) => member.entry.newThisRound);
    if (!allEqualWeight && !hasNewItem) {
      for (const member of members) appendColourNote(member.entry.item, member.entry.variantColours);
      continue;
    }
    const weightFrequency = new Map();
    for (const member of members) {
      const grams = member.entry.item.grams;
      weightFrequency.set(grams, (weightFrequency.get(grams) ?? 0) + 1);
    }
    const ordered = [...members].sort((a, b) => {
      const ea = a.entry;
      const eb = b.entry;
      if (ea.sourceOrder !== eb.sourceOrder) return ea.sourceOrder - eb.sourceOrder;
      if (ea.weightMode !== eb.weightMode) return ea.weightMode === "body" ? -1 : 1;
      const fa = weightFrequency.get(ea.item.grams) ?? 0;
      const fb = weightFrequency.get(eb.item.grams) ?? 0;
      if (fa !== fb) return fb - fa;
      return ea.order - eb.order;
    });
    const rep = ordered[0].entry;
    const colourLabels = [];
    for (const member of ordered) {
      if (member.colours.length > 0) colourLabels.push(member.colours.join(" / "));
    }
    if (colourLabels.length === 0) colourLabels.push(...rep.variantColours);
    const baseModel = group.base || rep.colourInfo.base || rep.item.model;
    rep.item.model = baseModel;
    rep.item.name = `${rep.item.brand} ${baseModel}`;
    appendColourNote(rep.item, colourLabels);
    mergedCount += members.length - 1;
    for (const member of members) if (member.entry !== rep) mergedAway.add(member.entry);
  }

  const results = [];
  for (const entry of entries) {
    if (mergedAway.has(entry)) continue;
    if (!grouped.has(entry)) appendColourNote(entry.item, entry.variantColours);
    results.push(entry);
  }
  return { results, mergedCount };
}

// --- Writers ----------------------------------------------------------------

function exportNameFor(sourceId) {
  return `HARVESTED_${sourceId.toUpperCase().replace(/[^A-Z0-9]/g, "_")}_ITEMS`;
}

function writeSourceFile(source, items, robots, checkedAt) {
  const fileName = `${source.id}.ts`;
  const exportName = exportNameFor(source.id);
  const header = [
    "// Generated by scripts/catalog-harvester/harvest.mjs. Do not edit by hand.",
    `// Source: ${source.name} public Shopify feed (https://${source.domain}/products.json).`,
    `// Terms: ${source.termsUrl}`,
    `// robots.txt checked ${checkedAt}: /products.json allowed. Weight mode: ${source.weightMode}.`,
    'import type { CatalogItem } from "../types";',
    "",
    `export const ${exportName}: CatalogItem[] = [`,
  ];
  const lines = items.map((item) => `  ${JSON.stringify(item)},`);
  const content = `${[...header, ...lines, "];", ""].join("\n")}`;
  fs.writeFileSync(path.join(OUT_DIR, fileName), content);
  return { fileName, exportName };
}

function writeIndexFile(entries) {
  const imports = entries.map(({ fileName, exportName }) => {
    const base = fileName.replace(/\.ts$/, "");
    return `import { ${exportName} } from "./${base}";`;
  });
  const spreads = entries.map(({ exportName }) => `  ...${exportName},`);
  const content = [
    "// Generated by scripts/catalog-harvester/harvest.mjs. Do not edit by hand.",
    'import type { CatalogItem } from "../types";',
    ...imports,
    "",
    "export const HARVESTED_ITEMS: CatalogItem[] = [",
    ...spreads,
    "];",
    "",
  ].join("\n");
  fs.writeFileSync(path.join(OUT_DIR, "index.ts"), content);
}

// --- Main -------------------------------------------------------------------

async function main() {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  for (const file of fs.readdirSync(OUT_DIR)) {
    if (file.endsWith(".ts")) fs.unlinkSync(path.join(OUT_DIR, file));
  }

  const existing = loadExistingCatalogue();
  const existingKeySet = new Set(existing.map((item) => `${normKey(item.brand)}|${normKey(item.model)}`));
  const usedKeys = new Set(existingKeySet);
  const usedIds = new Set(existing.map((item) => item.id));
  const existingCount = existing.length;
  const existingKeys = existingKeySet.size;

  const ctx = {
    nextId(base) {
      let candidate = base;
      let counter = 2;
      while (usedIds.has(candidate)) candidate = `${base}-${counter++}`;
      usedIds.add(candidate);
      return candidate;
    },
  };

  const checkedAt = new Date().toISOString().slice(0, 10);
  const report = {
    generatedAt: checkedAt,
    script: "scripts/catalog-harvester/harvest.mjs",
    existingCatalogueItems: existingCount,
    existingBrandModelKeys: existingKeys,
    sources: [],
    harvestedItems: 0,
    newCatalogueTotal: 0,
    colourwaysMerged: 0,
    byCategory: {},
    skippedByReason: {},
  };
  const allEntries = [];
  const sourceReports = [];
  const sourceReportById = new Map();
  let orderCounter = 0;

  for (let sourceOrder = 0; sourceOrder < SOURCES.length; sourceOrder += 1) {
    const source = SOURCES[sourceOrder];
    if (source.enabled === false) continue;
    const sourceReport = {
      id: source.id,
      name: source.name,
      domain: source.domain,
      feed: `https://${source.domain}/products.json`,
      termsUrl: source.termsUrl,
      weightMode: source.weightMode,
      productsSeen: 0,
      kept: 0,
      skipped: {},
      robotsStatus: null,
      robotsAllowed: false,
    };
    sourceReports.push(sourceReport);
    sourceReportById.set(source.id, sourceReport);

    // Check robots.txt before fetching any product data.
    const robotsResult = await fetchWithRetry(`https://${source.domain}/robots.txt`, false);
    sourceReport.robotsStatus = robotsResult.status;
    if (!robotsResult.ok) {
      sourceReport.error = `robots.txt unavailable (${robotsResult.error ?? robotsResult.status})`;
      console.log(`SKIP ${source.id}: robots.txt not readable`);
      continue;
    }
    const allowed = robotsAllowsProductsJson(robotsResult.text);
    sourceReport.robotsAllowed = allowed;
    if (!allowed) {
      sourceReport.error = "robots.txt disallows /products.json";
      console.log(`SKIP ${source.id}: robots.txt disallows /products.json`);
      continue;
    }

    let products;
    try {
      const feed = await fetchFeed(source);
      products = feed.products;
      sourceReport.fromCache = feed.cached;
    } catch (error) {
      sourceReport.error = String(error);
      console.log(`ERROR ${source.id}: ${error}`);
      continue;
    }
    sourceReport.productsSeen = products.length;

    const skipTitle = compileRegexList(source.skipTitle, source.id, "skipTitle");
    const stripModel = compileRegexList(source.stripModel, source.id, "stripModel");
    const requireTitle = compileRegexList(source.requireTitle, source.id, "requireTitle");
    const skipTags = compileRegexList(source.skipTags, source.id, "skipTags");
    const titleCategories = (source.titleCategories ?? []).map((rule) => {
      try {
        return { pattern: new RegExp(rule.pattern, "i"), category: rule.category };
      } catch (error) {
        throw new Error(`Bad regex in titleCategories for source ${source.id}: ${rule.pattern}`);
      }
    });
    const localCtx = { ...ctx, skipTitle, stripModel, requireTitle, titleCategories, skipTags };
    for (const product of products) {
      let result;
      try {
        result = processProduct(product, source, localCtx);
      } catch (error) {
        result = { skip: "error", detail: String(error) };
      }
      if (result.skip) {
        sourceReport.skipped[result.skip] = (sourceReport.skipped[result.skip] ?? 0) + 1;
        report.skippedByReason[result.skip] = (report.skippedByReason[result.skip] ?? 0) + 1;
        continue;
      }
      if (result.colourInfo.colors.length > 0) {
        const baseKey = `${normKey(result.item.brand)}|${normKey(result.colourInfo.base)}`;
        if (existingKeySet.has(baseKey)) {
          sourceReport.skipped.duplicate = (sourceReport.skipped.duplicate ?? 0) + 1;
          report.skippedByReason.duplicate = (report.skippedByReason.duplicate ?? 0) + 1;
          continue;
        }
      }
      if (usedKeys.has(result.key)) {
        sourceReport.skipped.duplicate = (sourceReport.skipped.duplicate ?? 0) + 1;
        report.skippedByReason.duplicate = (report.skippedByReason.duplicate ?? 0) + 1;
        continue;
      }
      usedKeys.add(result.key);
      result.sourceId = source.id;
      result.sourceOrder = sourceOrder;
      result.newThisRound = source.newThisRound === true;
      result.weightMode = source.weightMode;
      result.order = orderCounter++;
      allEntries.push(result);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  const { results: finalEntries, mergedCount } = mergeColourways(allEntries);
  report.colourwaysMerged = mergedCount;

  const finalBySource = new Map();
  for (const entry of finalEntries) {
    if (!finalBySource.has(entry.sourceId)) finalBySource.set(entry.sourceId, []);
    finalBySource.get(entry.sourceId).push(entry.item);
  }

  const outputEntries = [];
  let totalHarvested = 0;
  for (const source of SOURCES) {
    if (source.enabled === false) continue;
    const sourceReport = sourceReportById.get(source.id);
    if (!sourceReport) continue;
    const kept = finalBySource.get(source.id) ?? [];
    kept.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name) || a.grams - b.grams);
    for (const item of kept) {
      report.byCategory[item.category] = (report.byCategory[item.category] ?? 0) + 1;
    }
    sourceReport.kept = kept.length;
    totalHarvested += kept.length;
    if (kept.length > 0) {
      const entry = writeSourceFile(source, kept, sourceReport.robotsAllowed, checkedAt);
      outputEntries.push(entry);
    }
    console.log(
      `${source.id.padEnd(22)} seen=${String(sourceReport.productsSeen).padStart(4)} kept=${String(kept.length).padStart(4)} skipped=${JSON.stringify(sourceReport.skipped)}`,
    );
  }
  report.sources = sourceReports;

  writeIndexFile(outputEntries);
  report.harvestedItems = totalHarvested;
  report.newCatalogueTotal = existingCount + totalHarvested;
  report.byCategory = Object.fromEntries(Object.entries(report.byCategory).sort((a, b) => b[1] - a[1]));
  fs.writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);

  console.log("\nHarvested items:", totalHarvested);
  console.log("Existing catalogue items:", existingCount);
  console.log("New catalogue total:", existingCount + totalHarvested);
  console.log("By category:", JSON.stringify(report.byCategory));
  console.log("Skipped by reason:", JSON.stringify(report.skippedByReason));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
