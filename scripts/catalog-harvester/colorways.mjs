/**
 * Colourway helpers for the catalogue harvester.
 *
 * Many Shopify feeds list each colourway of one model as a separate product
 * ("Hoodie - Sky Blue", "Hoodie - Black", "Compass (Tan)"). These helpers
 * find the base model and the colour names so the harvester can merge the
 * colourways into one base-model item.
 */

const COLOR_WORDS = new Set(
  `black white gray grey blue navy red green olive tan brown coyote orange yellow purple pink teal turquoise aqua cyan
  sand stone slate charcoal heather camo camouflage multi multicolor clear silver gold bronze copper plum lilac mint coral
  cream bone mocha espresso mauve berry rust burgundy maroon forest sage moss khaki beige ivory cobalt royal sky lagoon
  seafoam ice frost glacier alpine desert canyon dusk dawn sunset storm night midnight ocean sea lake river clay terracotta
  wine grape violet indigo lavender peach apricot lime emerald jade pine spruce cedar cocoa chestnut caramel walnut hickory
  wheat oat linen natural nude blush rose crimson scarlet magenta fuchsia graphite pebble pewter basalt granite sandstone
  lichen fjord arroyo driftwood kelp atoll alpenglow blackberry blueberry raspberry aubergine taupe greige ecru champagne
  sienna umber onyx jet ebony warm cool dark light pale deep bright soft dusty muted vintage faded neon pastel metallic
  crater burnt raw ink snow polar arctic tropic island reef pearl opal amber honey mustard ochre saffron brick maple cherry
  pumpkin tangerine marigold sunflower lemon chartreuse avocado fern clover juniper cypress hemlock cerulean denim chambray
  periwinkle cornflower sapphire amethyst rosewood redwood sequoia salt acid mossy earthy spicy olive green vetiver
  moroccan chanterelle sagebrush birch smoked frosted volcanic`
    .split(/\s+/)
    .filter(Boolean),
);

const COLOR_MODIFIERS = new Set(
  `two tone tri tone ombre tie dye space dye dip dyed washed garment pigment enzyme stone acid
  light dark deep pale soft dusty muted vintage faded neon pastel bright rich bold true pure natural
  metallic matte gloss glossy satin anodized coated brushed polished hammered forged raw burnt toasted fade`
    .split(/\s+/)
    .filter(Boolean),
);

const MATERIAL_WORDS = new Set(
  `aluminum aluminium steel titanium carbon leather canvas nylon ripstop grivory g10 micarta wood pvd pearl rubber silicone
  mesh suede wool fleece denim brass bronze copper silver gold plastic polyester merino dcf dyneema silnylon cordura robic
  spectra kevlar ripstop pertex primaloft polartec`
    .split(/\s+/)
    .filter(Boolean),
);

const DESIGN_WORDS = new Set(
  `w with and sleeve sleeves trim cuff cuffs hood pocket pockets panel panels stripe stripes striped lining logo print printed
  pattern patterned solid heather melange accent accents zip zipper drawstring piping stitch stitching lens lenses mirror
  mirrored frame frames arm arms temple temples strap straps toe cap sole shell liner grip`
    .split(/\s+/)
    .filter(Boolean),
);

const NON_COLOR_WORDS = new Set(
  `men mens women womens kids kid youth unisex boys girls pair pairs single pro lite max mini ultra ultralight lightweight
  midweight heavyweight regular wide narrow long short tall small medium large extra xl xs xxl xxxl one size cushion cushioned
  crew micro quarter boot low mid high version gen series edition limited new old sale clearance final open box used
  pack packs set sets bundle bundles kit kits combo bivy foot footprint fly rainfly vestibule body pole poles stand
  replacement spare part parts service custom engraving personalization oversized slim relaxed tapered straight
  waterproof insulated down synthetic softshell hardshell windproof fleece blade blades edge tanto drop point spear
  spearpoint droppoint clip scimitar cleaver wharncliffe sheepsfoot serrated serration recurve straight combo
  rechargeable battery batteries standard base elite team left right zero waste two tone tri trial sample prototype
  create collection heritage classic nordic halloween country everyday fresh table without color colour band original
  model style updated last chance cada dia del packable laptop double compartment bikepack xpac x pac s m l c lc
  tent tents tarp tarps hammock hammocks bag bags backpack rucksack duffel duffle tote sling pouch case cover liner sheet
  blanket quilt pad mat shoe shoes boot boots sandal sandals clog clogs slipper slippers jacket hoodie hoody shirt tee pants
  shorts skirt dress glove gloves sock socks hat beanie belt helmet harness`
    .split(/\s+/)
    .filter(Boolean),
);

