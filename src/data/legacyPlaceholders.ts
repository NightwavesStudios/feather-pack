import type { GearSpec } from "../types";

/**
 * Maps version 3 template placeholder product names to generic requirement
 * roles. Used only when an old library or backup upgrades to version 5.
 */
export interface LegacyPlaceholder {
  name: string;
  category: string;
  description: string;
  specs?: GearSpec[];
}

const ENTRIES: Array<[string, LegacyPlaceholder]> = [
  ["backpacking tent (3-season)", { name: "Backpacking tent", category: "Shelter", description: "A self-supporting tent with bug net and rainfly.", specs: [{ label: "Season", value: "3-season" }] }],
  ["balaclava", { name: "Balaclava", category: "Clothing", description: "Full head and face cover for wind." }],
  ["base layer top and bottoms", { name: "Base layer top and bottoms", category: "Clothing", description: "A base layer next to the skin." }],
  ["belay device", { name: "Belay device", category: "Climbing", description: "Controls the rope while belaying." }],
  ["boulder brush", { name: "Boulder brush", category: "Climbing", description: "Cleans holds and shoe rubber." }],
  ["bug net", { name: "Bug net", category: "Shelter", description: "Keeps insects out when the shelter is open." }],
  ["canister stove", { name: "Canister stove", category: "Cooking", description: "Small stove that screws onto a fuel canister." }],
  ["chalk bag and chalk", { name: "Chalk bag and chalk", category: "Climbing", description: "Grip for sweaty hands." }],
  ["climbing shoes", { name: "Climbing shoes", category: "Climbing", description: "Fitted shoes for edging and smearing." }],
  ["closed-cell foam pad", { name: "Closed-cell foam pad", category: "Sleep", description: "Adds warmth and works as a backup if the inflatable pad fails." }],
  ["crash pad", { name: "Crash pad", category: "Climbing", description: "Landing pad for boulder problems." }],
  ["down booties", { name: "Down booties", category: "Clothing", description: "Warm feet in camp on freezing nights." }],
  ["dynamic rope (70 m)", { name: "Dynamic rope", category: "Climbing", description: "Stretch rope for lead climbing.", specs: [{ label: "Length", value: "70 m" }] }],
  ["finger tape", { name: "Finger tape", category: "Safety & Repair", description: "Support tape for fingers and skin." }],
  ["fleece midlayer", { name: "Fleece midlayer", category: "Clothing", description: "A warm midlayer for cold starts." }],
  ["fleece or grid midlayer", { name: "Fleece midlayer", category: "Clothing", description: "Fleece or grid fleece to trap warmth." }],
  ["fuel canister (100 g)", { name: "Fuel canister", category: "Cooking", description: "Gas for the stove.", specs: [{ label: "Size", value: "100 g" }] }],
  ["gaiters", { name: "Gaiters", category: "Clothing", description: "Keeps snow and scree out of your boots." }],
  ["ground sheet (tyvek or polycro)", { name: "Ground sheet", category: "Shelter", description: "A light barrier under the shelter floor.", specs: [{ label: "Material", value: "Tyvek or polycro" }] }],
  ["hammock with bug net", { name: "Hammock with bug net", category: "Shelter", description: "A gathered-end or bridge hammock with insect protection." }],
  ["hardshell bib trousers", { name: "Hardshell bib trousers", category: "Clothing", description: "Storm trousers with a high bib." }],
  ["harness", { name: "Harness", category: "Climbing", description: "Sit harness for tying in and racking gear." }],
  ["helmet", { name: "Helmet", category: "Climbing", description: "Protects your head from rock and swings." }],
  ["hiking socks", { name: "Hiking socks", category: "Clothing", description: "Cushioned socks for long days on foot." }],
  ["hiking trousers", { name: "Hiking trousers", category: "Clothing", description: "Quick-drying trousers for cool days." }],
  ["insulated belay jacket", { name: "Insulated belay jacket", category: "Clothing", description: "Heavy insulation to pull on at stops." }],
  ["insulated boots", { name: "Insulated boots", category: "Clothing", description: "Warm boots for cold, wet ground." }],
  ["insulated gloves", { name: "Insulated gloves", category: "Clothing", description: "Warm gloves for cold and wind." }],
  ["insulated hooded jacket", { name: "Insulated jacket", category: "Clothing", description: "Synthetic or down insulation for cold stops." }],
  ["insulated sleeping pad (r-value 3 to 4)", { name: "Insulated sleeping pad", category: "Sleep", description: "Cushioning and warmth between you and the ground.", specs: [{ label: "R-value", value: "3 to 4" }] }],
  ["insulated sleeping pad (r-value 5 or higher)", { name: "Insulated sleeping pad", category: "Sleep", description: "High warmth from the ground for snow and ice.", specs: [{ label: "R-value", value: "5 or higher" }] }],
  ["lighter", { name: "Lighter", category: "Cooking", description: "Lights the stove and a backup fire source." }],
  ["lightweight hiking shorts", { name: "Lightweight hiking shorts", category: "Clothing", description: "Light shorts for warm days on the trail." }],
  ["lightweight rain jacket", { name: "Lightweight rain jacket", category: "Clothing", description: "Packable rain cover for sudden showers." }],
  ["locking carabiner", { name: "Locking carabiner", category: "Climbing", description: "Screw-gate or twist-lock carabiners for belay setups." }],
  ["merino base layer top and bottoms", { name: "Base layer top and bottoms", category: "Clothing", description: "Merino or synthetic base layer next to the skin." }],
  ["moisture-wicking underwear", { name: "Moisture-wicking underwear", category: "Clothing", description: "Quick-drying underwear for multi-day trips." }],
  ["mountaineering boots", { name: "Mountaineering boots", category: "Clothing", description: "Stiff boots for snow and crampons." }],
  ["neck gaiter", { name: "Neck gaiter", category: "Clothing", description: "Extra warmth for the neck and face." }],
  ["pad repair kit", { name: "Pad repair kit", category: "Safety & Repair", description: "Patches and glue for inflatable pad leaks." }],
  ["pillow", { name: "Pillow", category: "Personal & Comfort", description: "A small comfort for better sleep in camp." }],
  ["pot cosy", { name: "Pot cosy", category: "Cooking", description: "Keeps food warm while it soaks." }],
  ["quickdraws (set of 12)", { name: "Quickdraws", category: "Climbing", description: "Draws to clip the rope into bolts.", specs: [{ label: "Set", value: "12" }] }],
  ["repair tape", { name: "Repair tape", category: "Safety & Repair", description: "Patch tape for quick shelter repairs." }],
  ["rope bag", { name: "Rope bag", category: "Climbing", description: "Keeps the rope clean and off the ground." }],
  ["sleeping bag (-10 to -15 °c comfort)", { name: "Sleeping bag", category: "Sleep", description: "Deep-winter insulation for freezing nights.", specs: [{ label: "Comfort", value: "-10 to -15 °C" }] }],
  ["sleeping bag (0 to 5 °c comfort)", { name: "Sleeping bag", category: "Sleep", description: "Insulated bag for spring, summer, and autumn nights.", specs: [{ label: "Comfort", value: "0 to 5 °C" }] }],
  ["sleeping bag liner", { name: "Sleeping bag liner", category: "Sleep", description: "Adds warmth and keeps the bag clean." }],
  ["softshell trousers", { name: "Softshell trousers", category: "Clothing", description: "Stretch trousers for cold, dry conditions." }],
  ["spork", { name: "Spork", category: "Cooking", description: "One tool for eating and stirring." }],
  ["stakes and guylines", { name: "Stakes and guylines", category: "Shelter", description: "Holds the shelter steady in wind." }],
  ["sun hat or cap", { name: "Sun hat or cap", category: "Clothing", description: "Shade for your face and neck." }],
  ["sun hoodie", { name: "Sun hoodie", category: "Clothing", description: "Light, breathable coverage for strong sun." }],
  ["sunglasses", { name: "Sunglasses", category: "Personal & Comfort", description: "Eye protection for bright days." }],
  ["tarp", { name: "Tarp", category: "Shelter", description: "Rain and wind cover for the hammock." }],
  ["tent footprint", { name: "Tent footprint", category: "Shelter", description: "Protects the tent floor and adds a dry layer." }],
  ["tent repair patch", { name: "Tent repair patch", category: "Safety & Repair", description: "A quick fix for tears in the fly or floor." }],
  ["titanium pot (750 ml)", { name: "Titanium pot", category: "Cooking", description: "A light pot for boiling water and cooking.", specs: [{ label: "Size", value: "750 ml" }] }],
  ["titanium stakes", { name: "Titanium stakes", category: "Shelter", description: "Strong, light pegs for soft ground." }],
  ["top quilt", { name: "Top quilt", category: "Sleep", description: "Insulation on top of the sleeper." }],
  ["trail shoes", { name: "Trail shoes", category: "Clothing", description: "Grippy, breathable shoes for trails." }],
  ["training towel", { name: "Training towel", category: "Personal & Comfort", description: "Wipes hands and chalk between attempts." }],
  ["tree straps", { name: "Tree straps", category: "Shelter", description: "Wide straps that protect trees." }],
  ["trekking poles (pair)", { name: "Trekking poles", category: "Shelter", description: "Poles that hold up the shelter.", specs: [{ label: "Count", value: "Pair" }] }],
  ["ultralight trekking-pole shelter", { name: "Trekking-pole shelter", category: "Shelter", description: "A light shelter pitched with trekking poles." }],
  ["underquilt", { name: "Underquilt", category: "Sleep", description: "Insulation hung under the hammock." }],
  ["warm hat", { name: "Warm hat", category: "Clothing", description: "A beanie or fleece hat for cold camps." }],
  ["waterproof hardshell jacket", { name: "Waterproof hardshell jacket", category: "Clothing", description: "Storm protection for snow and wind." }],
  ["waterproof shell jacket", { name: "Waterproof shell jacket", category: "Clothing", description: "Keeps wind and rain out." }],
  ["whoopie sling suspension", { name: "Suspension", category: "Shelter", description: "Whoopie slings or straps to hang the hammock." }],
  ["windscreen", { name: "Windscreen", category: "Cooking", description: "Blocks wind to save fuel." }],
];

const LEGACY_PLACEHOLDERS = new Map(ENTRIES);

/** The generic component that an old version 3 placeholder name maps to. */
export function legacyTemplateComponent(rawName: string): LegacyPlaceholder | undefined {
  return LEGACY_PLACEHOLDERS.get(rawName.trim().toLowerCase());
}

/** True when the name was used by a version 3 template item. */
export function isLegacyTemplateName(rawName: string): boolean {
  return LEGACY_PLACEHOLDERS.has(rawName.trim().toLowerCase());
}
