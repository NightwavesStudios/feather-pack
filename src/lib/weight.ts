import type { Unit } from "../types";

export const GRAMS_PER_OUNCE = 28.349523125;
const GRAMS_PER_POUND = GRAMS_PER_OUNCE * 16;
export const MAX_WEIGHT_GRAMS = 10_000_000;

const UNIT_ALIASES: Record<string, number> = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  kilo: 1000,
  kilos: 1000,
  kilogram: 1000,
  kilograms: 1000,
  oz: GRAMS_PER_OUNCE,
  ounce: GRAMS_PER_OUNCE,
  ounces: GRAMS_PER_OUNCE,
  lb: GRAMS_PER_POUND,
  lbs: GRAMS_PER_POUND,
  pound: GRAMS_PER_POUND,
  pounds: GRAMS_PER_POUND,
};

const NUMBER_PATTERN = String.raw`(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:[.,]\d+)?)`;
const PLAIN_TERM = new RegExp(`^(${NUMBER_PATTERN})\\s*([a-z]+)?$`);
const POUND_OUNCE_TERM = new RegExp(
  `^(${NUMBER_PATTERN})\\s*(?:lbs?|pounds?)\\s+(${NUMBER_PATTERN})\\s*(?:oz|ounces?)$`,
);

function numberFromToken(token: string): number | null {
  if (/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(token)) return Number(token.replace(/,/g, ""));
  if (/^\d+(?:\.\d+)?$/.test(token)) return Number(token);
  if (/^\d+,\d+$/.test(token)) {
    const [whole, fraction] = token.split(",");
    // "1,000" is a thousands separator; "2,4" is a decimal comma.
    if (fraction.length === 3 && !whole.startsWith("0")) return Number(`${whole}${fraction}`);
    return Number(`${whole}.${fraction}`);
  }
  return null;
}

function toGrams(value: number, factor: number): number | null {
  if (!Number.isFinite(value)) return null;
  const grams = Math.round(value * factor);
  if (!Number.isFinite(grams) || grams > MAX_WEIGHT_GRAMS) return null;
  return grams;
}

/**
 * Accepts "450", "450 g", "1.2 kg", "1,000 g", "2,4 kg", "12 oz", "1 lb 2 oz".
 * Bare numbers use the current display unit. Returns grams, or null if invalid.
 */
export function parseWeight(raw: string, defaultUnit: Unit): number | null {
  const text = raw.trim().toLowerCase();
  if (!text) return 0;

  const poundOunce = text.match(POUND_OUNCE_TERM);
  if (poundOunce) {
    const pounds = numberFromToken(poundOunce[1]);
    const ounces = numberFromToken(poundOunce[2]);
    if (pounds === null || ounces === null) return null;
    return toGrams(pounds * GRAMS_PER_POUND + ounces * GRAMS_PER_OUNCE, 1);
  }

  const term = text.match(PLAIN_TERM);
  if (!term) return null;
  const value = numberFromToken(term[1]);
  if (value === null) return null;

  const unitToken = term[2];
  if (unitToken) {
    const factor = UNIT_ALIASES[unitToken];
    return factor ? toGrams(value, factor) : null;
  }

  const bareFactor =
    defaultUnit === "metric" ? 1 : defaultUnit === "imperial" ? GRAMS_PER_OUNCE : GRAMS_PER_POUND;
  return toGrams(value, bareFactor);
}

function trimmed(value: number, digits: number): string {
  return String(Number(value.toFixed(digits)));
}

export function formatWeight(grams: number, unit: Unit): string {
  const safe = Number.isFinite(grams) ? Math.max(0, grams) : 0;
  if (unit === "metric") {
    return safe >= 1000 ? `${trimmed(safe / 1000, 2)} kg` : `${Math.round(safe)} g`;
  }
  if (unit === "pounds") {
    return safe === 0 ? "0 lb" : `${trimmed(safe / GRAMS_PER_POUND, 2)} lb`;
  }
  const ounces = safe / GRAMS_PER_OUNCE;
  if (ounces >= 16) return `${trimmed(ounces / 16, 2)} lb`;
  return `${trimmed(ounces, 1)} oz`;
}

/** The editable number shown inside a weight field, in the current unit. */
export function formatWeightInput(grams: number, unit: Unit): string {
  if (!grams) return "";
  if (unit === "metric") return String(Math.round(grams));
  if (unit === "pounds") return String(Math.round((grams / GRAMS_PER_POUND) * 100) / 100);
  return String(Math.round((grams / GRAMS_PER_OUNCE) * 10) / 10);
}

export function unitSuffix(unit: Unit): string {
  if (unit === "metric") return "g";
  return unit === "imperial" ? "oz" : "lb";
}
