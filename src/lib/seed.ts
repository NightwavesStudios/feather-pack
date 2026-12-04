import type { Activity, Category, Gear, GearItem, Pack } from "../types";
import { makeCategory, makeGear, makeItemForGear, makePack } from "./factories";
import { suggestedGearValue } from "./value";

interface SeedEntry {
  gear: Gear;
  qty?: number;
  worn?: boolean;
  consumable?: boolean;
}

/**
 * Builds a starter locker and four example packs. The same locker record is
 * reused across packs, which is what makes have/need tracking useful.
 */
export function seedLibrary(): { packs: Pack[]; gear: Gear[] } {
  const gear: Gear[] = [];
  const byKey = new Map<string, Gear>();

  const get = (
    name: string,
    grams: number,
    category: string,
    activities: Activity[],
    owned = true,
  ): Gear => {
    const key = `${name.trim().toLowerCase()}::${grams}`;
    const existing = byKey.get(key);
    if (existing) {
      for (const activity of activities) {
        if (!existing.activities.includes(activity)) existing.activities.push(activity);
      }
      if (owned) existing.owned = true;
      return existing;
    }
    const entry = makeGear(name, grams, category, activities, owned, {
      value: suggestedGearValue(name),
    });
    byKey.set(key, entry);
    gear.push(entry);
    return entry;
  };

  const pack = (name: string, activity: Activity): Pack => {
    const result = makePack(name, activity);
    result.categories = [];
    return result;
  };

  const add = (target: Pack, categoryName: string, entries: SeedEntry[]) => {
    const category: Category = makeCategory(categoryName);
    category.items = entries.map(({ gear: record, qty = 1, worn = false, consumable = false }) => {
      const item: GearItem = makeItemForGear(record, qty);
      item.worn = worn;
      item.consumable = consumable;
      return item;
    });
    target.categories.push(category);
  };

  // Shared core kit ---------------------------------------------------------
  const shelter = get("Hyperlite Junction 2400", 900, "Pack & Shelter", ["backpacking"]);
  const tent = get("Durston X-Mid 1P", 790, "Shelter", ["backpacking"]);
  const groundSheet = get("Polycro ground sheet", 55, "Shelter", ["backpacking"]);
  const quilt = get("EE Enigma quilt", 450, "Sleep", ["backpacking"]);
  const pad = get("Nemo Tensor pad", 355, "Sleep", ["backpacking"]);
  const pumpSack = get("Pump sack", 60, "Sleep", ["backpacking"]);
  const pillow = get("S2S Aeros pillow", 60, "Sleep", ["backpacking"]);
  const sunHoodie = get("Sun hoodie", 150, "Clothing", ["hiking", "backpacking", "climbing"]);
  const trailRunners = get("Trail runners", 620, "Footwear", ["hiking", "backpacking", "climbing"]);
  const runningShorts = get("Running shorts", 120, "Clothing", ["hiking", "backpacking"]);
  const cap = get("Trucker cap", 55, "Clothing", ["hiking", "backpacking"]);
  const tee = get("Tee", 90, "Clothing", ["hiking"]);
  const dayShorts = get("Shorts", 110, "Clothing", ["hiking"]);
  const pot = get("Toaks 550 pot", 72, "Kitchen", ["backpacking"]);
  const stove = get("BRS-3000T stove", 25, "Kitchen", ["backpacking"]);
  const filter = get("Sawyer Squeeze", 65, "Water", ["hiking", "backpacking"]);
  const lighter = get("Mini lighter", 11, "Kitchen", ["backpacking", "camping"]);
  const fuel = get("Fuel canister (110 g)", 210, "Consumables", ["backpacking", "camping"]);
  const water = get("Water (1 L)", 1000, "Water", [
    "hiking",
    "climbing",
    "backpacking",
    "caving",
    "mountaineering",
    "camping",
  ]);
  const dinner = get("Freeze-dried dinner", 140, "Food", ["backpacking", "camping"]);
  const oatmeal = get("Oatmeal + coffee", 180, "Food", ["backpacking", "camping"]);
  const bars = get("Snack bars", 90, "Food", [
    "hiking",
    "climbing",
    "backpacking",
    "caving",
    "mountaineering",
    "camping",
  ]);
  const phone = get("iPhone", 190, "Electronics", [
    "hiking",
    "climbing",
    "backpacking",
    "caving",
    "mountaineering",
    "camping",
  ]);
  const powerBank = get("Nitecore NB10000", 150, "Electronics", ["hiking", "climbing", "backpacking"]);
  const headlamp = get("NU25 headlamp", 52, "Lighting", [
    "hiking",
    "climbing",
    "backpacking",
    "caving",
    "mountaineering",
    "camping",
  ]);
  const firstAid = get("First aid kit", 120, "Safety", [
    "hiking",
    "climbing",
    "backpacking",
    "caving",
    "mountaineering",
    "camping",
  ]);
  const toiletries = get("Toiletry kit", 90, "Hygiene", ["backpacking", "caving", "camping"]);
  const runningVest = get("18 L running vest", 240, "Packs", ["hiking", "climbing"]);
  const windShell = get("Wind shell", 120, "Clothing", ["hiking", "climbing", "mountaineering"]);
  const keys = get("Keys", 40, "Misc", ["hiking", "climbing"]);
  const dryBags = get("Dry bags", 160, "Packs", ["backpacking", "caving", "camping"]);
  const emergencyBlanket = get("Emergency blanket", 60, "Safety", [
    "hiking",
    "caving",
    "mountaineering",
  ]);

  // Climbing ----------------------------------------------------------------
  const rope = get("Dynamic rope 60 m", 3600, "Climbing", ["climbing"]);
  const harness = get("Harness", 380, "Climbing", ["climbing", "caving", "mountaineering"]);
  const belayDevice = get("Belay device", 85, "Climbing", ["climbing"]);
  const lockers = get("Locking carabiners", 55, "Climbing", ["climbing", "caving"]);
  const quickdraws = get("Quickdraws (set of 12)", 720, "Climbing", ["climbing"]);
  const chalkBag = get("Chalk bag", 80, "Climbing", ["climbing"]);
  const climbingShoes = get("Climbing shoes", 480, "Footwear", ["climbing"]);
  const approachShoes = get("Approach shoes", 700, "Footwear", ["climbing"]);
  const climbingPants = get("Climbing pants", 300, "Clothing", ["climbing"]);
  const helmet = get("Climbing helmet", 330, "Safety", ["climbing", "mountaineering"]);
  const dayPack = get("20 L daypack", 480, "Packs", ["hiking", "climbing", "caving"]);

  // Caving ------------------------------------------------------------------
  const oversuit = get("Caving oversuit", 1200, "Caving", ["caving"], false);
  const undersuit = get("Fleece undersuit", 400, "Caving", ["caving"]);
  const caveHelmet = get("Caving helmet", 450, "Safety", ["caving"]);
  const kneePads = get("Knee pads", 220, "Caving", ["caving"]);
  const caveGloves = get("Caving gloves", 90, "Caving", ["caving"]);
  const wellies = get("Wellies", 900, "Footwear", ["caving"]);
  const cowstails = get("Cowstails", 110, "Caving", ["caving"]);
  const descender = get("Descender", 220, "Caving", ["caving"]);
  const ascenders = get("Ascenders", 300, "Caving", ["caving"]);
  const caveRope = get("30 m caving rope", 2200, "Caving", ["caving"]);
  const ropeBag = get("Rope bag", 450, "Caving", ["caving"]);
  const spareBatteries = get("Spare batteries", 46, "Lighting", ["caving", "mountaineering"]);

  // Extra locker-only gear (some of it still needed) -----------------------
  get("Crampons", 900, "Mountaineering", ["mountaineering"], false);
  get("Ice axe", 420, "Mountaineering", ["mountaineering"], false);
  get("Avalanche beacon", 230, "Safety", ["mountaineering"], false);
  get("2P car-camping tent", 2100, "Shelter", ["camping"]);
  get("Camp chairs", 900, "Camp", ["camping"]);
  get("Two-burner camp stove", 4500, "Kitchen", ["camping"]);
  get("Cooler", 5000, "Kitchen", ["camping"]);
  get("Packraft", 3200, "Other", ["other"], false);

  const weekend = pack("Weekend Ultralight", "backpacking");
  add(weekend, "Pack & Shelter", [
    { gear: shelter },
    { gear: tent },
    { gear: groundSheet },
  ]);
  add(weekend, "Sleep", [{ gear: quilt }, { gear: pad }, { gear: pumpSack }, { gear: pillow }]);
  add(weekend, "Worn Clothing", [
    { gear: sunHoodie, worn: true },
    { gear: trailRunners, worn: true },
    { gear: runningShorts, worn: true },
    { gear: cap, worn: true },
  ]);
  add(weekend, "Kitchen & Water", [
    { gear: pot },
    { gear: stove },
    { gear: filter },
    { gear: lighter },
    { gear: fuel, consumable: true },
    { gear: water, consumable: true },
  ]);
  add(weekend, "Food", [
    { gear: dinner, qty: 2, consumable: true },
    { gear: oatmeal, qty: 2, consumable: true },
    { gear: bars, qty: 6, consumable: true },
  ]);
  add(weekend, "Electronics & Misc", [
    { gear: phone },
    { gear: powerBank },
    { gear: headlamp },
    { gear: firstAid },
    { gear: toiletries },
  ]);

  const dayHike = pack("Day Hike", "hiking");
  add(dayHike, "Carry", [{ gear: runningVest }]);
  add(dayHike, "Worn", [
    { gear: trailRunners, worn: true },
    { gear: dayShorts, worn: true },
    { gear: tee, worn: true },
  ]);
  add(dayHike, "Food & Water", [
    { gear: water, consumable: true },
    { gear: bars, qty: 3, consumable: true },
  ]);
  add(dayHike, "Essentials", [
    { gear: windShell },
    { gear: phone },
    { gear: keys },
    { gear: headlamp },
    { gear: firstAid },
    { gear: emergencyBlanket },
  ]);

  const climbing = pack("Climbing Day", "climbing");
  add(climbing, "Rope & Rack", [
    { gear: rope },
    { gear: harness },
    { gear: belayDevice },
    { gear: lockers },
    { gear: quickdraws },
    { gear: chalkBag },
  ]);
  add(climbing, "Worn", [
    { gear: climbingShoes, worn: true },
    { gear: approachShoes, worn: true },
    { gear: climbingPants, worn: true },
    { gear: sunHoodie, worn: true },
  ]);
  add(climbing, "Carry & Safety", [
    { gear: dayPack },
    { gear: helmet },
    { gear: firstAid },
    { gear: water, qty: 2, consumable: true },
    { gear: bars, qty: 4, consumable: true },
    { gear: phone },
    { gear: windShell },
  ]);

  const caving = pack("Caving Weekend", "caving");
  add(caving, "Cave Kit", [
    { gear: oversuit },
    { gear: undersuit },
    { gear: caveHelmet },
    { gear: kneePads },
    { gear: caveGloves },
    { gear: wellies, worn: true },
    { gear: dryBags },
  ]);
  add(caving, "Vertical Kit", [
    { gear: harness },
    { gear: cowstails },
    { gear: descender },
    { gear: ascenders },
    { gear: caveRope },
    { gear: ropeBag },
    { gear: lockers },
  ]);
  add(caving, "Light & Safety", [
    { gear: headlamp },
    { gear: spareBatteries },
    { gear: firstAid },
    { gear: emergencyBlanket },
    { gear: phone },
    { gear: water, qty: 3, consumable: true },
    { gear: bars, qty: 6, consumable: true },
  ]);

  return { packs: [weekend, dayHike, climbing, caving], gear };
}
