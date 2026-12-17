import type { Activity } from "../types";
import type { SystemTemplate } from "../data/templates";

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
    id: "other",
    label: "Other adventure",
    description: "Any other trip or outdoor job.",
    needs: ["Shelter and sleep system", "Water and food", "Layers for the weather", "Navigation and lighting", "First aid and repair kit"],
  },
];

export function activityLabelForTemplate(
  template: Pick<SystemTemplate, "id" | "name" | "systemId">,
): string {
  const key = `${template.id} ${template.name}`.toLowerCase();
  if (/avalanche|glacier|mountaineer|alpine|winter shelter/.test(key)) return "Mountaineering";
  if (/climb|boulder|via ferrata|top rope|trad|crag/.test(key)) return "Climbing";
  if (/day hike|day kit|navigation-day/.test(key)) return "Hiking";
  if (/camp|hammock|two-person|no-cook/.test(key)) return "Camping";
  if (template.systemId === "climbing") return "Climbing";
  return "Backpacking";
}

export function standardActivityLabels(): string[] {
  return ACTIVITIES.map((activity) => activity.label);
}
