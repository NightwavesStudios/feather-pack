export interface TemplateItem {
  name: string;
  brand?: string;
  model?: string;
  category: string;
  grams: number;
  qty: number;
  optional?: boolean;
  note?: string;
}

export interface SystemTemplate {
  id: string;
  name: string;
  /** Matches a seed id in SYSTEM_SEEDS, such as "sleep" or "shelter". */
  systemId: string;
  description: string;
  items: TemplateItem[];
}

export const TEMPLATES: SystemTemplate[] = [
  {
    id: "sleep-3-season",
    name: "3-season backpacking sleep system",
    systemId: "sleep",
    description: "A balanced sleep kit for spring, summer, and autumn nights.",
    items: [
      {
        name: "Sleeping bag (0 to 5 °C comfort)",
        category: "Sleep",
        grams: 850,
        qty: 1,
        note: "Choose a comfort rating below the coldest night you expect.",
      },
      { name: "Insulated sleeping pad (R-value 3 to 4)", category: "Sleep", grams: 480, qty: 1 },
      { name: "Pillow", category: "Personal & Comfort", grams: 90, qty: 1, optional: true },
      { name: "Sleeping bag liner", category: "Sleep", grams: 140, qty: 1, optional: true },
      { name: "Pad repair kit", category: "Safety & Repair", grams: 20, qty: 1, optional: true },
    ],
  },
  {
    id: "sleep-winter",
    name: "Winter sleep system",
    systemId: "sleep",
    description: "Warmer layers and higher R-value pads for freezing nights.",
    items: [
      {
        name: "Sleeping bag (-10 to -15 °C comfort)",
        category: "Sleep",
        grams: 1350,
        qty: 1,
        note: "Match the comfort rating to the coldest night you expect.",
      },
      { name: "Insulated sleeping pad (R-value 5 or higher)", category: "Sleep", grams: 650, qty: 1 },
      {
        name: "Closed-cell foam pad",
        category: "Sleep",
        grams: 350,
        qty: 1,
        note: "Adds warmth and works as a backup if the inflatable pad fails.",
      },
      { name: "Sleeping bag liner", category: "Sleep", grams: 150, qty: 1, optional: true },
      { name: "Down booties", category: "Clothing", grams: 120, qty: 1, optional: true },
      { name: "Pillow", category: "Personal & Comfort", grams: 90, qty: 1, optional: true },
      { name: "Pad repair kit", category: "Safety & Repair", grams: 20, qty: 1, optional: true },
    ],
  },
  {
    id: "shelter-backpacking-tent",
    name: "Backpacking tent shelter",
    systemId: "shelter",
    description: "A self-supporting tent kit for three-season trips.",
    items: [
      { name: "Backpacking tent (3-season)", category: "Shelter", grams: 1500, qty: 1 },
      { name: "Tent footprint", category: "Shelter", grams: 180, qty: 1, optional: true },
      { name: "Stakes and guylines", category: "Shelter", grams: 120, qty: 1 },
      { name: "Tent repair patch", category: "Safety & Repair", grams: 15, qty: 1, optional: true },
    ],
  },
  {
    id: "shelter-hammock",
    name: "Hammock shelter",
    systemId: "shelter",
    description: "A complete hammock sleep and rain setup.",
    items: [
      { name: "Hammock with bug net", category: "Shelter", grams: 900, qty: 1 },
      { name: "Tarp", category: "Shelter", grams: 450, qty: 1 },
      { name: "Whoopie sling suspension", category: "Shelter", grams: 180, qty: 1 },
      {
        name: "Tree straps",
        category: "Shelter",
        grams: 100,
        qty: 1,
        note: "Check local rules for hanging from trees.",
      },
      { name: "Underquilt", category: "Sleep", grams: 700, qty: 1 },
      { name: "Top quilt", category: "Sleep", grams: 600, qty: 1 },
      { name: "Pillow", category: "Personal & Comfort", grams: 90, qty: 1, optional: true },
    ],
  },
  {
    id: "shelter-ultralight",
    name: "Ultralight shelter",
    systemId: "shelter",
    description: "A light trekking-pole shelter for fast and solo trips.",
    items: [
      { name: "Ultralight trekking-pole shelter", category: "Shelter", grams: 550, qty: 1 },
      { name: "Trekking poles (pair)", category: "Shelter", grams: 420, qty: 1 },
      { name: "Ground sheet (Tyvek or polycro)", category: "Shelter", grams: 90, qty: 1 },
      { name: "Titanium stakes", category: "Shelter", grams: 60, qty: 1 },
      { name: "Bug net", category: "Shelter", grams: 80, qty: 1, optional: true },
      { name: "Repair tape", category: "Safety & Repair", grams: 10, qty: 1, optional: true },
    ],
  },
  {
    id: "clothing-summer",
    name: "Summer clothing system",
    systemId: "clothing",
    description: "Breathable layers for hot days and cool evenings.",
    items: [
      { name: "Sun hoodie", category: "Clothing", grams: 180, qty: 1 },
      { name: "Lightweight hiking shorts", category: "Clothing", grams: 140, qty: 1 },
      { name: "Moisture-wicking underwear", category: "Clothing", grams: 55, qty: 2 },
      { name: "Hiking socks", category: "Clothing", grams: 55, qty: 2 },
      { name: "Trail shoes", category: "Clothing", grams: 650, qty: 1 },
      { name: "Sun hat or cap", category: "Clothing", grams: 60, qty: 1 },
      { name: "Lightweight rain jacket", category: "Clothing", grams: 250, qty: 1 },
      { name: "Sunglasses", category: "Personal & Comfort", grams: 30, qty: 1, optional: true },
    ],
  },
  {
    id: "clothing-cold",
    name: "Cold-weather clothing system",
    systemId: "clothing",
    description: "Layering for wet, cold days and near-freezing camps.",
    items: [
      { name: "Merino base layer top and bottoms", category: "Clothing", grams: 300, qty: 1 },
      { name: "Fleece or grid midlayer", category: "Clothing", grams: 380, qty: 1 },
      { name: "Insulated hooded jacket", category: "Clothing", grams: 450, qty: 1 },
      { name: "Waterproof shell jacket", category: "Clothing", grams: 380, qty: 1 },
      { name: "Hiking trousers", category: "Clothing", grams: 350, qty: 1 },
      { name: "Warm hat", category: "Clothing", grams: 70, qty: 1 },
      { name: "Insulated gloves", category: "Clothing", grams: 90, qty: 1 },
      { name: "Hiking socks", category: "Clothing", grams: 60, qty: 2 },
      { name: "Insulated boots", category: "Clothing", grams: 1150, qty: 1 },
      { name: "Neck gaiter", category: "Clothing", grams: 35, qty: 1, optional: true },
    ],
  },
  {
    id: "clothing-mountaineering",
    name: "Mountaineering clothing system",
    systemId: "clothing",
    description: "A full layering system for snow, wind, and alpine starts.",
    items: [
      { name: "Base layer top and bottoms", category: "Clothing", grams: 320, qty: 1 },
      { name: "Fleece midlayer", category: "Clothing", grams: 420, qty: 1 },
      { name: "Softshell trousers", category: "Clothing", grams: 450, qty: 1 },
      { name: "Insulated belay jacket", category: "Clothing", grams: 650, qty: 1 },
      { name: "Waterproof hardshell jacket", category: "Clothing", grams: 420, qty: 1 },
      { name: "Hardshell bib trousers", category: "Clothing", grams: 350, qty: 1 },
      { name: "Balaclava", category: "Clothing", grams: 60, qty: 1 },
      { name: "Insulated gloves", category: "Clothing", grams: 180, qty: 1 },
      { name: "Mountaineering boots", category: "Clothing", grams: 1500, qty: 1 },
      { name: "Gaiters", category: "Clothing", grams: 180, qty: 1, optional: true },
    ],
  },
  {
    id: "cooking-solo",
    name: "Solo cooking system",
    systemId: "cooking",
    description: "A light one-person stove and cook kit.",
    items: [
      { name: "Canister stove", category: "Cooking", grams: 45, qty: 1 },
      { name: "Titanium pot (750 ml)", category: "Cooking", grams: 100, qty: 1 },
      { name: "Spork", category: "Cooking", grams: 15, qty: 1 },
      { name: "Lighter", category: "Cooking", grams: 20, qty: 1 },
      { name: "Fuel canister (100 g)", category: "Cooking", grams: 210, qty: 1 },
      { name: "Windscreen", category: "Cooking", grams: 30, qty: 1, optional: true },
      { name: "Pot cosy", category: "Cooking", grams: 30, qty: 1, optional: true },
    ],
  },
  {
    id: "climbing-sport",
    name: "Sport climbing kit",
    systemId: "climbing",
    description: "Rope, draws, and personal gear for bolted sport routes.",
    items: [
      { name: "Dynamic rope (70 m)", category: "Climbing", grams: 4400, qty: 1 },
      { name: "Harness", category: "Climbing", grams: 350, qty: 1 },
      { name: "Belay device", category: "Climbing", grams: 175, qty: 1 },
      { name: "Locking carabiner", category: "Climbing", grams: 60, qty: 2 },
      { name: "Quickdraws (set of 12)", category: "Climbing", grams: 850, qty: 1 },
      { name: "Chalk bag and chalk", category: "Climbing", grams: 150, qty: 1 },
      { name: "Climbing shoes", category: "Climbing", grams: 550, qty: 1 },
      { name: "Helmet", category: "Climbing", grams: 250, qty: 1, optional: true },
      { name: "Rope bag", category: "Climbing", grams: 400, qty: 1, optional: true },
    ],
  },
  {
    id: "climbing-bouldering",
    name: "Bouldering kit",
    systemId: "climbing",
    description: "Personal gear and padding for bouldering sessions.",
    items: [
      { name: "Climbing shoes", category: "Climbing", grams: 550, qty: 1 },
      { name: "Chalk bag and chalk", category: "Climbing", grams: 150, qty: 1 },
      { name: "Crash pad", category: "Climbing", grams: 3500, qty: 1 },
      { name: "Boulder brush", category: "Climbing", grams: 20, qty: 1 },
      { name: "Finger tape", category: "Safety & Repair", grams: 10, qty: 1, optional: true },
      { name: "Training towel", category: "Personal & Comfort", grams: 40, qty: 1, optional: true },
    ],
  },
];
