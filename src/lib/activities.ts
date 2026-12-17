import type { Activity } from "../types";

interface ActivityOption {
  id: Activity;
  label: string;
  description: string;
  /** The main equipment groups useful for this activity. */
  needs: string[];
}

export const ACTIVITIES: ActivityOption[] = [
  {
    id: "hiking",
    label: "Hiking",
    description: "Day routes and walks on trail.",
    needs: ["Daypack or waist pack", "Water and snacks", "Layers and rain shell", "Navigation and light", "Small first aid kit"],
  },
  {
    id: "climbing",
    label: "Climbing",
    description: "Bolted routes, bouldering, and roped climbing.",
    needs: ["Harness and helmet", "Climbing shoes and chalk", "Rope and protection", "Belay device", "Approach pack"],
  },
  {
    id: "backpacking",
    label: "Backpacking",
    description: "Overnight trips that you carry on your back.",
    needs: ["Backpack", "Shelter", "Sleep system", "Stove and water treatment", "Layers and rain gear"],
  },
  {
    id: "caving",
    label: "Caving",
    description: "Trips into caves and underground routes.",
    needs: ["Helmet and three lights", "Warm layers and coveralls", "Gloves and knee pads", "Small pack with water", "First aid and spare batteries"],
  },
  {
    id: "mountaineering",
    label: "Mountaineering",
    description: "Alpine travel on snow, ice, and rock.",
    needs: ["Boots and warm layers", "Ice axe and traction", "Rope and rescue gear", "Helmet and harness", "Avalanche safety kit"],
  },
  {
    id: "camping",
    label: "Camping",
    description: "Camp stays with a base or a short walk in.",
    needs: ["Tent or hammock shelter", "Sleep system", "Stove and cookware", "Lighting and camp comfort", "First aid and repair kit"],
  },
  {
    id: "bikepacking",
    label: "Bikepacking",
    description: "Multi-day rides with gear carried on the bike.",
    needs: ["Bikepacking bike and bags", "Helmet and lights", "Repair kit and pump", "Water and layers", "Shelter and sleep kit"],
  },
  {
    id: "paddling",
    label: "Paddling",
    description: "Kayak, canoe, and packraft trips on water.",
    needs: ["Boat and paddle", "Life jacket (PFD)", "Dry bag and water shoes", "Weather layers", "First aid and repair kit"],
  },
  {
    id: "ski-touring",
    label: "Ski touring",
    description: "Uphill ski and splitboard trips in the mountains.",
    needs: ["Skis or splitboard, boots, and skins", "Avalanche rescue kit", "Touring pack", "Storm layers and gloves", "Water and headlamp"],
  },
  {
    id: "other",
    label: "Other adventure",
    description: "Any other trip or outdoor job.",
    needs: ["Shelter and sleep system", "Water and food", "Layers for the weather", "Navigation and lighting", "First aid and repair kit"],
  },
];

export function standardActivityLabels(): string[] {
  return ACTIVITIES.map((activity) => activity.label);
}
