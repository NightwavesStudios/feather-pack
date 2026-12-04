/** Starter values in USD. Existing libraries without values are migrated from this map. */
export const SUGGESTED_GEAR_VALUES: Record<string, number> = {
  "Hyperlite Junction 2400": 399,
  "Durston X-Mid 1P": 299,
  "Polycro ground sheet": 15,
  "EE Enigma quilt": 399,
  "Nemo Tensor pad": 200,
  "Pump sack": 35,
  "S2S Aeros pillow": 50,
  "Sun hoodie": 65,
  "Trail runners": 160,
  "Running shorts": 60,
  "Trucker cap": 35,
  Tee: 35,
  Shorts: 50,
  "Toaks 550 pot": 30,
  "BRS-3000T stove": 20,
  "Sawyer Squeeze": 40,
  "Mini lighter": 3,
  "Fuel canister (110 g)": 8,
  "Water (1 L)": 2,
  "Freeze-dried dinner": 12,
  "Oatmeal + coffee": 5,
  "Snack bars": 3,
  iPhone: 999,
  "Nitecore NB10000": 70,
  "NU25 headlamp": 40,
  "First aid kit": 35,
  "Toiletry kit": 25,
  "18 L running vest": 150,
  "Wind shell": 100,
  Keys: 0,
  "Dry bags": 30,
  "Emergency blanket": 10,
  "Dynamic rope 60 m": 220,
  Harness: 80,
  "Belay device": 40,
  "Locking carabiners": 20,
  "Quickdraws (set of 12)": 180,
  "Chalk bag": 25,
  "Climbing shoes": 150,
  "Approach shoes": 130,
  "Climbing pants": 90,
  "Climbing helmet": 70,
  "20 L daypack": 90,
  "Caving oversuit": 250,
  "Fleece undersuit": 70,
  "Caving helmet": 90,
  "Knee pads": 45,
  "Caving gloves": 25,
  Wellies: 60,
  Cowstails: 40,
  Descender: 70,
  Ascenders: 150,
  "30 m caving rope": 120,
  "Rope bag": 45,
  "Spare batteries": 8,
  Crampons: 150,
  "Ice axe": 90,
  "Avalanche beacon": 300,
  "2P car-camping tent": 350,
  "Camp chairs": 60,
  "Two-burner camp stove": 120,
  Cooler: 80,
  Packraft: 900,
};

export function suggestedGearValue(name: string): number {
  return SUGGESTED_GEAR_VALUES[name.trim()] ?? 0;
}

/** Parses a value field. Blank means "not priced yet"; invalid input returns null. */
export function parseValue(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, "");
  if (!cleaned) return 0;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return Math.min(1_000_000, Math.round(parsed * 100) / 100);
}

export function formatValue(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  const hasCents = Math.round(safe * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(safe);
}