function tokenize(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\bw\//g, " w ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function tidy(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .replace(/\s*\/\s*/g, "/")
    .trim();
}

/**
 * Return a clean colourway label when the suffix reads like a colour/design,
 * otherwise null. A colour suffix must contain at least one colour word and
 * no size, gender, model-tier or purpose words.
 */
export function colourSuffix(value) {
  const raw = tidy(value);
  if (!raw) return null;
  const tokens = tokenize(raw);
  if (tokens.length === 0 || tokens.length > 7) return null;
  let hasColor = false;
  for (const token of tokens) {
    if (NON_COLOR_WORDS.has(token)) return null;
    if (/\d/.test(token) && !MATERIAL_WORDS.has(token)) return null;
    if (COLOR_WORDS.has(token)) {
      hasColor = true;
      continue;
    }
    if (COLOR_MODIFIERS.has(token) || MATERIAL_WORDS.has(token) || DESIGN_WORDS.has(token)) continue;
    // Brand colour prefixes ("TNF Black") and unique colour names
    // ("Moroccan Blue") are allowed when a colour word is present.
    if (/^[a-z]{2,}$/.test(token)) continue;
    return null;
  }
  return hasColor ? raw : null;
}

function stripTrailing(model, tester) {
  let base = tidy(model);
  const found = [];
  let changed = true;
  while (changed && base.length > 0) {
    changed = false;
    const paren = base.match(/\s*(?:\[([^\[\]]+)\]|\(([^()]+)\))\s*$/);
    if (paren) {
      const value = tester(paren[1] ?? paren[2]);
      if (value) {
        found.unshift(value);
        base = base.slice(0, paren.index).trim();
        changed = true;
        continue;
      }
    }
    const dash = base.lastIndexOf(" - ");
    if (dash > 0) {
      const value = tester(base.slice(dash + 3));
      if (value) {
        found.unshift(value);
        base = base.slice(0, dash).trim();
        changed = true;
      }
    }
  }
  return { base, colors: found };
}

/** Definite colourway parse: strip trailing colour suffixes that read as colours. */
export function parseColourways(model) {
  const parsed = stripTrailing(model, colourSuffix);
  if (parsed.colors.length === 0 || parsed.base.length < 2) return { base: tidy(model), colors: [] };
  return parsed;
}

/**
 * Loose candidate used only when another entry with the same base model is a
 * definite colourway. It catches unique colour names such as "Vetiver".
 */
export function candidateColourBase(model) {
  const tester = (suffix) => {
    const tokens = tokenize(suffix);
    if (tokens.length === 0 || tokens.length > 3) return null;
    if (tokens.some((token) => NON_COLOR_WORDS.has(token) || MATERIAL_WORDS.has(token) || !/^[a-z]+$/.test(token))) return null;
    if (tokens.includes("sale") || tokens.includes("final")) return null;
    return tidy(suffix);
  };
  const parsed = stripTrailing(model, tester);
  if (parsed.colors.length === 0 || parsed.base.length < 2) return null;
  return parsed;
}

/** Colour option values from a Shopify product (option names such as Colour/Finish). */
export function optionColours(product) {
  const values = [];
  const seen = new Set();
  const add = (value) => {
    const clean = tidy(value);
    if (!clean || /^(default title|default|n\/a|none|title)$/i.test(clean)) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    values.push(clean);
  };
  const options = Array.isArray(product?.options) ? product.options : [];
  const hasObjects = options.some((option) => option && typeof option === "object");
  if (hasObjects) {
    for (const option of options) {
      if (!option || typeof option !== "object") continue;
      if (!/colou?r|finish|colorway|print|pattern/i.test(String(option.name ?? ""))) continue;
      for (const value of Array.isArray(option.values) ? option.values : []) add(value);
    }
  } else {
    options.forEach((name, index) => {
      if (!/colou?r|finish|colorway|print|pattern/i.test(String(name ?? ""))) return;
      for (const variant of Array.isArray(product?.variants) ? product.variants : []) {
        add(variant?.[`option${index + 1}`]);
      }
    });
  }
  return values.slice(0, 80);
}

export function colourKey(value) {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
