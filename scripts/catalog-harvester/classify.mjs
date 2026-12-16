/**
 * Category rules for harvested gear.
 *
 * Source product types map directly to Kitnest product categories in
 * sources.json. These keyword rules handle mixed store categories such as
 * "Gear" or "Hygiene & First Aid", and stores that do not set a product type.
 */

export const CATEGORY_LIMITS = {
  Packs: [20, 5000],
  Shelter: [10, 15000],
  Sleep: [15, 8000],
  Kitchen: [1, 9000],
  Water: [2, 5000],
  Lighting: [1, 4000],
  Electronics: [2, 80000],
  Navigation: [1, 4000],
  Clothing: [5, 3000],
  Footwear: [10, 2500],
  Climbing: [1, 6000],
  Mountaineering: [5, 6000],
  Tools: [1, 4000],
  Accessories: [1, 12000],
  Trekking: [10, 3000],
  Safety: [1, 5000],
  "First Aid": [1, 5000],
  Repair: [1, 2000],
  Hygiene: [1, 3000],
  Bikes: [1000, 35000],
  "Bike Gear": [1, 8000],
  Caving: [1, 6000],
};

/** Title-matched rules, first match wins. */
const RULES = [
  // Bike parts and bags before generic pack/accessory words.
  {
    category: "Bike Gear",
    pattern: /\b(chainring|chainrings|cassette|derailleur|shifter|bottom bracket|crankset|crank\b|bike saddle|seatpost|dropper post|handlebar|handlebars|bar tape|bike stem|headset|bike hub|hubs?\b(?=.*bike)|wheelset|bike wheel|tire\b|tyre\b|tubeless|brake rotor|disc rotor|brake pads?|bike pedal|pedals?\b(?=.*(bike|mtb|trail|platform|clipless))|bottle cage|cargo cage|frame bag|saddle bag|cockpit bag|bar bag|handlebar bag|pannier|panniers|bikepacking|bike rack|pannier rack|rear rack|kickstand|bike grip|grips\b(?=.*(bike|lock-on))|chain lube|bike multi-tool|presta|schrader|tubeless valve|valve core|rim tape|spoke|freehub|microspline|hg driver|boost hub|frame protection|chain guide|bash guard|chainstay)\b/i,
  },
  // Climbing and snow protection.
  {
    category: "Climbing",
    pattern: /\b(climbing shoes?|climbing harness|climb harness|harness\b(?=.*(climb|belay|via ferrata|sit harness|chest harness))|belay|carabiner|carabiners|quickdraw|quickdraws|chalk bag|crash pad|ascender|descender|pulley|pulleys|via ferrata|lanyard|cam\b|cams\b|camming|nuts\b|nut set|stopper|stoppers|tricam|hexcentric|rope\b|rope bag|dynamic rope|static rope|accessory cord|climbing cord|dynamic cord|static cord|sling\b(?=.*(climb|rock|alpine|trad|cm\b|mm\b|dyneema|spectra|nylon|runner|swing|pole strap))|slings\b(?=.*(climb|rock|alpine|trad|cm\b|mm\b|dyneema|spectra|nylon|runner|swing|pole strap))|runners?\b(?=.*(climb|rock|alpine|trad))|anchor\b|rigging|swivel|lockable biner)\b/i,
  },
  {
    category: "Mountaineering",
    pattern: /\b(ice axe|ice axes|ice screw|ice tool|crampon|crampons|microspikes|exospikes|trail crampon|snowshoe|snowshoes|avalanche|avvy|shovel\b(?=.*(snow|avy|avalanche))|probe\b(?=.*(avalanche|avy|snow))|transceiver|beacon\b(?=.*(avalanche|avy))|crevasse travel)\b/i,
  },
  // Shelter and sleep.
  {
    category: "Shelter",
    pattern: /\b(tent|tents|tarp|tarps|bivy|bivvy|hammock|shelter|shelters|footprint|footprints|groundsheet|ground sheet|tent stake|tent stakes|tent peg|tent pegs|stakes?\b(?=.*(tent|shelter|tarp))|guyline|guy line|guy out|tent pole|tarp pole|bug net|net tent|netting patch|rain fly|rainfly|wall\b(?=.*shelter)|shelter wall)\b/i,
  },
  {
    category: "Sleep",
    pattern: /\b(sleeping bag|sleeping bags|quilt|quilts|sleeping pad|sleeping pads|air pad|air mattress|foam pad|foam mat|sit pad|seat pad|pillow|pillows|sleeping bag liner|bag liner|blanket|blankets|throw blanket|camp bed|camp cot|camping cot|cot\b|sleep system|underquilt|topquilt|overfill|mat\b|mats\b)\b/i,
  },
  // Water and kitchen.
  {
    category: "Water",
    pattern: /\b(water bottle|water bottles|bottle\b|bottles\b|anti-bottle|hydration bladder|hydration reservoir|hydration tube|hydration system|reservoir|reservoirs|water bladder|soft flask|soft flasks|squeeze bottle|water filter|water filters|water purifier|water purifiers|filter system|purifier|water storage|water bag|water pouch|water container|water containers|water cell|watercell|watercube|flask\b|flasks\b|thermos|canteen|bottle sleeve|bottle pouch|bottle holder|bottle sling|bottle cap|bottle caps|reservoir cap|bite valve|spigot|hydration tube|water treatment|straw filter|gravity filter|squeeze filter|cartridge\b(?=.*filter))\b/i,
  },
  {
    category: "Kitchen",
    pattern: /\b(cookset|cook set|cook system|pot\b|pots\b|pot\s?\d|cookware|pan\b|pans\b|skillet|frying pan|saucepan|cup\b|cups\b|mug\b|mugs\b|bowl\b|bowls\b|plate\b|plates\b|spork|sporks|spoon|spoons|fork\b|forks\b|cutlery|utensil|utensils|stove|stoves|burner|burners|dinnerware|tableware|tableset|kettle|coffee|espresso|moka|perc(?:olator)?\b|pour over|javapress|java drip|windscreen|pot gripper|pot cozy|trivet|canister stand|food jar|food canister|food container|cooler|ice mule|dish\b|dishes|dishware|salt and pepper|spice|cutting board|santoku|chef knife|spatula|ladle|tongs|grater|peeler|strainer|colander|tea kettle|camp kitchen|kitchen kit|measuring cup|meal kit|mess kit)\b/i,
  },
  // Lighting, electronics, navigation.
  {
    category: "Lighting",
    pattern: /\b(headlamp|headlamps|head torch|flashlight|flashlights|lantern|lanterns|tent light|tent lights|camp light|bike light|bike lights|taillight|tail light|spotlight|area light|string lights?|light bar|work light|keychain light|penlight|hand torch)\b/i,
  },
  {
    category: "Electronics",
    pattern: /\b(power bank|power banks|power station|power stations|solar panel|solar panels|solar charger|solar generator|portable power|battery backup|charger|chargers|charging cable|cables?\b(?=.*(usb|charging|power))|usb-c|smartwatch|smartwatches|gps watch|sport watch|navigation device|radio|radios|two-way radio|headphone|headphones|earphone|earphones|solar lamp|battery pack|power supply|wireless charging|solar kit)\b/i,
  },
  {
    category: "Navigation",
    pattern: /\b(compass|compasses|gps\b|gps unit|map\b|maps\b|map case|map tool|altimeter|binocular|binoculars|monocular|clinometer|navigational|scale ruler|protractor|declination|tripod\b(?=.*(camera|phone|gps)))\b/i,
  },
  // Tools, repair, safety, hygiene.
  {
    category: "Tools",
    pattern: /\b(knife|knives|multi-tool|multitool|multi tool|pocket tool|leatherman|saw\b|saws\b|hand saw|folding saw|trowel|trowels|sharpener|sharpening|hatchet|machete|tweezers|scissors|shears|pry bar|screwdriver|wrench|pliers|bit kit|glass breaker|keychain tool|fire steel|ferro rod|awl|file\b(?=.*(tool|sharp|nail))|digging tool|cat hole|titanium spade)\b/i,
  },
  {
    category: "Repair",
    pattern: /\b(repair|repair kit|patches|patch kit|patch\b|tape\b|tenacious|gear aid|seam grip|seam sealer|adhesive|glue|buckles?\b|cordlock|cordlocks|shock cord|elastic cord|zipper pull|zip pull|pole repair|splint|needle|thread|dental floss|safety pin|mcnett|noso|fiberfix|spare tip|trekking pole tip|pole tip|boot lace|laces\b|seam tape|dwr|waterproofing|waterproofer)\b/i,
  },
  {
    category: "First Aid",
    pattern: /\b(first aid|first-aid|medical kit|medicine kit|bandage|bandages|moleskin|quikclot|trauma kit|blister kit|wound care|antibiotic|antiseptic|pain reliever|med kit|tick remover|tick key)\b/i,
  },
  {
    category: "Safety",
    pattern: /\b(emergency blanket|emergency bivy|whistle|whistles|survival blanket|survival kit|survival whistle|rescue whistle|rescue signal|bear spray|mosquito head net|head net|head nets|insect net|bug net|insect protection|signal mirror|fire starter|stormproof matches|first aid pouch|safety kit|lightning|satellite messenger|plb\b|signaling)\b/i,
  },
  {
    category: "Hygiene",
    pattern: /\b(toothbrush|toothbrushes|hairbrush|comb\b|towel|towels|packtowl|microfiber towel|camp towel|bidet|pee\b|pee funnel|urination|toiletry|toiletry bag|dropper bottle|sprayer|sprayers|soap case|camp shower|shower bag|shower head|portable shower|hygiene|sanitary|kula cloth|camp mirror|bathroom kit|potty|trowel pouch|wet bag|laundry bag|clothesline|travel brush|nail clipper|nail clippers|q-tip|cotton swab)\b/i,
  },
  // Apparel and footwear.
  {
    category: "Clothing",
    pattern: /\b(jacket|jackets|hoodie|hoodies|fleece|sweater|pullover|anorak|parka|vest\b|vests\b(?=.*(down|fleece|puffer|insulat))|shirt|shirts|tee\b|tees\b|t-shirt|t-shirts|tank\b|baselayer|baselayers|base layer|base layers|legging|leggings|pants\b|trousers|shorts\b|skirt|dress|dresses|overalls|bib\b|jersey|bra\b|bras\b|underwear|boxer|boxers|boxer brief|briefs\b|sock\b|socks\b|glove|gloves|mitten|mittens|beanie|beanies|hat\b|hats\b|headband|balaclava|neck gaiter|neckwear|neck warmer|scarf|gaiter|gaiters|sleeve|sleeves|arm warmers|windbreaker|windshell|rainshell|rain jacket|rain pant|rain pants|down jacket|down hoodie|booties|sun hoodie|midlayer|softshell|hardshell|snowsuit|ski suit|one-piece|jumpsuit|cardigan|vest\b(?=.*(primaloft|synthetic|wool))|boxer shorts|sleepwear|pajama|robe|poncho|rain poncho)\b/i,
  },
  {
    category: "Footwear",
    pattern: /\b(shoe|shoes|boot|boots|sandal|sandals|clog|clogs|slipper|slippers|sneaker|sneakers|trail runner|trail running shoe|approach shoe|hiking boot|insoles?\b|insole\b|overboot|over-boot|sock liner|boot liner|snow boot|wellies|muck boot)\b/i,
  },
  // Packs and accessories.
  {
    category: "Packs",
    pattern: /\b(backpack|backpacks|daypack|daypacks|rucksack|rucksacks|duffel|duffle|luggage|travel pack|tote\b|tote pack|sling\b|fanny pack|waist pack|hip pack|bum bag|lumbar pack|pack liner|pack liners|pack cover|rain cover|raincover|shoulder pocket|shoulder harness|vest harness|hipbelt pocket|hipbelt|pack pocket|pack accessory|pack accessories|sacoche|camera pod|hydration pack|running vest|vest pack|bear canister|bear can|bear vault|ursack|bear-resistant|bear proof|food locker|food bag|food sack|climbing pack|crag pack|(?:ultralight|hiking|hydrat\w*|bike|bikepacking|travel|day|frameless|climbing|crag|lumbar|running|ski|tour)\s+pack)\b/i,
  },
  {
    category: "Trekking",
    pattern: /\b(trekking pole|trekking poles|hiking pole|hiking poles|trail running poles|trekking|pole\b|poles\b(?=.*(trek|hiking|trail|running|mud basket|basket)))\b/i,
  },
  {
    category: "Accessories",
    pattern: /\b(chair|chairs|table\b|tables\b|stool|stools|camp chair|folding chair|umbrella|umbrellas|wallet|wallets|card holder|sunglasses|eyewear|goggles|notebook|notebooks|pocket pen|space pen|pen\b|pencil|pencils|pouch|pouches|case\b|cases\b|sleeve|organizer|organizers|packing organizer|keychain|key ring|lanyard|tag\b|tags\b|journal|marker|bear can key|can opener|bottle opener|corkscrew|opinel|pocket knife|coin|tent fan|fan\b|phone holder|phone mount|phone bag|phone pouch|selfie|tripod|trekking umbrella|camp lantern|sit pad|gear loft|gear loft|storage bag|storage sack|compression sack|compression bag|packing cube|packing cubes|stuff sack|stuff sacks|ditty bag|ditty bags|dry bag|dry bags|stake bag|travel accessory|travel accessories|neck pillow|eye shade|eye mask|earplugs|ear plugs|sleep mask|book|game|cards|frisbee|hammock strap|hammock straps|tree strap|tree straps)\b/i,
  },
];

