import type { GearSpec } from "../types";

export interface TemplateComponent {
  /** Generic functional role, such as "Pillow" or "Shelter". */
  name: string;
  category: string;
  qty: number;
  optional?: boolean;
  /** What this component does in the system. */
  description?: string;
  /** Suggested criteria for choosing a product. Not product specs. */
  specs?: GearSpec[];
  /** Extra advice shown with the requirement. */
  note?: string;
  /**
   * Names used by version 3 templates for the same component. Used only when
   * migrating old libraries and backups.
   */
  legacyNames?: string[];
}

export interface SystemTemplate {
  id: string;
  name: string;
  /** Matches a seed id in SYSTEM_SEEDS, such as "sleep" or "shelter". */
  systemId: string;
  description: string;
  components: TemplateComponent[];
}

export const TEMPLATES: SystemTemplate[] = [
  {
    id: "sleep-3-season",
    name: "3-season backpacking sleep system",
    systemId: "sleep",
    description: "A balanced sleep kit for spring, summer, and autumn nights.",
    components: [
      {
        name: "Sleeping bag",
        category: "Sleep",
        qty: 1,
        description: "Insulated bag for spring, summer, and autumn nights.",
        specs: [{ label: "Comfort", value: "0 to 5 °C" }],
        note: "Choose a comfort rating below the coldest night you expect.",
        legacyNames: ["Sleeping bag (0 to 5 °C comfort)"],
      },
      {
        name: "Insulated sleeping pad",
        category: "Sleep",
        qty: 1,
        description: "Cushioning and warmth between you and the ground.",
        specs: [{ label: "R-value", value: "3 to 4" }],
        legacyNames: ["Insulated sleeping pad (R-value 3 to 4)"],
      },
      {
        name: "Pillow",
        category: "Personal & Comfort",
        qty: 1,
        optional: true,
        description: "A small comfort for better sleep in camp.",
        legacyNames: ["Pillow"],
      },
      {
        name: "Sleeping bag liner",
        category: "Sleep",
        qty: 1,
        optional: true,
        description: "Adds warmth and keeps the bag clean.",
        legacyNames: ["Sleeping bag liner"],
      },
      {
        name: "Pad repair kit",
        category: "Safety & Repair",
        qty: 1,
        optional: true,
        description: "Patches and glue for inflatable pad leaks.",
        legacyNames: ["Pad repair kit"],
      },
    ],
  },
  {
    id: "sleep-winter",
    name: "Winter sleep system",
    systemId: "sleep",
    description: "Warmer layers and higher R-value pads for freezing nights.",
    components: [
      {
        name: "Sleeping bag",
        category: "Sleep",
        qty: 1,
        description: "Deep-winter insulation for freezing nights.",
        specs: [{ label: "Comfort", value: "-10 to -15 °C" }],
        note: "Match the comfort rating to the coldest night you expect.",
        legacyNames: ["Sleeping bag (-10 to -15 °C comfort)"],
      },
      {
        name: "Insulated sleeping pad",
        category: "Sleep",
        qty: 1,
        description: "High warmth from the ground for snow and ice.",
        specs: [{ label: "R-value", value: "5 or higher" }],
        legacyNames: ["Insulated sleeping pad (R-value 5 or higher)"],
      },
      {
        name: "Closed-cell foam pad",
        category: "Sleep",
        qty: 1,
        description: "Adds warmth and works as a backup if the inflatable pad fails.",
        legacyNames: ["Closed-cell foam pad"],
      },
      {
        name: "Sleeping bag liner",
        category: "Sleep",
        qty: 1,
        optional: true,
        description: "Adds warmth and keeps the bag clean.",
        legacyNames: ["Sleeping bag liner"],
      },
      {
        name: "Down booties",
        category: "Clothing",
        qty: 1,
        optional: true,
        description: "Warm feet in camp on freezing nights.",
        legacyNames: ["Down booties"],
      },
      {
        name: "Pillow",
        category: "Personal & Comfort",
        qty: 1,
        optional: true,
        description: "A small comfort for better sleep in camp.",
        legacyNames: ["Pillow"],
      },
      {
        name: "Pad repair kit",
        category: "Safety & Repair",
        qty: 1,
        optional: true,
        description: "Patches and glue for inflatable pad leaks.",
        legacyNames: ["Pad repair kit"],
      },
    ],
  },
  {
    id: "shelter-backpacking-tent",
    name: "Backpacking tent shelter",
    systemId: "shelter",
    description: "A self-supporting tent kit for three-season trips.",
    components: [
      {
        name: "Backpacking tent",
        category: "Shelter",
        qty: 1,
        description: "A self-supporting tent with bug net and rainfly.",
        specs: [{ label: "Season", value: "3-season" }],
        legacyNames: ["Backpacking tent (3-season)"],
      },
      {
        name: "Tent footprint",
        category: "Shelter",
        qty: 1,
        optional: true,
        description: "Protects the tent floor and adds a dry layer.",
        legacyNames: ["Tent footprint"],
      },
      {
        name: "Stakes and guylines",
        category: "Shelter",
        qty: 1,
        description: "Holds the shelter steady in wind.",
        legacyNames: ["Stakes and guylines"],
      },
      {
        name: "Tent repair patch",
        category: "Safety & Repair",
        qty: 1,
        optional: true,
        description: "A quick fix for tears in the fly or floor.",
        legacyNames: ["Tent repair patch"],
      },
    ],
  },
  {
    id: "shelter-hammock",
    name: "Hammock shelter",
    systemId: "shelter",
    description: "A complete hammock sleep and rain setup.",
    components: [
      {
        name: "Hammock with bug net",
        category: "Shelter",
        qty: 1,
        description: "A gathered-end or bridge hammock with insect protection.",
        legacyNames: ["Hammock with bug net"],
      },
      {
        name: "Tarp",
        category: "Shelter",
        qty: 1,
        description: "Rain and wind cover for the hammock.",
        legacyNames: ["Tarp"],
      },
      {
        name: "Suspension",
        category: "Shelter",
        qty: 1,
        description: "Whoopie slings or straps to hang the hammock.",
        legacyNames: ["Whoopie sling suspension"],
      },
      {
        name: "Tree straps",
        category: "Shelter",
        qty: 1,
        description: "Wide straps that protect trees.",
        note: "Check local rules for hanging from trees.",
        legacyNames: ["Tree straps"],
      },
      {
        name: "Underquilt",
        category: "Sleep",
        qty: 1,
        description: "Insulation hung under the hammock.",
        legacyNames: ["Underquilt"],
      },
      {
        name: "Top quilt",
        category: "Sleep",
        qty: 1,
        description: "Insulation on top of the sleeper.",
        legacyNames: ["Top quilt"],
      },
      {
        name: "Pillow",
        category: "Personal & Comfort",
        qty: 1,
        optional: true,
        description: "A small comfort for better sleep in camp.",
        legacyNames: ["Pillow"],
      },
    ],
  },
  {
    id: "shelter-ultralight",
    name: "Ultralight shelter",
    systemId: "shelter",
    description: "A light trekking-pole shelter for fast and solo trips.",
    components: [
      {
        name: "Trekking-pole shelter",
        category: "Shelter",
        qty: 1,
        description: "A light shelter pitched with trekking poles.",
        legacyNames: ["Ultralight trekking-pole shelter"],
      },
      {
        name: "Trekking poles",
        category: "Shelter",
        qty: 1,
        description: "Poles that hold up the shelter.",
        specs: [{ label: "Count", value: "Pair" }],
        legacyNames: ["Trekking poles (pair)"],
      },
      {
        name: "Ground sheet",
        category: "Shelter",
        qty: 1,
        description: "A light barrier under the shelter floor.",
        specs: [{ label: "Material", value: "Tyvek or polycro" }],
        legacyNames: ["Ground sheet (Tyvek or polycro)"],
      },
      {
        name: "Titanium stakes",
        category: "Shelter",
        qty: 1,
        description: "Strong, light pegs for soft ground.",
        legacyNames: ["Titanium stakes"],
      },
      {
        name: "Bug net",
        category: "Shelter",
        qty: 1,
        optional: true,
        description: "Keeps insects out when the shelter is open.",
        legacyNames: ["Bug net"],
      },
      {
        name: "Repair tape",
        category: "Safety & Repair",
        qty: 1,
        optional: true,
        description: "Patch tape for quick shelter repairs.",
        legacyNames: ["Repair tape"],
      },
    ],
  },
  {
    id: "clothing-summer",
    name: "Summer clothing system",
    systemId: "clothing",
    description: "Breathable layers for hot days and cool evenings.",
    components: [
      {
        name: "Sun hoodie",
        category: "Clothing",
        qty: 1,
        description: "Light, breathable coverage for strong sun.",
        legacyNames: ["Sun hoodie"],
      },
      {
        name: "Lightweight hiking shorts",
        category: "Clothing",
        qty: 1,
        description: "Light shorts for warm days on the trail.",
        legacyNames: ["Lightweight hiking shorts"],
      },
      {
        name: "Moisture-wicking underwear",
        category: "Clothing",
        qty: 2,
        description: "Quick-drying underwear for multi-day trips.",
        legacyNames: ["Moisture-wicking underwear"],
      },
      {
        name: "Hiking socks",
        category: "Clothing",
        qty: 2,
        description: "Cushioned socks for long days on foot.",
        legacyNames: ["Hiking socks"],
      },
      {
        name: "Trail shoes",
        category: "Clothing",
        qty: 1,
        description: "Grippy, breathable shoes for trails.",
        legacyNames: ["Trail shoes"],
      },
      {
        name: "Sun hat or cap",
        category: "Clothing",
        qty: 1,
        description: "Shade for your face and neck.",
        legacyNames: ["Sun hat or cap"],
      },
      {
        name: "Lightweight rain jacket",
        category: "Clothing",
        qty: 1,
        description: "Packable rain cover for sudden showers.",
        legacyNames: ["Lightweight rain jacket"],
      },
      {
        name: "Sunglasses",
        category: "Personal & Comfort",
        qty: 1,
        optional: true,
        description: "Eye protection for bright days.",
        legacyNames: ["Sunglasses"],
      },
    ],
  },
  {
    id: "clothing-cold",
    name: "Cold-weather clothing system",
    systemId: "clothing",
    description: "Layering for wet, cold days and near-freezing camps.",
    components: [
      {
        name: "Base layer top and bottoms",
        category: "Clothing",
        qty: 1,
        description: "Merino or synthetic base layer next to the skin.",
        legacyNames: ["Merino base layer top and bottoms"],
      },
      {
        name: "Fleece midlayer",
        category: "Clothing",
        qty: 1,
        description: "Fleece or grid fleece to trap warmth.",
        legacyNames: ["Fleece or grid midlayer"],
      },
      {
        name: "Insulated jacket",
        category: "Clothing",
        qty: 1,
        description: "Synthetic or down insulation for cold stops.",
        legacyNames: ["Insulated hooded jacket"],
      },
      {
        name: "Waterproof shell jacket",
        category: "Clothing",
        qty: 1,
        description: "Keeps wind and rain out.",
        legacyNames: ["Waterproof shell jacket"],
      },
      {
        name: "Hiking trousers",
        category: "Clothing",
        qty: 1,
        description: "Quick-drying trousers for cool days.",
        legacyNames: ["Hiking trousers"],
      },
      {
        name: "Warm hat",
        category: "Clothing",
        qty: 1,
        description: "A beanie or fleece hat for cold camps.",
        legacyNames: ["Warm hat"],
      },
      {
        name: "Insulated gloves",
        category: "Clothing",
        qty: 1,
        description: "Warm gloves for cold and wind.",
        legacyNames: ["Insulated gloves"],
      },
      {
        name: "Hiking socks",
        category: "Clothing",
        qty: 2,
        description: "Warm socks for cold days on foot.",
        legacyNames: ["Hiking socks"],
      },
      {
        name: "Insulated boots",
        category: "Clothing",
        qty: 1,
        description: "Warm boots for cold, wet ground.",
        legacyNames: ["Insulated boots"],
      },
      {
        name: "Neck gaiter",
        category: "Clothing",
        qty: 1,
        optional: true,
        description: "Extra warmth for the neck and face.",
        legacyNames: ["Neck gaiter"],
      },
    ],
  },
  {
    id: "clothing-mountaineering",
    name: "Mountaineering clothing system",
    systemId: "clothing",
    description: "A full layering system for snow, wind, and alpine starts.",
    components: [
      {
        name: "Base layer top and bottoms",
        category: "Clothing",
        qty: 1,
        description: "A base layer next to the skin.",
        legacyNames: ["Base layer top and bottoms"],
      },
      {
        name: "Fleece midlayer",
        category: "Clothing",
        qty: 1,
        description: "A warm midlayer for cold starts.",
        legacyNames: ["Fleece midlayer"],
      },
      {
        name: "Softshell trousers",
        category: "Clothing",
        qty: 1,
        description: "Stretch trousers for cold, dry conditions.",
        legacyNames: ["Softshell trousers"],
      },
      {
        name: "Insulated belay jacket",
        category: "Clothing",
        qty: 1,
        description: "Heavy insulation to pull on at stops.",
        legacyNames: ["Insulated belay jacket"],
      },
      {
        name: "Waterproof hardshell jacket",
        category: "Clothing",
        qty: 1,
        description: "Storm protection for snow and wind.",
        legacyNames: ["Waterproof hardshell jacket"],
      },
      {
        name: "Hardshell bib trousers",
        category: "Clothing",
        qty: 1,
        description: "Storm trousers with a high bib.",
        legacyNames: ["Hardshell bib trousers"],
      },
      {
        name: "Balaclava",
        category: "Clothing",
        qty: 1,
        description: "Full head and face cover for wind.",
        legacyNames: ["Balaclava"],
      },
      {
        name: "Insulated gloves",
        category: "Clothing",
        qty: 1,
        description: "Warm gloves for cold and wind.",
        legacyNames: ["Insulated gloves"],
      },
      {
        name: "Mountaineering boots",
        category: "Clothing",
        qty: 1,
        description: "Stiff boots for snow and crampons.",
        legacyNames: ["Mountaineering boots"],
      },
      {
        name: "Gaiters",
        category: "Clothing",
        qty: 1,
        optional: true,
        description: "Keeps snow and scree out of your boots.",
        legacyNames: ["Gaiters"],
      },
    ],
  },
  {
    id: "cooking-solo",
    name: "Solo cooking system",
    systemId: "cooking",
    description: "A light one-person stove and cook kit.",
    components: [
      {
        name: "Canister stove",
        category: "Cooking",
        qty: 1,
        description: "Small stove that screws onto a fuel canister.",
        legacyNames: ["Canister stove"],
      },
      {
        name: "Titanium pot",
        category: "Cooking",
        qty: 1,
        description: "A light pot for boiling water and cooking.",
        specs: [{ label: "Size", value: "750 ml" }],
        legacyNames: ["Titanium pot (750 ml)"],
      },
      {
        name: "Spork",
        category: "Cooking",
        qty: 1,
        description: "One tool for eating and stirring.",
        legacyNames: ["Spork"],
      },
      {
        name: "Lighter",
        category: "Cooking",
        qty: 1,
        description: "Lights the stove and a backup fire source.",
        legacyNames: ["Lighter"],
      },
      {
        name: "Fuel canister",
        category: "Cooking",
        qty: 1,
        description: "Gas for the stove.",
        specs: [{ label: "Size", value: "100 g" }],
        legacyNames: ["Fuel canister (100 g)"],
      },
      {
        name: "Windscreen",
        category: "Cooking",
        qty: 1,
        optional: true,
        description: "Blocks wind to save fuel.",
        legacyNames: ["Windscreen"],
      },
      {
        name: "Pot cosy",
        category: "Cooking",
        qty: 1,
        optional: true,
        description: "Keeps food warm while it soaks.",
        legacyNames: ["Pot cosy"],
      },
    ],
  },
  {
    id: "climbing-sport",
    name: "Sport climbing kit",
    systemId: "climbing",
    description: "Rope, draws, and personal gear for bolted sport routes.",
    components: [
      {
        name: "Dynamic rope",
        category: "Climbing",
        qty: 1,
        description: "Stretch rope for lead climbing.",
        specs: [{ label: "Length", value: "70 m" }],
        legacyNames: ["Dynamic rope (70 m)"],
      },
      {
        name: "Harness",
        category: "Climbing",
        qty: 1,
        description: "Sit harness for tying in and racking gear.",
        legacyNames: ["Harness"],
      },
      {
        name: "Belay device",
        category: "Climbing",
        qty: 1,
        description: "Controls the rope while belaying.",
        legacyNames: ["Belay device"],
      },
      {
        name: "Locking carabiner",
        category: "Climbing",
        qty: 2,
        description: "Screw-gate or twist-lock carabiners for belay setups.",
        legacyNames: ["Locking carabiner"],
      },
      {
        name: "Quickdraws",
        category: "Climbing",
        qty: 1,
        description: "Draws to clip the rope into bolts.",
        specs: [{ label: "Set", value: "12" }],
        legacyNames: ["Quickdraws (set of 12)"],
      },
      {
        name: "Chalk bag and chalk",
        category: "Climbing",
        qty: 1,
        description: "Grip for sweaty hands.",
        legacyNames: ["Chalk bag and chalk"],
      },
      {
        name: "Climbing shoes",
        category: "Climbing",
        qty: 1,
        description: "Fitted shoes for edging and smearing.",
        legacyNames: ["Climbing shoes"],
      },
      {
        name: "Helmet",
        category: "Climbing",
        qty: 1,
        optional: true,
        description: "Protects your head from rock and swings.",
        legacyNames: ["Helmet"],
      },
      {
        name: "Rope bag",
        category: "Climbing",
        qty: 1,
        optional: true,
        description: "Keeps the rope clean and off the ground.",
        legacyNames: ["Rope bag"],
      },
    ],
  },
  {
    id: "climbing-bouldering",
    name: "Bouldering kit",
    systemId: "climbing",
    description: "Personal gear and padding for bouldering sessions.",
    components: [
      {
        name: "Climbing shoes",
        category: "Climbing",
        qty: 1,
        description: "Fitted shoes for edging and smearing.",
        legacyNames: ["Climbing shoes"],
      },
      {
        name: "Chalk bag and chalk",
        category: "Climbing",
        qty: 1,
        description: "Grip for sweaty hands.",
        legacyNames: ["Chalk bag and chalk"],
      },
      {
        name: "Crash pad",
        category: "Climbing",
        qty: 1,
        description: "Landing pad for boulder problems.",
        legacyNames: ["Crash pad"],
      },
      {
        name: "Boulder brush",
        category: "Climbing",
        qty: 1,
        description: "Cleans holds and shoe rubber.",
        legacyNames: ["Boulder brush"],
      },
      {
        name: "Finger tape",
        category: "Safety & Repair",
        qty: 1,
        optional: true,
        description: "Support tape for fingers and skin.",
        legacyNames: ["Finger tape"],
      },
      {
        name: "Training towel",
        category: "Personal & Comfort",
        qty: 1,
        optional: true,
        description: "Wipes hands and chalk between attempts.",
        legacyNames: ["Training towel"],
      },
    ],
  },
];

const LEGACY_COMPONENTS = new Map<string, TemplateComponent>();
const LEGACY_NAMES = new Set<string>();

for (const template of TEMPLATES) {
  for (const component of template.components) {
    for (const legacyName of component.legacyNames ?? []) {
      const key = legacyName.trim().toLowerCase();
      LEGACY_NAMES.add(key);
      if (!LEGACY_COMPONENTS.has(key)) LEGACY_COMPONENTS.set(key, component);
    }
  }
}

/** The generic component that an old version 3 placeholder name maps to. */
export function legacyTemplateComponent(rawName: string): TemplateComponent | undefined {
  return LEGACY_COMPONENTS.get(rawName.trim().toLowerCase());
}

/** True when the name was used by a version 3 template item. */
export function isLegacyTemplateName(rawName: string): boolean {
  return LEGACY_NAMES.has(rawName.trim().toLowerCase());
}

export function templateCounts(template: SystemTemplate): {
  total: number;
  required: number;
  optional: number;
} {
  const optional = template.components.filter((component) => component.optional).length;
  return { total: template.components.length, required: template.components.length - optional, optional };
}
