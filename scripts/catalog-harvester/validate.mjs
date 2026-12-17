#!/usr/bin/env node
/**
 * Validate the catalogue, duplicate keys, harvest reports, source registry,
 * README counts, systems and templates.
 *
 * Usage: node scripts/catalog-harvester/validate.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const CATALOG_DIR = path.join(ROOT, "src/data/catalog");
const cache = new Map();

function loadTs(relativeFile, append = "") {
  const full = path.resolve(ROOT, relativeFile);
  const key = `${full}::${append}`;
  if (cache.has(key)) return cache.get(key);
  const sourceText = fs.readFileSync(full, "utf8") + append;
  const { outputText } = ts.transpileModule(sourceText, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const module = { exports: {} };
  const localRequire = (id) => {
    if (!id.startsWith(".")) return {};
    const base = path.resolve(path.dirname(full), id);
    for (const candidate of [base, `${base}.ts`, path.join(base, "index.ts")]) {
      if (fs.existsSync(candidate) && candidate.endsWith(".ts")) return loadTs(candidate);
    }
    return {};
  };
  new Function("exports", "module", "require", outputText)(module.exports, module, localRequire);
  cache.set(key, module.exports);
  return module.exports;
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

const errors = [];
const check = (condition, message) => {
  if (!condition) errors.push(message);
};

// --- Catalogue --------------------------------------------------------------

const catalog = loadTs("src/data/catalog/index.ts", "\nexport { CATALOG };\n");
const { CATALOG, CATALOG_COUNT } = catalog;
check(Array.isArray(CATALOG) && CATALOG.length > 0, "CATALOG is empty");
check(CATALOG_COUNT === CATALOG.length, `CATALOG_COUNT ${CATALOG_COUNT} does not match ${CATALOG.length}`);

const activityIds = new Set(loadTs("src/lib/activities.ts").ACTIVITIES.map((entry) => entry.id));
const ids = new Set();
const keys = new Map();
const duplicateIds = [];
const duplicateKeys = [];
const fieldErrors = [];
const httpSources = [];
const harvestTitles = [];

for (const item of CATALOG) {
  if (typeof item.id !== "string" || !item.id) fieldErrors.push(`missing id: ${JSON.stringify(item.name)}`);
  if (ids.has(item.id)) duplicateIds.push(item.id);
  ids.add(item.id);

  const key = `${normKey(item.brand)}|${normKey(item.model)}`;
  if (keys.has(key)) duplicateKeys.push(`${item.brand} ${item.model} (${keys.get(key)} / ${item.id})`);
  else keys.set(key, item.id);

  if (!item.name || !item.brand || !item.model || !item.category) fieldErrors.push(`empty core field: ${item.id}`);
  if (!Number.isInteger(item.grams) || item.grams <= 0 || item.grams > 100000) fieldErrors.push(`bad grams ${item.grams}: ${item.id}`);
  if (!Array.isArray(item.activities) || item.activities.length === 0) fieldErrors.push(`no activities: ${item.id}`);
  else if (item.activities.some((activity) => !activityIds.has(activity))) fieldErrors.push(`unknown activity: ${item.id}`);
  if (!item.source || !item.source.name || typeof item.source.url !== "string" || !item.source.url.startsWith("https://")) {
    httpSources.push(`${item.id}: ${item.source?.url}`);
  }
  if (!Array.isArray(item.specs) || item.specs.some((spec) => typeof spec.label !== "string" || typeof spec.value !== "string")) {
    fieldErrors.push(`bad specs: ${item.id}`);
  }
  if (item.id.startsWith("hv-")) {
    harvestTitles.push(item);
    if (!item.weightNote || typeof item.weightNote !== "string") fieldErrors.push(`missing weightNote: ${item.id}`);
  }
}

check(duplicateIds.length === 0, `duplicate ids: ${duplicateIds.slice(0, 5).join(", ")}`);
check(duplicateKeys.length === 0, `duplicate brand+model keys: ${duplicateKeys.slice(0, 8).join("; ")}`);
check(fieldErrors.length === 0, `field errors: ${fieldErrors.slice(0, 8).join("; ")}`);
check(httpSources.length === 0, `non-https sources: ${httpSources.slice(0, 8).join("; ")}`);

const consumablePattern =
  /\b(sunscreen|sunblock|sun screen|lip balm|lip care|after bite|afterbite|after ivy|poison ivy|insect repellent|insect repellant|mosquito repellent|mosquito repeller|permethrin|picaridin|hand sanitizer|sanitizer|toothpaste|mouthwash|dental floss|deodorant|body wipes|bathroom wipes|cleansing wipes|wilderness wipes|wipes?|chalk(?!\s*(?:bag|pot|bucket))|fuel canister|fuel bottle|fuel cylinder|fuel tablets?|solid fuel|isobutane|butane canister|propane canister|white gas|alcohol fuel|fire starter|windproof matches|all-weather matches|refillable lighter|pocket torch|skin wax|matches|match kit|typhoon match|gauze)\b/i;
const consumableHits = harvestTitles.filter(
  (item) => consumablePattern.test(item.name) && !/\bchalk\s+(?:bag|bucket|pot)\b/i.test(item.name),
);
check(consumableHits.length === 0, `consumable titles in harvest: ${consumableHits.slice(0, 5).map((item) => item.id).join(", ")}`);

// --- Existing catalogue groups and README counts ----------------------------

const byPrefix = (prefix) => {
  const files = fs.readdirSync(CATALOG_DIR).filter((name) => name.startsWith(prefix) && name.endsWith(".ts"));
  let total = 0;
  for (const file of files) {
    const mod = loadTs(`src/data/catalog/${file}`);
    for (const value of Object.values(mod)) if (Array.isArray(value)) total += value.length;
  }
  return total;
};
const hikeloadCount = loadTs("src/data/catalog/hikeload.ts").HIKELOAD_ITEMS.length;
const hikelabCount = byPrefix("hikelab-");
const curatedCount = byPrefix("curated-") + loadTs("src/data/catalog/specialty.ts").SPECIALTY_ITEMS.length;
const reiCount = byPrefix("rei-climbing-");
const harvestedItems = loadTs("src/data/catalog/harvested/index.ts").HARVESTED_ITEMS;
const existingCount = hikeloadCount + hikelabCount + curatedCount + reiCount;
check(harvestTitles.length === harvestedItems.length, `harvested id/export mismatch: ${harvestTitles.length} vs ${harvestedItems.length}`);
check(existingCount + harvestedItems.length === CATALOG_COUNT, `group sum ${existingCount + harvestedItems.length} != ${CATALOG_COUNT}`);

const report = JSON.parse(fs.readFileSync(path.join(HERE, "report.json"), "utf8"));
const sourcesFile = JSON.parse(fs.readFileSync(path.join(HERE, "sources.json"), "utf8"));
check(report.existingCatalogueItems === existingCount, `report existing count ${report.existingCatalogueItems} != ${existingCount}`);
check(report.harvestedItems === harvestedItems.length, `report harvested count ${report.harvestedItems} != ${harvestedItems.length}`);
check(report.newCatalogueTotal === CATALOG_COUNT, `report total ${report.newCatalogueTotal} != ${CATALOG_COUNT}`);

const enabledSources = sourcesFile.filter((source) => source.enabled !== false);
check(enabledSources.length === report.sources.length, `enabled sources ${enabledSources.length} != report sources ${report.sources.length}`);
for (const source of enabledSources) {
  if (!source.termsUrl?.startsWith("https://")) errors.push(`source ${source.id} has no https termsUrl`);
  if (!source.termsNote || !/checked 2026-12-16/.test(source.termsNote)) errors.push(`source ${source.id} has no robots/terms note`);
  if (!["body", "variant"].includes(source.weightMode)) errors.push(`source ${source.id} has bad weightMode`);
}
let reportedKept = 0;
for (const entry of report.sources) {
  if (entry.robotsAllowed !== true) errors.push(`report source ${entry.id} robots not allowed`);
  if (entry.error) errors.push(`report source ${entry.id} error: ${entry.error}`);
  reportedKept += entry.kept ?? 0;
}
check(reportedKept === harvestedItems.length, `report kept sum ${reportedKept} != ${harvestedItems.length}`);
const categorySum = Object.values(report.byCategory).reduce((sum, n) => sum + n, 0);
check(categorySum === harvestedItems.length, `report byCategory sum ${categorySum} != ${harvestedItems.length}`);

const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
const fmt = (n) => n.toLocaleString("en-US");
for (const [label, n] of [
  ["total", CATALOG_COUNT],
  ["HikeLoad", hikeloadCount],
  ["HikeLab", hikelabCount],
  ["curated", curatedCount],
  ["REI", reiCount],
  ["harvested", harvestedItems.length],
]) {
  if (!new RegExp(`${fmt(n)}[^\\n]{0,60}${label === "total" ? "source-linked" : label}|${label}[^\\n]{0,60}${fmt(n)}`, "i").test(readme)) {
    errors.push(`README count check failed for ${label}: ${fmt(n)}`);
  }
}
check(readme.includes("The catalogue contains " + fmt(CATALOG_COUNT) + " source-linked presets"), "README total line missing");

// --- Categories, starting points, and legacy placeholders -------------------

const { STANDARD_CATEGORIES } = loadTs("src/data/systems.ts");
const { STARTING_POINTS } = loadTs("src/data/startingPoints.ts");
const legacyHelpers = loadTs("src/data/legacyPlaceholders.ts");
const activityDefs = loadTs("src/lib/activities.ts").ACTIVITIES;
const activityLabels = new Set(activityDefs.map((entry) => entry.label));
check(STANDARD_CATEGORIES.length === 8, `expected 8 standard categories, got ${STANDARD_CATEGORIES.length}`);
check(
  JSON.stringify(STANDARD_CATEGORIES) ===
    JSON.stringify([
      "Sleep",
      "Shelter",
      "Clothing",
      "Cooking",
      "Hydration",
      "Navigation & Electronics",
      "Climbing",
      "Safety & Repair",
    ]),
  "standard categories changed",
);
const allowedCategories = new Set([
  ...STANDARD_CATEGORIES,
  "Footwear",
  "Bike",
  "Caving",
  "Paddling",
  "Snow",
]);
check(STARTING_POINTS.length === 13, `expected 13 starting points, got ${STARTING_POINTS.length}`);
const startingPointIds = new Set();
const startingPointNames = new Set();
const activityCounts = new Map();
for (const startingPoint of STARTING_POINTS) {
  if (!startingPoint.id || startingPointIds.has(startingPoint.id)) errors.push(`bad or duplicate starting point id ${startingPoint.id}`);
  startingPointIds.add(startingPoint.id);
  const nameKey = String(startingPoint.name ?? "").trim().toLowerCase();
  if (!nameKey || startingPointNames.has(nameKey)) errors.push(`bad or duplicate starting point name ${startingPoint.name}`);
  startingPointNames.add(nameKey);
  if (!startingPoint.description) errors.push(`starting point ${startingPoint.id} has no description`);
  if (!activityLabels.has(startingPoint.activity)) {
    errors.push(`starting point ${startingPoint.id} uses unknown activity ${startingPoint.activity}`);
  } else {
    activityCounts.set(startingPoint.activity, (activityCounts.get(startingPoint.activity) ?? 0) + 1);
  }
  const required = startingPoint.components.filter((component) => !component.optional).length;
  if (startingPoint.components.length < 5 || startingPoint.components.length > 30) {
    errors.push(`starting point ${startingPoint.id} has ${startingPoint.components.length} components`);
  }
  if (required < 4) errors.push(`starting point ${startingPoint.id} has only ${required} required components`);
  const consumableNamePattern =
    /\b(food|snacks?|meals?|fuel|sunscreen|sunblock|lip balm|insect repellent|repellent|salve|towel|wipes?|chalk(?!\s*bag)|first aid|tablets?|batter(?:y|ies)|matches|lighter|sanitizer|toiletries|toothpaste|soap)\b/i;
  const componentNames = new Set();
  for (const component of startingPoint.components) {
    if (!component.name || !component.category || !component.description) errors.push(`starting point ${startingPoint.id} has empty component field`);
    const componentKey = String(component.name ?? "").trim().toLowerCase();
    if (componentNames.has(componentKey)) errors.push(`starting point ${startingPoint.id} repeats component ${component.name}`);
    componentNames.add(componentKey);
    if (component.category === "Packs & Carry") errors.push(`starting point ${startingPoint.id} still uses Packs & Carry for ${component.name}`);
    if (component.category === "Personal & Comfort") {
      errors.push(`starting point ${startingPoint.id} still uses Personal & Comfort for ${component.name}`);
    }
    if (!allowedCategories.has(component.category)) errors.push(`starting point ${startingPoint.id} uses unknown category ${component.category}`);
    if (!Number.isInteger(component.qty) || component.qty < 1) errors.push(`starting point ${startingPoint.id} has bad qty`);
    if (component.optional !== undefined && typeof component.optional !== "boolean") {
      errors.push(`starting point ${startingPoint.id} has non-boolean optional on ${component.name}`);
    }
    if (Object.prototype.hasOwnProperty.call(component, "perishable")) {
      errors.push(`starting point ${startingPoint.id} has perishable field on ${component.name}`);
    }
    if (consumableNamePattern.test(component.name)) {
      errors.push(`starting point ${startingPoint.id} includes perishable or comfort item ${component.name}`);
    }
    const allowed = new Set(["name", "category", "qty", "optional", "description", "specs", "note"]);
    if (Object.keys(component).some((key) => !allowed.has(key))) errors.push(`starting point ${startingPoint.id} has extra component field`);
    if (
      component.specs !== undefined &&
      (!Array.isArray(component.specs) ||
        component.specs.some((spec) => typeof spec.label !== "string" || typeof spec.value !== "string" || !spec.label || !spec.value))
    ) {
      errors.push(`starting point ${startingPoint.id} has bad specs`);
    }
  }
}
for (const label of ["Hiking", "Climbing", "Backpacking", "Caving", "Mountaineering", "Camping", "Bikepacking", "Paddling", "Ski touring"]) {
  if (!activityCounts.has(label)) errors.push(`no starting point for ${label}`);
}
for (const [oldName, expectedName] of [
  ["Pillow", "Pillow"],
  ["Sleeping bag (0 to 5 °C comfort)", "Sleeping bag"],
  ["Titanium pot (750 ml)", "Titanium pot"],
  ["Dynamic rope (70 m)", "Dynamic rope"],
]) {
  if (!legacyHelpers.isLegacyTemplateName(oldName)) errors.push(`legacy placeholder missing: ${oldName}`);
  if (legacyHelpers.legacyTemplateComponent(oldName)?.name !== expectedName) {
    errors.push(`legacy placeholder ${oldName} maps to the wrong component`);
  }
}
check(legacyHelpers.isLegacyTemplateName("Not a legacy placeholder") === false, "unknown name treated as a legacy placeholder");

// Apply, container, duplicate, and delete lifecycle for setups.
const systemsLib = loadTs("src/lib/systems.ts");
const emptyLibrary = { version: 5, unit: "metric", theme: "system", gear: [], setups: [], requirements: [] };
const first = STARTING_POINTS[0];
const applied = systemsLib.applyStartingPoint(emptyLibrary, first, "setup_test_1", 123456);
const appliedAgain = systemsLib.applyStartingPoint(applied.library, first, "setup_test_2", 123456);
check(applied.library.setups.length === 1, "applyStartingPoint did not add one setup");
check(applied.library.requirements.length === first.components.length, "applyStartingPoint requirement count mismatch");
check(applied.library.gear.length === 0, "applyStartingPoint changed My Gear");
check(
  applied.library.requirements.every((requirement) => !Object.prototype.hasOwnProperty.call(requirement, "perishable")),
  "applyStartingPoint added a perishable field",
);
check(applied.library.setups[0].activity === first.activity, "applyStartingPoint did not use the starting point activity");
check(applied.library.setups[0].description === first.description, "applyStartingPoint did not use the starting point description");
check(
  applied.library.requirements.every((requirement) => requirement.setupId === applied.library.setups[0].id),
  "applyStartingPoint linked requirements to the wrong setup",
);
check(appliedAgain.library.setups.length === 2, "second applyStartingPoint failed");
check(appliedAgain.library.setups[1].name !== appliedAgain.library.setups[0].name, "starting point names did not get a suffix");

const linked = applied.library.setups[0];
const withContainer = systemsLib.updateSetupInLibrary(applied.library, linked.id, {
  container: { name: "Gear bin" },
});
check(withContainer.setups[0].container?.name === "Gear bin", "updateSetupInLibrary did not save a container");
check(
  withContainer.requirements.length === applied.library.requirements.length,
  "assigning a container added a requirement",
);
const duplicate = systemsLib.duplicateSetupInLibrary(withContainer, linked.id, "setup_test_copy", 123456);
check(duplicate !== null, "duplicateSetupInLibrary returned null");
check(duplicate?.library.setups.length === 2, "duplicate setup did not add one setup");
check(
  duplicate?.library.requirements.filter((requirement) => requirement.setupId === "setup_test_copy").length ===
    first.components.length,
  "duplicate setup requirement count mismatch",
);
check(
  duplicate?.library.setups.some((setup) => setup.id === "setup_test_copy" && setup.container?.name === "Gear bin"),
  "duplicate setup did not copy the container",
);
check(duplicate?.library.gear.length === 0, "duplicate setup changed My Gear");
const deleted = duplicate ? systemsLib.deleteSetupFromLibrary(duplicate.library, "setup_test_copy") : null;
check(deleted?.setups.length === 1, "deleteSetupFromLibrary did not remove the setup");
check(
  deleted?.requirements.every((requirement) => requirement.setupId === linked.id),
  "deleteSetupFromLibrary left requirements behind",
);

// --- Result -----------------------------------------------------------------

if (errors.length > 0) {
  console.error("Validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  const categories = {};
  for (const item of harvestedItems) categories[item.category] = (categories[item.category] ?? 0) + 1;
  console.log("Validation passed.");
  console.log(`Catalogue total: ${fmt(CATALOG_COUNT)} (${fmt(existingCount)} existing + ${fmt(harvestedItems.length)} harvested)`);
  console.log(`Existing groups: HikeLoad ${hikeloadCount}, HikeLab ${hikelabCount}, curated ${curatedCount}, REI ${reiCount}`);
  console.log(`Sources: ${enabledSources.length} enabled, all robots.txt checks allowed`);
  console.log(`Harvest by category: ${JSON.stringify(Object.fromEntries(Object.entries(categories).sort((a, b) => b[1] - a[1])))}`);
  console.log(`Starting points: ${STARTING_POINTS.length} across ${activityCounts.size} activities; legacy placeholders and setup lifecycle passed`);
  console.log(`Unique ids: ${ids.size}; unique brand+model keys: ${keys.size}`);
}