export function classifyByKeyword(text) {
  const haystack = String(text ?? "");
  if (/\b(camera base layer|camera insert|camera cube)\b/i.test(haystack)) return "Accessories";
  if (/\b(pill bottles?|spray bottles?|fine mist sprayers?)\b/i.test(haystack)) return "Hygiene";
  if (/\b(hydration (?:vest|belt|pack|backpack)|running vest|running belt|trail running bag|hydration flask-carrying|water bottle waist pack|water bottle belt)\b/i.test(haystack)) return "Packs";
  for (const rule of RULES) {
    if (rule.pattern.test(haystack)) return rule.category;
  }
  return null;
}

const ACTIVITY_SETS = {
  Packs: ["hiking", "backpacking", "camping"],
  Shelter: ["hiking", "backpacking", "camping"],
  Sleep: ["hiking", "backpacking", "camping"],
  Kitchen: ["hiking", "backpacking", "camping"],
  Water: ["hiking", "backpacking", "camping"],
  Lighting: ["hiking", "backpacking", "camping"],
  Electronics: ["hiking", "backpacking", "camping"],
  Navigation: ["hiking", "backpacking", "mountaineering", "camping"],
  Clothing: ["hiking", "backpacking", "camping", "other"],
  Footwear: ["hiking", "backpacking", "camping"],
  Climbing: ["climbing", "mountaineering"],
  Mountaineering: ["climbing", "mountaineering"],
  Tools: ["hiking", "backpacking", "camping"],
  Accessories: ["hiking", "backpacking", "camping", "other"],
  Trekking: ["hiking", "backpacking", "mountaineering"],
  Safety: ["hiking", "backpacking", "camping", "mountaineering"],
  "First Aid": ["hiking", "backpacking", "camping"],
  Repair: ["hiking", "backpacking", "camping"],
  Hygiene: ["hiking", "backpacking", "camping"],
  Bikes: ["other"],
  "Bike Gear": ["other"],
  Caving: ["caving"],
};

export function activitiesFor(category) {
  return [...(ACTIVITY_SETS[category] ?? ["hiking", "camping", "other"])];
}
