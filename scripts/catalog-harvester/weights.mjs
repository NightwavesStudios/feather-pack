/**
 * Weight and text helpers for the catalogue harvester.
 *
 * Product descriptions from brand stores state weight in many formats:
 * "Weight: 12.4 oz / 352 g", "Packed weight: 1 lb 5 oz (595 g)",
 * "Weighing just 18.6 ounces", "Weight (oz) 1.3", "A 16 g pouch".
 * These helpers read only the listed weight and convert it to grams.
 */

export function decodeEntities(value) {
  return String(value ?? "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&ndash;|&#8211;/gi, "-")
    .replace(/&mdash;|&#8212;/gi, "-")
    .replace(/&times;/gi, "x")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

export function htmlToText(html) {
  return decodeEntities(
    String(html ?? "")
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|tr|h[1-6]|table|ul|ol|section|article)>/gi, "\n")
      .replace(/<\/(td|th)>/gi, " | ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

const UNIT_GRAMS = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  kilogram: 1000,
  kilograms: 1000,
  oz: 28.3495,
  ounce: 28.3495,
  ounces: 28.3495,
  lb: 453.592,
  lbs: 453.592,
  pound: 453.592,
  pounds: 453.592,
};

function canonicalUnit(unit) {
  const u = unit.toLowerCase().replace(/s$/, "");
  if (u === "ounce") return "oz";
  if (u === "pound") return "lb";
  if (u === "kilogram") return "kg";
  if (u === "gram") return "g";
  return u;
}

/** Parse one weight expression at the start of the string. */
function parseExpr(text) {
  // Compound: "1 lb 5 oz", "2 pounds 4 ounces", "1 lb 5 oz (595 g)"
  let match = text.match(/^((?:\d+(?:\.\d+)?|\.\d+))\s*(lbs?|pounds?|kg|kilograms?)\s*(?:[,.]?\s*(?:and\s+)?)?((?:\d+(?:\.\d+)?|\.\d+))\s*(oz|ounces?|g|grams?)\b/i);
  if (match) {
    const first = match[2].toLowerCase();
    if (first.startsWith("lb") || first.startsWith("pound")) {
      return {
        grams: Number(match[1]) * 453.592 + Number(match[3]) * UNIT_GRAMS[canonicalUnit(match[4])],
        text: match[0],
        unit: "lb",
      };
    }
  }
  // Range: "2-3 oz", "12 to 14 oz"
  match = text.match(/^((?:\d+(?:\.\d+)?|\.\d+))\s*(?:-|–|to)\s*((?:\d+(?:\.\d+)?|\.\d+))\s*(kg|kilograms?|g|grams?|oz|ounces?|lbs?|pounds?)\b/i);
  if (match) {
    const unit = canonicalUnit(match[3]);
    return {
      grams: ((Number(match[1]) + Number(match[2])) / 2) * UNIT_GRAMS[unit],
      text: match[0],
      unit,
    };
  }
  // Single value
  match = text.match(/^((?:\d+(?:\.\d+)?|\.\d+))\s*(kg|kilograms?|g|grams?|oz|ounces?|lbs?|pounds?)\b/i);
  if (match) {
    const unit = canonicalUnit(match[2]);
    return { grams: Number(match[1]) * UNIT_GRAMS[unit], text: match[0], unit };
  }
  return null;
}

/** Prefer the metric value when a phrase lists two close values, such as "9 oz (255 g)". */
function normalizeExpr(text) {
  const first = parseExpr(text);
  if (!first) return null;
  const rest = text.slice(first.text.length);
  const alternate = rest.match(/^[\s(\[/|,–-]{0,4}(?:about\s+|approx\.?\s+)?((?:\d+(?:\.\d+)?|\.\d+))\s*(kg|kilograms?|g|grams?|oz|ounces?|lbs?|pounds?)\b/i);
  if (!alternate) return first;
  const unit = canonicalUnit(alternate[2]);
  const grams = Number(alternate[1]) * UNIT_GRAMS[unit];
  const close = Math.abs(grams - first.grams) / Math.max(1, first.grams, grams) < 0.15;
  if (!close) return first;
  const firstIsMetric = first.unit === "g" || first.unit === "kg";
  const altIsMetric = unit === "g" || unit === "kg";
  if (altIsMetric && !firstIsMetric) return { grams, text: `${first.text} ${alternate[0]}`, unit };
  return first;
}

const QUALIFIER_BEFORE = /(capacity|limit|max(?:imum)?|rated|load|fill|fabric|basis|denier|gsm|g\/m|temperature|temp|price|cost|payload|holding|holds?|supports?)\s*(?:weight)?\s*[:\-]?\s*$/i;
const PREFIX_DISQUALIFIER = /\b(capacity|limit|maximum|max|load|rated|up to|holds?|supports?)\b/i;

function pushCandidate(out, grams, raw, index, kind) {
  if (!Number.isFinite(grams) || grams < 0.5 || grams > 80000) return;
  out.push({ grams: Math.round(grams), raw: raw.replace(/\s+/g, " ").trim(), index, kind });
}

export function extractWeights(rawText) {
  const text = String(rawText ?? "");
  const out = [];

  // 1. Values introduced by a weight word.
  const keyword = /\b(weight|weighs?|weighing|wt\.?)\b/gi;
  let match;
  while ((match = keyword.exec(text))) {
    const start = match.index;
    const end = keyword.lastIndex;
    const before = text.slice(Math.max(0, start - 50), start);
    const after = text.slice(end, end + 100);
    if (/(fill|fabric|basis|max(?:imum)?|capacity|limit|load)\s*$/i.test(before)) continue;
    if (/\b(base|carry|carrying|suggested|recommended)\s*$/i.test(before)) continue;
    if (/\b(max(?:imum)?|capacity|limit|load|base|carry|carrying|suggested|recommended)\b[^.;\n]{0,22}$/i.test(before)) continue;
    if (QUALIFIER_BEFORE.test(before)) continue;
    if (/^\s*(capacity|limit|rating)\b/i.test(after)) continue;
    if (/^\s*\((oz|g|grams?|kg|lbs?|pounds?)\)\s*[:=]?\s*/i.test(after)) {
      const unitMatch = after.match(/^\s*\((oz|g|grams?|kg|lbs?|pounds?)\)\s*[:=]?\s*(\d+(?:\.\d+)?)/i);
      if (unitMatch) {
        const unit = canonicalUnit(unitMatch[1]);
        pushCandidate(out, Number(unitMatch[2]) * UNIT_GRAMS[unit], `${match[0]} ${unitMatch[0]}`, start, "keyword");
      }
      continue;
    }
    const window = after.slice(0, 55);
    let numberIndex = window.search(/\d/);
    if (numberIndex < 0 || numberIndex > 34) continue;
    let prefix = window.slice(0, numberIndex);
    if (/(?:^|[\s:(\[|])\.$/.test(prefix)) numberIndex -= 1;
    prefix = window.slice(0, numberIndex);
    if (/[^a-z0-9\s:().,\-–~\/|]/i.test(prefix)) continue;
    if (PREFIX_DISQUALIFIER.test(prefix)) continue;
    if (/\b(?:lb|lbs|pounds?|kg|kilograms?|g|grams?|oz|ounces?)\s*$/i.test(prefix)) continue;
    const expr = normalizeExpr(window.slice(numberIndex));
    if (!expr) continue;
    const trailing = window.slice(numberIndex + expr.text.length);
    if (/^\s*(?:\/\s*(?:m2|m²|m-?2|sq\.?\s*m)|per\s+(?:square\s+)?met(?:er|re)|gsm)\b/i.test(trailing)) continue;
    if (/^\s*(?:fill|fabric|shell|lining|insulation)\b/i.test(trailing)) continue;
    if (/^\s*(?:lighter|heavier|more|less|thicker|thinner|longer|shorter|wider|narrower|stronger|faster|than)\b/i.test(trailing)) continue;
    pushCandidate(out, expr.grams, `${match[0]} ${window.slice(0, numberIndex + expr.text.length)}`, start, "keyword");
  }

  // 1b. A leading spec line, such as "26.2 oz - 743 g Pack".
  const lineStart = /(?:^|\n)\s*(\d+(?:\.\d+)?\s*(?:kg|kilograms?|g|grams?|oz|ounces?|lbs?|pounds?)\b)/gi;
  while ((match = lineStart.exec(text))) {
    const at = match.index + match[0].indexOf(match[1]);
    const expr = normalizeExpr(text.slice(at));
    if (!expr) continue;
    const after = text.slice(at + expr.text.length, at + expr.text.length + 18);
    if (/^(?![\s|,;/)\]\-–]|pack\b|weight\b|$)/i.test(after)) continue;
    if (/^\s*(fill|fabric|denier|down|shell|lining|waterproof|silnylon|dyneema|per\s)/i.test(after)) continue;
    pushCandidate(out, expr.grams, expr.text, at, "line");
  }

  // 2. "At just 15 lbs", "only 12 oz", "weighs in at 8 oz".
  const loose = /\b(?:at\s+just|just|only|under|about|around|approx\.?|approximately|weighs?\s+(?:in\s+)?at|weighing\s+(?:in\s+)?at)\s+(\d+(?:\.\d+)?)\s*(kg|kilograms?|g|grams?|oz|ounces?|lbs?|pounds?)\b/gi;
  while ((match = loose.exec(text))) {
    const before = text.slice(Math.max(0, match.index - 45), match.index);
    if (PREFIX_DISQUALIFIER.test(before)) continue;
    if (/(fill|fabric|basis)\s+$/i.test(before)) continue;
    const afterLoose = text.slice(match.index + match[0].length, match.index + match[0].length + 32);
    if (/^\s*(?:\/\s*(?:m2|m²|m-?2|sq\.?\s*m)|per\s+(?:square\s+)?met(?:er|re)|gsm)\b/i.test(afterLoose)) continue;
    if (/^\s*(?:lighter|heavier|more|less|thicker|thinner|longer|shorter|wider|narrower|stronger|faster|than)\b/i.test(afterLoose)) continue;
    pushCandidate(out, Number(match[1]) * UNIT_GRAMS[canonicalUnit(match[2])], match[0], match.index, "loose");
  }

  // 3. Short descriptive phrases: "A 16 g fuel-free cooking pouch", "An 8 oz cup".
  const shortPhrase = /(?:^|[.!?]\s+)(?:A|An|Only|Just|Under|About)\s+(\d+(?:\.\d+)?)\s*(g|grams?|oz|ounces?|lb|lbs?)\b/g;
  while ((match = shortPhrase.exec(text))) {
    pushCandidate(out, Number(match[1]) * UNIT_GRAMS[canonicalUnit(match[2])], match[0], match.index, "loose");
  }

  return out;
}

/**
 * Return the most likely product weight from a product description, or null.
 * Weight-word matches win over loose matches. "Packed/total" wording wins
 * over "minimum/trail" wording, then the earliest mention wins.
 */
export function bestBodyWeight(html) {
  const text = htmlToText(html);
  if (!text) return null;
  const candidates = extractWeights(text);
  if (candidates.length === 0) return null;
  const keywordCandidates = candidates.filter((c) => c.kind === "keyword");
  const lineCandidates = candidates.filter((c) => c.kind === "line");
  const pool = keywordCandidates.length > 0 ? keywordCandidates : lineCandidates.length > 0 ? lineCandidates : candidates;
  const scored = pool.map((candidate) => {
    let score = 0;
    if (/packed|total|product|listed|item\s+weight/i.test(candidate.raw)) score += 20;
    if (/minimum|min\.|trail\s+weight/i.test(candidate.raw)) score -= 5;
    if (/fill\s+weight|fabric\s+weight/i.test(candidate.raw)) score -= 20;
    return { ...candidate, score: score - candidate.index / 1000 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0];
}
