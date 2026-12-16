import type { GearSpec } from "../types";
import { SYSTEM_SEEDS, seedForSystemId, seedSystemId } from "./systems";

export interface TemplateComponent {
  /** Generic functional role, such as "Pillow" or "Shelter". */
  name: string;
  /** Grouping label inside the kit. May use another system's name, such as "Packs & Carry". */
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

const ALL_TEMPLATES: SystemTemplate[] = [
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
        name: "Pack or bouldering bag",
        category: "Packs & Carry",
        qty: 1,
        optional: true,
        description: "Daypack or small bouldering bag for shoes, chalk, water and layers.",
        specs: [{ label: "Volume", value: "15 to 35 L" }],
        note: "Leave it out if your crash pad already carries your gear on its own straps.",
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
  {
    id: "hydration-filter-bottles",
    name: "Filter and bottles",
    systemId: "hydration",
    description: "Carry and treat water on day hikes and backpacking trips.",
    components: [
      { name: "Water filter", category: "Hydration", qty: 1, description: "Squeeze, hollow-fibre or gravity filter for backcountry water.", specs: [{ label: "Removes", value: "Bacteria and protozoa" }], note: "Check whether the filter also removes viruses." },
      { name: "Water bottles", category: "Hydration", qty: 2, description: "Reusable bottles for treated water.", specs: [{ label: "Capacity", value: "1 L each" }] },
      { name: "Water treatment tablets", category: "Hydration", qty: 1, optional: true, description: "Backup treatment if the filter fails or freezes.", note: "Follow the label wait time." },
      { name: "Collapsible water container", category: "Hydration", qty: 1, optional: true, description: "Extra storage for dry camps." },
      { name: "Filter cleaning syringe", category: "Hydration", qty: 1, optional: true, description: "Backflushes and clears the filter." },
    ],
  },
  {
    id: "hydration-bladder",
    name: "Water bladder setup",
    systemId: "hydration",
    description: "Hands-free water carry for long climbs and fast hikes.",
    components: [
      { name: "Hydration reservoir", category: "Hydration", qty: 1, description: "Bladder that fits the pack's hydration sleeve.", specs: [{ label: "Capacity", value: "2 to 3 L" }] },
      { name: "Drink tube and bite valve", category: "Hydration", qty: 1, description: "Tube and valve that connect the reservoir to your pack." },
      { name: "Reservoir cleaning brush", category: "Hydration", qty: 1, optional: true, description: "Cleans and dries the reservoir." },
      { name: "Water bottle", category: "Hydration", qty: 1, optional: true, description: "Backup water carry that is easy to refill." },
    ],
  },
  {
    id: "hydration-winter",
    name: "Winter hydration",
    systemId: "hydration",
    description: "Keep water from freezing on cold days and nights.",
    components: [
      { name: "Insulated bottle", category: "Hydration", qty: 1, description: "Double-wall bottle to slow freezing." },
      { name: "Wide-mouth bottle", category: "Hydration", qty: 1, optional: true, description: "Wide opening makes filling and breaking ice easier." },
      { name: "Bottle insulator or wool sock", category: "Hydration", qty: 1, description: "Adds insulation around the bottle." },
      { name: "Insulated reservoir and hose", category: "Hydration", qty: 1, optional: true, description: "Insulated tube and bite valve for cold-weather drinking.", note: "Blow water back into the reservoir after each sip." },
      { name: "Water treatment tablets", category: "Hydration", qty: 1, optional: true, description: "Backup treatment that works when liquid filters freeze." },
      { name: "Thermos with hot drink", category: "Hydration", qty: 1, optional: true, description: "Warm drink for stops and camp." },
    ],
  },
  {
    id: "navigation-day-hike",
    name: "Day hike navigation kit",
    systemId: "navigation",
    description: "Route finding and light for a day on trail.",
    components: [
      { name: "Map", category: "Navigation & Electronics", qty: 1, description: "Map of the route with terrain and trail detail.", specs: [{ label: "Format", value: "Paper or offline digital" }] },
      { name: "Compass", category: "Navigation & Electronics", qty: 1, description: "Backup bearing tool that works without power." },
      { name: "Smartphone with offline maps", category: "Navigation & Electronics", qty: 1, description: "Primary navigation device with saved maps and route." },
      { name: "Power bank", category: "Navigation & Electronics", qty: 1, description: "Charges phone and headlamp.", specs: [{ label: "Capacity", value: "5,000 to 10,000 mAh" }] },
      { name: "Headlamp", category: "Navigation & Electronics", qty: 1, description: "Hands-free light for late finishes." },
      { name: "Spare headlamp batteries", category: "Navigation & Electronics", qty: 1, optional: true, description: "Backup power for the headlamp." },
      { name: "Whistle", category: "Safety & Repair", qty: 1, optional: true, description: "Loud signal for emergencies." },
    ],
  },
  {
    id: "navigation-offline",
    name: "Offline navigation kit",
    systemId: "navigation",
    description: "Route tools for remote areas with little or no phone signal.",
    components: [
      { name: "Offline map set", category: "Navigation & Electronics", qty: 1, description: "Downloaded maps and route tracks for the whole area." },
      { name: "Compass", category: "Navigation & Electronics", qty: 1, description: "Backup bearing tool that works without power." },
      { name: "Smartphone with offline maps", category: "Navigation & Electronics", qty: 1, description: "Primary navigation device in a waterproof case." },
      { name: "Satellite messenger or PLB", category: "Navigation & Electronics", qty: 1, description: "Two-way messaging or emergency alert beyond cell coverage.", specs: [{ label: "Subscription", value: "Required for most messengers" }], note: "Learn how to trigger SOS before you go." },
      { name: "Power bank", category: "Navigation & Electronics", qty: 1, description: "Charges devices on multi-day trips." },
      { name: "Charging cable", category: "Navigation & Electronics", qty: 1, description: "Cable matched to your phone and devices." },
      { name: "Two-way radio", category: "Navigation & Electronics", qty: 1, optional: true, description: "Short-range communication with your group." },
    ],
  },
  {
    id: "navigation-headlamp-power",
    name: "Headlamp and power kit",
    systemId: "navigation",
    description: "Light and charging for early starts and multi-day trips.",
    components: [
      { name: "Headlamp", category: "Navigation & Electronics", qty: 1, description: "Hands-free light for trail and camp.", specs: [{ label: "Brightness", value: "200 to 400 lumens" }, { label: "Water resistance", value: "IPX4 or better" }] },
      { name: "Spare batteries or rechargeable battery", category: "Navigation & Electronics", qty: 1, description: "Backup power matched to the headlamp." },
      { name: "Power bank", category: "Navigation & Electronics", qty: 1, description: "Charges phone, headlamp and other devices." },
      { name: "Charging cable", category: "Navigation & Electronics", qty: 1, description: "Cable matched to your devices." },
      { name: "Lantern", category: "Navigation & Electronics", qty: 1, optional: true, description: "Area light for camp cooking and tent time." },
    ],
  },
  {
    id: "safety-day-kit",
    name: "Day kit",
    systemId: "safety",
    description: "Small safety and repair kit for day hikes.",
    components: [
      { name: "First aid kit", category: "Safety & Repair", qty: 1, description: "Compact kit for cuts, blisters and small injuries.", specs: [{ label: "Type", value: "Compact day kit" }] },
      { name: "Emergency blanket or bivy", category: "Safety & Repair", qty: 1, description: "Shelters an injured or benighted person from wind and rain." },
      { name: "Whistle", category: "Safety & Repair", qty: 1, description: "Loud signal that works without batteries." },
      { name: "Repair tape", category: "Safety & Repair", qty: 1, description: "Patches tears in clothing, tents and pads." },
      { name: "Pocket knife or multi-tool", category: "Safety & Repair", qty: 1, description: "Small tool for repairs and food." },
      { name: "Lighter or waterproof matches", category: "Safety & Repair", qty: 1, optional: true, description: "Backup fire source for emergencies." },
      { name: "Blister care", category: "Safety & Repair", qty: 1, optional: true, description: "Tape or patches for hot spots." },
    ],
  },
  {
    id: "safety-repair-kit",
    name: "Backcountry repair kit",
    systemId: "safety",
    description: "Tools and patches to fix gear on multi-day trips.",
    components: [
      { name: "Repair tape", category: "Safety & Repair", qty: 1, description: "Strong tape for tents, pads, jackets and poles." },
      { name: "Sewing kit", category: "Safety & Repair", qty: 1, description: "Needle, thread and safety pins for fabric repairs." },
      { name: "Multi-tool", category: "Safety & Repair", qty: 1, description: "Pliers, screwdrivers and cutters for field repairs." },
      { name: "Tent pole repair sleeve", category: "Safety & Repair", qty: 1, description: "Splints a broken tent or shelter pole." },
      { name: "Pad repair kit", category: "Safety & Repair", qty: 1, description: "Patches and glue for inflatable pad leaks." },
      { name: "Seam sealant or adhesive", category: "Safety & Repair", qty: 1, optional: true, description: "Repairs seams, holes and delaminating gear." },
      { name: "Spare buckle and cord", category: "Safety & Repair", qty: 1, optional: true, description: "Replacement buckles and cord for packs and straps." },
      { name: "Duct tape wrap", category: "Safety & Repair", qty: 1, optional: true, description: "Tape wrapped around a bottle or pole for quick repairs." },
    ],
  },
  {
    id: "safety-first-aid",
    name: "First aid kit",
    systemId: "safety",
    description: "Trail first aid supplies for small groups and longer trips.",
    components: [
      { name: "First aid kit", category: "Safety & Repair", qty: 1, description: "Group or multi-day kit with dressings, gloves and medications.", specs: [{ label: "Type", value: "Group or multi-day kit" }], note: "Check contents and expiry dates before each trip." },
      { name: "Blister treatment", category: "Safety & Repair", qty: 1, description: "Moleskin, tape or patches for foot hot spots." },
      { name: "Athletic tape", category: "Safety & Repair", qty: 1, description: "Secures dressings and supports joints." },
      { name: "Extra wound dressings", category: "Safety & Repair", qty: 1, optional: true, description: "Extra gauze and bandages for larger groups." },
      { name: "Nitrile gloves", category: "Safety & Repair", qty: 1, optional: true, description: "Protects the rescuer and the patient." },
      { name: "Tick remover", category: "Safety & Repair", qty: 1, optional: true, description: "Removes ticks safely." },
      { name: "Personal medication", category: "Safety & Repair", qty: 1, optional: true, description: "Prescription and allergy medicine for each person." },
      { name: "Emergency blanket", category: "Safety & Repair", qty: 1, optional: true, description: "Warmth for a hurt or cold person." },
    ],
  },
  {
    id: "safety-avalanche",
    name: "Avalanche safety kit",
    systemId: "safety",
    description: "Rescue gear for travel in avalanche terrain.",
    components: [
      { name: "Avalanche beacon", category: "Safety & Repair", qty: 1, description: "457 kHz transceiver for finding buried partners.", specs: [{ label: "Frequency", value: "457 kHz" }, { label: "Antennas", value: "3 recommended" }], note: "Wear it under your layers and test it before every trip." },
      { name: "Avalanche probe", category: "Safety & Repair", qty: 1, description: "Finds the buried person after the beacon search.", specs: [{ label: "Length", value: "240 to 280 cm" }] },
      { name: "Avalanche shovel", category: "Safety & Repair", qty: 1, description: "Metal shovel for digging and snowpack tests." },
      { name: "Snow saw", category: "Safety & Repair", qty: 1, optional: true, description: "Cuts snow blocks for stability tests and snow shelters." },
      { name: "Avalanche-compatible pack", category: "Packs & Carry", qty: 1, optional: true, description: "Pack with a dedicated shovel and probe compartment." },
      { name: "Emergency communication device", category: "Navigation & Electronics", qty: 1, optional: true, description: "Satellite messenger or PLB for rescue calls." },
      { name: "First aid kit", category: "Safety & Repair", qty: 1, optional: true, description: "Trauma supplies for avalanche and winter injuries." },
    ],
  },
  {
    id: "comfort-camp",
    name: "Camp comfort kit",
    systemId: "comfort",
    description: "Small comforts that make camp evenings and rest stops better.",
    components: [
      { name: "Camp chair or sit pad", category: "Personal & Comfort", qty: 1, description: "Light seat for breaks and camp.", specs: [{ label: "Type", value: "Chair or sit pad" }] },
      { name: "Camp pillow", category: "Personal & Comfort", qty: 1, optional: true, description: "Light pillow for better sleep." },
      { name: "Camp mug", category: "Personal & Comfort", qty: 1, optional: true, description: "Insulated mug for hot drinks." },
      { name: "Camp table", category: "Personal & Comfort", qty: 1, optional: true, description: "Small table for food and drinks." },
      { name: "Camp shoes", category: "Footwear", qty: 1, optional: true, description: "Light shoes for camp and river crossings." },
      { name: "Lantern", category: "Navigation & Electronics", qty: 1, optional: true, description: "Area light for camp cooking and tent time." },
    ],
  },
  {
    id: "comfort-personal-care",
    name: "Personal care kit",
    systemId: "comfort",
    description: "Hygiene and sun protection for multi-day trips.",
    components: [
      { name: "Toothbrush and toothpaste", category: "Personal & Comfort", qty: 1, description: "Travel-size dental care." },
      { name: "Biodegradable soap", category: "Personal & Comfort", qty: 1, description: "Small soap for hands and washing.", note: "Use it well away from water sources, per Leave No Trace guidelines." },
      { name: "Sunscreen", category: "Personal & Comfort", qty: 1, description: "Sun protection for skin and lips.", specs: [{ label: "SPF", value: "30 or higher" }] },
      { name: "Lip balm with SPF", category: "Personal & Comfort", qty: 1, description: "Protects lips from sun and wind." },
      { name: "Hand sanitizer", category: "Personal & Comfort", qty: 1, optional: true, description: "Cleans hands when water is limited." },
      { name: "Toiletry bag", category: "Personal & Comfort", qty: 1, optional: true, description: "Keeps small items together." },
      { name: "Camp towel", category: "Personal & Comfort", qty: 1, optional: true, description: "Quick-drying towel for washing and drying." },
      { name: "Personal hygiene supplies", category: "Personal & Comfort", qty: 1, optional: true, description: "Menstrual products or other personal items as needed." },
      { name: "Waste bag or wag bag", category: "Personal & Comfort", qty: 1, optional: true, description: "Packs out waste where required.", note: "Check local rules for human waste." },
    ],
  },
  {
    id: "comfort-ultralight",
    name: "Ultralight comfort kit",
    systemId: "comfort",
    description: "Very light items that add rest and warmth without much weight.",
    components: [
      { name: "Foam sit pad", category: "Personal & Comfort", qty: 1, description: "Light seat and extra insulation." },
      { name: "Inflatable pillow", category: "Personal & Comfort", qty: 1, optional: true, description: "Small pillow for better sleep." },
      { name: "Sleep mask", category: "Personal & Comfort", qty: 1, optional: true, description: "Blocks light for daytime naps or long summer evenings." },
      { name: "Earplugs", category: "Personal & Comfort", qty: 1, optional: true, description: "Damps noise in shared camps and shelters." },
      { name: "Camp shoes or socks", category: "Footwear", qty: 1, optional: true, description: "Light footwear to air feet in camp." },
      { name: "Lightweight mug", category: "Personal & Comfort", qty: 1, optional: true, description: "Light cup for drinks." },
    ],
  },
  {
    id: "packs-daypack",
    name: "Day hike pack system",
    systemId: "packs",
    description: "A daypack and carry accessories for short hikes.",
    components: [
      { name: "Daypack", category: "Packs & Carry", qty: 1, description: "Pack for layers, water, food and safety gear.", specs: [{ label: "Volume", value: "18 to 30 L" }], note: "Pick a size for the layers, water and food you carry." },
      { name: "Pack rain cover", category: "Packs & Carry", qty: 1, description: "Fits the pack and keeps gear dry." },
      { name: "Water bottle or bladder", category: "Hydration", qty: 1, description: "Water carry that fits the pack." },
      { name: "Hip belt pocket or pouch", category: "Packs & Carry", qty: 1, optional: true, description: "Quick access to phone, map or snacks." },
      { name: "Small first aid kit", category: "Safety & Repair", qty: 1, optional: true, description: "Compact kit for day-hike injuries." },
    ],
  },
  {
    id: "packs-multiday",
    name: "Multi-day backpacking pack system",
    systemId: "packs",
    description: "A load-carrying pack and organization for overnight trips.",
    components: [
      { name: "Backpacking backpack", category: "Packs & Carry", qty: 1, description: "Pack with a hip belt and enough volume for overnight gear.", specs: [{ label: "Volume", value: "50 to 70 L" }], note: "Fit the pack to your torso length and try it loaded." },
      { name: "Pack rain cover", category: "Packs & Carry", qty: 1, description: "Fits the loaded pack and keeps gear dry." },
      { name: "Pack liner", category: "Packs & Carry", qty: 1, description: "Waterproof liner inside the pack." },
      { name: "Dry bags or stuff sacks", category: "Packs & Carry", qty: 1, description: "Organize and protect clothing and sleep gear." },
      { name: "Hip belt pocket or pouch", category: "Packs & Carry", qty: 1, optional: true, description: "Quick access to snacks, phone or map." },
      { name: "Bear canister or food bag", category: "Packs & Carry", qty: 1, optional: true, description: "Food storage that meets local rules.", note: "Check area requirements for bear-resistant containers." },
      { name: "Water bottle or reservoir", category: "Hydration", qty: 1, optional: true, description: "Water carry that fits the pack." },
    ],
  },
  {
    id: "packs-ultralight",
    name: "Ultralight backpacking pack system",
    systemId: "packs",
    description: "A light pack and smart organization for fast and light trips.",
    components: [
      { name: "Ultralight backpack", category: "Packs & Carry", qty: 1, description: "Light pack with a simple frame or frameless design.", specs: [{ label: "Weight", value: "Under 1 kg" }, { label: "Volume", value: "35 to 55 L" }], note: "Keep total load within the pack's comfort range." },
      { name: "Pack liner", category: "Packs & Carry", qty: 1, description: "Waterproof liner inside the pack." },
      { name: "Shoulder strap pocket", category: "Packs & Carry", qty: 1, optional: true, description: "Holds water bottle, phone or snacks within reach." },
      { name: "Hip belt pocket or fanny pack", category: "Packs & Carry", qty: 1, optional: true, description: "Quick access to small items." },
      { name: "Stuff sacks", category: "Packs & Carry", qty: 1, optional: true, description: "Organize and compress light gear." },
      { name: "Pack rain cover", category: "Packs & Carry", qty: 1, optional: true, description: "Extra rain protection for the pack.", note: "Some ultralight hikers use a liner only." },
      { name: "Water bottle", category: "Hydration", qty: 1, optional: true, description: "Light bottle for water carry." },
    ],
  },
  {
    id: "packs-crag",
    name: "Crag pack",
    systemId: "packs",
    description: "A durable pack for hauling rope and climbing gear to the crag.",
    components: [
      { name: "Crag backpack", category: "Packs & Carry", qty: 1, description: "Pack with a durable base and rope carry.", specs: [{ label: "Volume", value: "30 to 45 L" }], note: "Look for a rope strap and a tough base fabric." },
      { name: "Rope bag or tarp", category: "Climbing", qty: 1, optional: true, description: "Keeps the rope clean and ready to flake." },
      { name: "Pack rain cover", category: "Packs & Carry", qty: 1, optional: true, description: "Keeps climbing gear dry on the walk in." },
      { name: "Water bottle", category: "Hydration", qty: 1, optional: true, description: "Water for the approach and crag." },
      { name: "Small first aid kit", category: "Safety & Repair", qty: 1, optional: true, description: "Kit for small cuts and scrapes." },
    ],
  },
  {
    id: "footwear-trail-runners",
    name: "Trail running footwear",
    systemId: "footwear",
    description: "Light trail shoes and sock layers for fast hiking and running.",
    components: [
      { name: "Trail running shoes", category: "Footwear", qty: 1, description: "Light, grippy shoes with toe protection.", specs: [{ label: "Lug depth", value: "3 to 5 mm" }, { label: "Drop", value: "4 to 8 mm" }], note: "Leave room for toe swell and try them on with your socks." },
      { name: "Moisture-wicking socks", category: "Footwear", qty: 2, description: "Quick-drying socks that fit without wrinkles.", specs: [{ label: "Material", value: "Merino or synthetic" }] },
      { name: "Gaiters", category: "Footwear", qty: 1, optional: true, description: "Keeps rocks and debris out of shoes." },
      { name: "Insoles", category: "Footwear", qty: 1, optional: true, description: "Extra arch support or cushioning if needed." },
      { name: "Blister care", category: "Safety & Repair", qty: 1, optional: true, description: "Tape or patches for hot spots." },
    ],
  },
  {
    id: "footwear-hiking-boots",
    name: "Hiking boot system",
    systemId: "footwear",
    description: "Boots, socks and care for rough trails and loaded packs.",
    components: [
      { name: "Hiking boots", category: "Footwear", qty: 1, description: "Boots with support and grip for rocky trails.", specs: [{ label: "Support", value: "Mid or high cut" }, { label: "Upper", value: "Waterproof or breathable" }], note: "Break boots in before a long trip." },
      { name: "Hiking socks", category: "Footwear", qty: 2, description: "Cushioned socks for long days." },
      { name: "Sock liners", category: "Footwear", qty: 1, optional: true, description: "Reduces friction and moves moisture away from skin." },
      { name: "Insoles", category: "Footwear", qty: 1, optional: true, description: "Extra support or cushioning if needed." },
      { name: "Gaiters", category: "Footwear", qty: 1, optional: true, description: "Keeps stones, mud and snow out of boots." },
      { name: "Blister care", category: "Safety & Repair", qty: 1, optional: true, description: "Tape or patches for hot spots." },
      { name: "Boot waterproofing", category: "Footwear", qty: 1, optional: true, description: "Wax or treatment matched to the boot material." },
    ],
  },
  {
    id: "footwear-mountaineering",
    name: "Mountaineering boots system",
    systemId: "footwear",
    description: "Crampon-compatible boots and foot layers for snow and ice.",
    components: [
      { name: "Mountaineering boots", category: "Footwear", qty: 1, description: "Stiff, insulated boots for crampons and cold snow.", specs: [{ label: "Crampon compatibility", value: "Strap, semiautomatic or automatic" }, { label: "Insulation", value: "Matched to expected temperature" }], note: "Fit boots with the socks you will wear and check crampon fit." },
      { name: "Mountaineering socks", category: "Footwear", qty: 2, description: "Warm, cushioned socks for cold boots." },
      { name: "Liner socks", category: "Footwear", qty: 1, optional: true, description: "Moves moisture and reduces friction." },
      { name: "Gaiters", category: "Footwear", qty: 1, description: "Keeps snow and scree out of boots." },
      { name: "Insoles", category: "Footwear", qty: 1, optional: true, description: "Extra support or cushioning if needed." },
      { name: "Crampons", category: "Climbing", qty: 1, optional: true, description: "Traction for snow and ice; check fit with the boots." },
      { name: "Blister care", category: "Safety & Repair", qty: 1, optional: true, description: "Tape or patches for hot spots." },
    ],
  },
  {
    id: "footwear-camp-shoes",
    name: "Camp shoes",
    systemId: "footwear",
    description: "Light footwear for camp and river crossings.",
    components: [
      { name: "Camp shoes", category: "Footwear", qty: 1, description: "Light shoes or trail sandals for camp.", specs: [{ label: "Type", value: "Closed-toe shoe or sandal" }] },
      { name: "Camp booties", category: "Footwear", qty: 1, optional: true, description: "Insulated booties for cold camps." },
      { name: "Camp socks", category: "Footwear", qty: 1, optional: true, description: "Clean, dry socks for camp." },
      { name: "Blister care", category: "Safety & Repair", qty: 1, optional: true, description: "Tape or patches for hot spots." },
    ],
  },
  {
    id: "sleep-summer",
    name: "Summer sleep system",
    systemId: "sleep",
    description: "A light sleep kit for warm nights and mild lows.",
    components: [
      { name: "Sleeping bag or quilt", category: "Sleep", qty: 1, description: "Light insulation for warm summer nights.", specs: [{ label: "Comfort", value: "10 to 15 °C" }], note: "Choose a comfort rating below the coldest night you expect." },
      { name: "Sleeping pad", category: "Sleep", qty: 1, description: "Light pad for warm ground and comfort.", specs: [{ label: "R-value", value: "1 to 2" }] },
      { name: "Pillow", category: "Personal & Comfort", qty: 1, optional: true, description: "A small comfort for better sleep in camp." },
      { name: "Sleeping bag liner", category: "Sleep", qty: 1, optional: true, description: "Keeps the bag clean and adds light warmth." },
      { name: "Bug net", category: "Shelter", qty: 1, optional: true, description: "Keeps insects off when sleeping without a tent." },
      { name: "Pad repair kit", category: "Safety & Repair", qty: 1, optional: true, description: "Patches and glue for inflatable pad leaks." },
    ],
  },
  {
    id: "sleep-ultralight",
    name: "Ultralight sleep system",
    systemId: "sleep",
    description: "Low-weight sleep kit for fast trips with careful temperature checks.",
    components: [
      { name: "Ultralight sleeping quilt", category: "Sleep", qty: 1, description: "Light quilt with a pad attachment system.", specs: [{ label: "Fill power", value: "850+ down" }, { label: "Weight", value: "Under 600 g" }], note: "Pair with an insulated pad and check the comfort rating for your trip." },
      { name: "Ultralight sleeping pad", category: "Sleep", qty: 1, description: "Light inflatable pad with enough warmth for the season.", specs: [{ label: "R-value", value: "2 to 3" }, { label: "Weight", value: "Under 400 g" }] },
      { name: "Sleeping bag liner", category: "Sleep", qty: 1, optional: true, description: "Keeps the quilt clean and adds light warmth." },
      { name: "Pad repair kit", category: "Safety & Repair", qty: 1, optional: true, description: "Patches and glue for inflatable pad leaks." },
      { name: "Sleeping bag dry bag", category: "Packs & Carry", qty: 1, optional: true, description: "Waterproof stuff sack that protects the quilt." },
    ],
  },
  {
    id: "shelter-tarp",
    name: "Tarp shelter",
    systemId: "shelter",
    description: "A light tarp kit for campers who need rain and wind cover.",
    components: [
      { name: "Tarp", category: "Shelter", qty: 1, description: "Flat or shaped tarp for rain and wind cover.", specs: [{ label: "Material", value: "Silnylon or Dyneema" }], note: "Practice pitches before your trip." },
      { name: "Trekking poles", category: "Shelter", qty: 1, description: "Poles that hold up the tarp.", specs: [{ label: "Count", value: "Pair" }] },
      { name: "Guylines", category: "Shelter", qty: 1, description: "Lines that tension the tarp in wind." },
      { name: "Titanium stakes", category: "Shelter", qty: 1, description: "Strong, light pegs for soft ground." },
      { name: "Ground sheet", category: "Shelter", qty: 1, description: "A light barrier under the shelter.", specs: [{ label: "Material", value: "Tyvek or polycro" }] },
      { name: "Bug net", category: "Shelter", qty: 1, optional: true, description: "Keeps insects out when the shelter is open." },
      { name: "Repair tape", category: "Safety & Repair", qty: 1, optional: true, description: "Patch tape for quick shelter repairs." },
    ],
  },
  {
    id: "shelter-winter",
    name: "Winter shelter",
    systemId: "shelter",
    description: "A storm-worthy shelter kit for snow, wind and freezing nights.",
    components: [
      { name: "4-season tent", category: "Shelter", qty: 1, description: "Strong, fully enclosed shelter for snow and high wind.", specs: [{ label: "Season", value: "4-season" }], note: "Look for a strong pole structure and fully enclosed fly." },
      { name: "Snow stakes", category: "Shelter", qty: 1, description: "Wide anchors for snow and soft ground.", note: "Carry enough stakes for exposed pitches." },
      { name: "Stakes and guylines", category: "Shelter", qty: 1, description: "Holds the shelter steady in wind." },
      { name: "Tent footprint", category: "Shelter", qty: 1, optional: true, description: "Protects the tent floor and adds a dry layer." },
      { name: "Snow shovel", category: "Shelter", qty: 1, description: "For digging a level platform or snow wall." },
      { name: "Repair tape", category: "Safety & Repair", qty: 1, optional: true, description: "Patch tape for quick shelter repairs." },
    ],
  },
  {
    id: "clothing-3-season",
    name: "3-season layering system",
    systemId: "clothing",
    description: "Adaptable layers for cool mornings, rain and changing mountain weather.",
    components: [
      { name: "Base layer top and bottoms", category: "Clothing", qty: 1, description: "Merino or synthetic base layer next to the skin." },
      { name: "Fleece or lightweight insulated midlayer", category: "Clothing", qty: 1, description: "Warm layer for cool starts and rest stops." },
      { name: "Waterproof shell jacket", category: "Clothing", qty: 1, description: "Keeps wind and rain out." },
      { name: "Hiking trousers", category: "Clothing", qty: 1, description: "Quick-drying trousers for cool days." },
      { name: "Hiking socks", category: "Clothing", qty: 2, description: "Cushioned socks for changing conditions." },
      { name: "Hiking boots or trail shoes", category: "Footwear", qty: 1, description: "Footwear matched to the terrain and load." },
      { name: "Warm hat", category: "Clothing", qty: 1, optional: true, description: "A beanie for cold mornings and evenings." },
      { name: "Lightweight gloves", category: "Clothing", qty: 1, optional: true, description: "Light gloves for cold wind and rock." },
      { name: "Rain pants", category: "Clothing", qty: 1, optional: true, description: "Waterproof over-trousers for rain and wet brush." },
      { name: "Sun hat or cap", category: "Clothing", qty: 1, optional: true, description: "Shade for your face and neck." },
    ],
  },
  {
    id: "cooking-two-person",
    name: "Two-person cooking system",
    systemId: "cooking",
    description: "A shared stove and cook kit for two people on trail.",
    components: [
      { name: "Canister stove", category: "Cooking", qty: 1, description: "Stove with enough power to boil water for two." },
      { name: "Cook pot", category: "Cooking", qty: 1, description: "Pot large enough for two portions.", specs: [{ label: "Capacity", value: "1.5 to 2 L" }] },
      { name: "Bowls", category: "Cooking", qty: 2, description: "Light bowls for serving and eating." },
      { name: "Sporks", category: "Cooking", qty: 2, description: "One tool for eating and stirring." },
      { name: "Lighter", category: "Cooking", qty: 1, description: "Lights the stove and a backup fire source." },
      { name: "Fuel canister", category: "Cooking", qty: 1, description: "Gas for the stove.", specs: [{ label: "Size", value: "230 g" }], note: "Carry enough fuel for the trip and cold conditions." },
      { name: "Windscreen", category: "Cooking", qty: 1, optional: true, description: "Blocks wind to save fuel." },
      { name: "Pot cosy", category: "Cooking", qty: 1, optional: true, description: "Keeps food warm while it soaks." },
    ],
  },
  {
    id: "cooking-no-cook",
    name: "No-cook system",
    systemId: "cooking",
    description: "Cold-soak and ready-to-eat food kit for trips without a stove.",
    components: [
      { name: "Cold-soak jar", category: "Cooking", qty: 1, description: "Wide-mouth jar for soaking dehydrated meals." },
      { name: "Spork", category: "Cooking", qty: 1, description: "One tool for eating and stirring." },
      { name: "Insulating cosy", category: "Cooking", qty: 1, optional: true, description: "Keeps soaked food warm while it rehydrates." },
      { name: "Water filter", category: "Hydration", qty: 1, description: "Clean water to rehydrate meals and drinks." },
      { name: "Resealable food bag", category: "Cooking", qty: 1, optional: true, description: "Keeps dry meals and snacks organized." },
      { name: "Small knife", category: "Cooking", qty: 1, optional: true, description: "Cuts cheese, vegetables and wraps." },
    ],
  },
  {
    id: "climbing-top-rope",
    name: "Top rope climbing kit",
    systemId: "climbing",
    description: "Rope and anchor gear for top-rope sessions at a crag or gym.",
    components: [
      { name: "Top-rope rope", category: "Climbing", qty: 1, description: "Dynamic rope for top-rope climbing.", specs: [{ label: "Length", value: "60 to 70 m" }, { label: "Diameter", value: "9.5 to 10.5 mm" }], note: "Use a longer rope for tall routes or long anchor setups." },
      { name: "Harness", category: "Climbing", qty: 1, description: "Sit harness for tying in and racking gear." },
      { name: "Belay device", category: "Climbing", qty: 1, description: "Controls the rope while belaying." },
      { name: "Locking carabiners", category: "Climbing", qty: 2, description: "One for the belay setup and one for the anchor or backup." },
      { name: "Anchor sling or cordelette", category: "Climbing", qty: 1, description: "Connects the rope to a bolted or natural anchor." },
      { name: "Climbing helmet", category: "Climbing", qty: 1, description: "Protects your head from rock and swings." },
      { name: "Climbing shoes", category: "Climbing", qty: 1, description: "Fitted shoes for edging and smearing." },
      { name: "Chalk bag and chalk", category: "Climbing", qty: 1, optional: true, description: "Grip for sweaty hands." },
      { name: "Rope bag", category: "Climbing", qty: 1, optional: true, description: "Keeps the rope clean and off the ground." },
    ],
  },
  {
    id: "climbing-multipitch-trad",
    name: "Multipitch trad climbing kit",
    systemId: "climbing",
    description: "Trad rack and personal gear for multi-pitch routes.",
    components: [
      { name: "Dynamic climbing rope", category: "Climbing", qty: 1, description: "Dynamic rope for leading pitches.", specs: [{ label: "Length", value: "70 m" }, { label: "Diameter", value: "9.1 to 9.8 mm" }], note: "Check route length and rappel plan before choosing rope length." },
      { name: "Trad rack: cams", category: "Climbing", qty: 1, description: "Set of cams covering small to large cracks.", specs: [{ label: "Sizes", value: "0.5 to 3 in" }] },
      { name: "Trad rack: nuts", category: "Climbing", qty: 1, description: "Set of passive nuts and offsets." },
      { name: "Quickdraws", category: "Climbing", qty: 1, description: "Draws to clip the rope into bolts and protection.", specs: [{ label: "Set", value: "12 to 14" }] },
      { name: "Slings and anchor material", category: "Climbing", qty: 1, description: "Dyneema slings, cordelette and locking carabiners for belays." },
      { name: "Harness", category: "Climbing", qty: 1, description: "Sit harness for tying in and racking gear." },
      { name: "Belay device and locking carabiner", category: "Climbing", qty: 1, description: "Belay device with a locking carabiner for the belay loop." },
      { name: "Climbing helmet", category: "Climbing", qty: 1, description: "Protects your head from rock and swings." },
      { name: "Climbing shoes", category: "Climbing", qty: 1, description: "Fitted shoes for edging and smearing." },
      { name: "Chalk bag and chalk", category: "Climbing", qty: 1, optional: true, description: "Grip for sweaty hands." },
      { name: "Approach shoes", category: "Footwear", qty: 1, optional: true, description: "Grippy shoes for the hike to and from the route." },
      { name: "Headlamp", category: "Navigation & Electronics", qty: 1, optional: true, description: "Hands-free light for late finishes and route finding." },
      { name: "First aid and repair kit", category: "Safety & Repair", qty: 1, optional: true, description: "Small kit for cuts, scrapes and gear repairs." },
    ],
  },
  {
    id: "climbing-via-ferrata",
    name: "Via ferrata kit",
    systemId: "climbing",
    description: "Cable-route protection and personal gear for via ferrata.",
    components: [
      { name: "Via ferrata lanyard set", category: "Climbing", qty: 1, description: "Energy-absorbing lanyard with two carabiners rated to EN 958.", specs: [{ label: "Certification", value: "EN 958" }], note: "Match the set to your body weight and check the route grade." },
      { name: "Climbing harness", category: "Climbing", qty: 1, description: "Sit harness with a belay loop for the lanyard." },
      { name: "Via ferrata helmet", category: "Climbing", qty: 1, description: "Helmet rated EN 12492 for falling rock." },
      { name: "Gloves", category: "Clothing", qty: 1, description: "Full-finger gloves for cables and rock." },
      { name: "Approach shoes", category: "Footwear", qty: 1, description: "Grippy shoes for the approach and rock sections." },
      { name: "Small backpack", category: "Packs & Carry", qty: 1, optional: true, description: "Small pack for water, layers and emergency kit." },
      { name: "Headlamp", category: "Navigation & Electronics", qty: 1, optional: true, description: "Hands-free light for slow sections or late starts." },
      { name: "Emergency kit", category: "Safety & Repair", qty: 1, optional: true, description: "First aid, whistle and emergency blanket." },
    ],
  },
  {
    id: "climbing-glacier",
    name: "Glacier travel kit",
    systemId: "climbing",
    description: "Rope, rescue and traction gear for glacier travel.",
    components: [
      { name: "Mountaineering boots", category: "Footwear", qty: 1, description: "Crampon-compatible boots for snow and ice." },
      { name: "Crampons", category: "Climbing", qty: 1, description: "Traction for glacier ice and hard snow." },
      { name: "Ice axe", category: "Climbing", qty: 1, description: "For balance, self-arrest and snow anchors." },
      { name: "Climbing harness", category: "Climbing", qty: 1, description: "Harness for the rope and rescue system." },
      { name: "Glacier rope", category: "Climbing", qty: 1, description: "Low-stretch rope for roped glacier travel.", specs: [{ label: "Length", value: "30 to 40 m" }, { label: "Diameter", value: "7.5 to 8.5 mm" }], note: "Use a dedicated low-stretch glacier rope." },
      { name: "Prusik cords", category: "Climbing", qty: 1, description: "Backup friction hitches for crevasse rescue." },
      { name: "Crevasse rescue kit", category: "Climbing", qty: 1, description: "Pulley, carabiners, ice screw and slings for hauling systems." },
      { name: "Ice screws", category: "Climbing", qty: 1, description: "Anchors for snow, ice and crevasse rescue." },
      { name: "Climbing helmet", category: "Climbing", qty: 1, description: "Protects your head from ice and rock." },
      { name: "Avalanche beacon", category: "Safety & Repair", qty: 1, description: "Transceiver for finding buried partners.", specs: [{ label: "Frequency", value: "457 kHz" }], note: "Wear it on your body and practice with it." },
      { name: "Avalanche probe", category: "Safety & Repair", qty: 1, description: "Finds the buried person after the beacon search." },
      { name: "Avalanche shovel", category: "Safety & Repair", qty: 1, description: "Metal shovel for digging and snowpack tests." },
    ],
  },
];

/**
 * Templates that were retired to keep systems focused on multi-part jobs.
 * Keep their definitions in ALL_TEMPLATES so old version 3 backups still map
 * their placeholder products to real components during migration.
 */
const RETIRED_TEMPLATE_IDS = new Set([
  "sleep-summer",
  "shelter-ultralight",
  "hydration-bladder",
  "comfort-camp",
  "comfort-personal-care",
  "comfort-ultralight",
  "packs-daypack",
  "packs-multiday",
  "packs-ultralight",
  "packs-crag",
  "footwear-trail-runners",
  "footwear-hiking-boots",
  "footwear-mountaineering",
  "footwear-camp-shoes",
]);

/** Active templates shown in the app. */
export const TEMPLATES: SystemTemplate[] = ALL_TEMPLATES.filter(
  (template) => !RETIRED_TEMPLATE_IDS.has(template.id),
);

/** Active templates that belong to a system (standard id or system name). */
export function templatesForSystem(systemId: string, systemName?: string): SystemTemplate[] {
  const seed =
    seedForSystemId(systemId) ??
    SYSTEM_SEEDS.find(
      (entry) =>
        seedSystemId(entry.id) === systemId ||
        (systemName !== undefined && entry.name.toLowerCase() === systemName.trim().toLowerCase()),
    );
  if (!seed) return [];
  return TEMPLATES.filter((template) => template.systemId === seed.id);
}

const LEGACY_COMPONENTS = new Map<string, TemplateComponent>();
const LEGACY_NAMES = new Set<string>();

for (const template of ALL_TEMPLATES) {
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
