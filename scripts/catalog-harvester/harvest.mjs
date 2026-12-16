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

const GLOBAL_SKIP_TITLE = /\b(sunscreen|sunblock|sun screen|lip balm|lip care|after bite|afterbite|insect repellent|insect repellant|mosquito repellent|permethrin|picaridin|hand sanitizer|sanitizer|toothpaste|mouthwash|dental floss|deodorant|body wipes|bathroom wipes|cleansing wipes|wilderness wipes|chalk(?!\s*bag)|fuel canister|fuel bottle|isobutane|butane canister|propane canister|white gas|alcohol fuel|fire starter|windproof matches|all-weather matches|refillable lighter|pocket torch)\b/i;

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

function categoryForProduct(source, type, title) {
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

  if (GLOBAL_SKIP_TITLE.test(title)) return { skip: "consumable" };
  if (/\bbundle\b/i.test(title)) return { skip: "titleRule" };
  for (const pattern of ctx.skipTitle) {
    if (pattern.test(title)) return { skip: "titleRule" };
  }

  const classified = categoryForProduct(source, type, title);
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
  if (model.length < 2) model = title;

  const name = `${brand} ${model}`;
  const key = `${normKey(brand)}|${normKey(model)}`;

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
  };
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
  const usedKeys = new Set(existing.map((item) => `${normKey(item.brand)}|${normKey(item.model)}`));
  const usedIds = new Set(existing.map((item) => item.id));
  const existingCount = existing.length;
  const existingKeys = usedKeys.size;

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
    byCategory: {},
    skippedByReason: {},
  };
  const outputEntries = [];
  let totalHarvested = 0;

  for (const source of SOURCES) {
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

    // Check robots.txt before fetching any product data.
    const robotsResult = await fetchWithRetry(`https://${source.domain}/robots.txt`, false);
    sourceReport.robotsStatus = robotsResult.status;
    if (!robotsResult.ok) {
      sourceReport.error = `robots.txt unavailable (${robotsResult.error ?? robotsResult.status})`;
      report.sources.push(sourceReport);
      console.log(`SKIP ${source.id}: robots.txt not readable`);
      continue;
    }
    const allowed = robotsAllowsProductsJson(robotsResult.text);
    sourceReport.robotsAllowed = allowed;
    if (!allowed) {
      sourceReport.error = "robots.txt disallows /products.json";
      report.sources.push(sourceReport);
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
      report.sources.push(sourceReport);
      console.log(`ERROR ${source.id}: ${error}`);
      continue;
    }
    sourceReport.productsSeen = products.length;

    const skipTitle = compileRegexList(source.skipTitle, source.id, "skipTitle");
    const stripModel = compileRegexList(source.stripModel, source.id, "stripModel");
    const localCtx = { ...ctx, skipTitle, stripModel };
    const kept = [];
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
      if (usedKeys.has(result.key)) {
        sourceReport.skipped.duplicate = (sourceReport.skipped.duplicate ?? 0) + 1;
        report.skippedByReason.duplicate = (report.skippedByReason.duplicate ?? 0) + 1;
        continue;
      }
      usedKeys.add(result.key);
      kept.push(result.item);
    }

    kept.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name) || a.grams - b.grams);
    kept.forEach((item) => {
      report.byCategory[item.category] = (report.byCategory[item.category] ?? 0) + 1;
    });
    sourceReport.kept = kept.length;
    report.sources.push(sourceReport);
    totalHarvested += kept.length;

    if (kept.length > 0) {
      const entry = writeSourceFile(source, kept, allowed, checkedAt);
      outputEntries.push(entry);
    }
    console.log(
      `${source.id.padEnd(22)} seen=${String(products.length).padStart(4)} kept=${String(kept.length).padStart(4)} skipped=${JSON.stringify(sourceReport.skipped)}`,
    );
    await sleep(REQUEST_DELAY_MS);
  }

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
