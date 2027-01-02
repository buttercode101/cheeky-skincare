import type { ConcernKey, ProductCategory, SkinType } from "./types";

export type IngredientRating = "good" | "neutral" | "watch" | "caution";

export type IngredientTag =
  | "barrier"
  | "humectant"
  | "soothing"
  | "antioxidant"
  | "brightening"
  | "exfoliant"
  | "retinoid"
  | "spf"
  | "active"
  | "emollient"
  | "oil"
  | "silicone"
  | "preservative"
  | "fragrance"
  | "essential-oil"
  | "drying"
  | "irritant"
  | "comedogenic"
  | "pregnancy"
  | "photosensitizing"
  | "sulfate"
  | "surfactant"
  | "vitamin-c"
  | "peptide"
  | "niacinamide"
  | "aha"
  | "bha"
  | "benzoyl-peroxide"
  | "copper-peptide";

export interface IngredientInfo {
  id: string;
  inci: string;
  aka?: string[];
  /** Match patterns tested against the raw INCI token (case-insensitive, word-start). */
  match?: string[];
  fn: string;
  rating: IngredientRating;
  blurb: string;
  tags: IngredientTag[];
  note?: string;
}

/**
 * Curated plain-English ingredient knowledge base.
 * Deliberately small and explainable: it covers the ingredients that show up in
 * most skincare products, and anything unknown is shown as "not in our dictionary"
 * instead of being given a made-up safety score.
 */
export const INGREDIENTS: IngredientInfo[] = [
  { id: "water", inci: "Aqua", aka: ["water", "eau", "aqua/water/eau", "aqua (water)"], fn: "Solvent", rating: "neutral", blurb: "The base of almost everything. Hydrates while it carries the other ingredients.", tags: [] },
  { id: "glycerin", inci: "Glycerin", aka: ["glycerine", "glycerol"], fn: "Humectant", rating: "good", blurb: "A dependable moisture magnet. Pulls water into the skin and feels light doing it.", tags: ["humectant", "barrier"] },
  { id: "hyaluronic", inci: "Sodium Hyaluronate", match: ["sodium hyaluronate", "hyaluronic acid", "hydrolyzed hyaluronic", "sodium hyaluronate crosspolymer", "hydrolyzed sodium hyaluronate", "sodium acetylated hyaluronate"], fn: "Humectant", rating: "good", blurb: "Hyaluronic acid in a skin-friendly form. Holds water on the surface for a plumped-up finish.", tags: ["humectant"] },
  { id: "niacinamide", inci: "Niacinamide", aka: ["nicotinamide", "vitamin b3"], fn: "Brightening · barrier support", rating: "good", blurb: "Vitamin B3. Multi-tasker: helps with redness, oiliness, tone and a healthier barrier. Usually well tolerated at 2–5%.", tags: ["brightening", "barrier", "niacinamide", "soothing"] },
  { id: "panthenol", inci: "Panthenol", aka: ["panthenyl triacetate", "provitamin b5", "dexpanthenol"], fn: "Soothing humectant", rating: "good", blurb: "Provitamin B5. Calms, hydrates and helps skin repair itself.", tags: ["soothing", "humectant", "barrier"] },
  { id: "allantoin", inci: "Allantoin", fn: "Soother", rating: "good", blurb: "A quiet little soother that helps skin feel calmer and softer.", tags: ["soothing"] },
  { id: "bisabolol", inci: "Bisabolol", fn: "Soother", rating: "good", blurb: "The calming part of chamomile. Helps quiet redness and irritation.", tags: ["soothing"] },
  { id: "centella", inci: "Centella Asiatica Extract", match: ["centella asiatica", "madecassoside", "asiaticoside", "madecassic acid", "asiatic acid", "cica"], fn: "Soothing botanical", rating: "good", blurb: "Cica. A traditional soothing plant that helps calm stressed, red-looking skin.", tags: ["soothing", "antioxidant"] },
  { id: "ceramide", inci: "Ceramide NP", aka: ["ceramide ap", "ceramide eop", "ceramide eos", "ceramide ns", "ceramide ng", "ceramide as", "ceramide 3", "ceramide 1", "ceramide 6 ii"], match: ["ceramide"], fn: "Barrier lipid", rating: "good", blurb: "The mortar between your skin's bricks. Ceramides reinforce a leaky moisture barrier.", tags: ["barrier"] },
  { id: "squalane", inci: "Squalane", fn: "Lightweight emollient", rating: "good", blurb: "A skin-identical oil that softens without feeling greasy. Usually plant-derived these days.", tags: ["emollient", "barrier"] },
  { id: "cholesterol", inci: "Cholesterol", fn: "Barrier lipid", rating: "good", blurb: "One of the three lipids your barrier is built from; pairs well with ceramides and fatty acids.", tags: ["barrier"] },
  { id: "shea", inci: "Butyrospermum Parkii Butter", aka: ["shea butter"], match: ["butyrospermum parkii", "shea butter"], fn: "Rich emollient", rating: "good", blurb: "Shea butter. Rich and cosy; lovely for dry patches, can feel heavy on oily days.", tags: ["emollient", "oil"], note: "Rich — some acne-prone skin prefers lighter textures." },
  { id: "petrolatum", inci: "Petrolatum", aka: ["petroleum jelly", "mineral jelly"], fn: "Occlusive", rating: "neutral", blurb: "The original slug-life sealer. Great for locking in moisture; heavy if you're congested.", tags: ["emollient"], note: "Very occlusive — best on dry patches or at night." },
  { id: "dimethicone", inci: "Dimethicone", match: ["dimethicone", "dimethiconol", "caprylyl methicone", "methyl trimethicone", "trisiloxane", "polymethylsilsesquioxane", "cyclopentasiloxane", "cyclohexasiloxane", "polysilicone"], fn: "Silicone", rating: "neutral", blurb: "Makes skincare feel silky and smoothes the look of texture. Usually well tolerated.", tags: ["silicone"], note: "Fine for most people. If you're very breakout-prone, keep an eye on silicone-heavy layers." },
  { id: "caprylic", inci: "Caprylic/Capric Triglyceride", fn: "Light emollient", rating: "neutral", blurb: "A light, silky emollient derived from coconut oil and glycerin. Usually non-greasy.", tags: ["emollient"] },
  { id: "propylene-glycol", inci: "Propylene Glycol", fn: "Humectant · solvent", rating: "neutral", blurb: "Helps ingredients dissolve and draws in a little water. Fine for most; a few sensitive types react.", tags: ["humectant"] },
  { id: "butylene-glycol", inci: "Butylene Glycol", fn: "Humectant · solvent", rating: "neutral", blurb: "A lightweight humectant and texture helper. Generally gentle.", tags: ["humectant"] },
  { id: "propanediol", inci: "Propanediol", aka: ["propandiol"], fn: "Humectant · solvent", rating: "neutral", blurb: "Plant-derived solvent and humectant; makes formulas feel less sticky.", tags: ["humectant"] },
  { id: "pentylene-glycol", inci: "Pentylene Glycol", fn: "Humectant · preservative booster", rating: "neutral", blurb: "Hydrates and helps keep formulas fresh.", tags: ["humectant"] },
  { id: "sodium-pca", inci: "Sodium PCA", fn: "Humectant", rating: "good", blurb: "A natural moisturising factor your skin already makes. Helps hold water in.", tags: ["humectant", "barrier"] },
  { id: "betaine", inci: "Betaine", fn: "Humectant", rating: "good", blurb: "A gentle sugar-beet derived humectant. Softens and calms.", tags: ["humectant", "soothing"] },
  { id: "trehalose", inci: "Trehalose", fn: "Humectant", rating: "good", blurb: "A plant sugar that helps skin hold onto moisture.", tags: ["humectant"] },
  { id: "urea", inci: "Urea", fn: "Humectant · keratolytic", rating: "good", blurb: "Hydrates and, at higher strengths, gently softens rough patches.", tags: ["humectant"] },
  { id: "tocopherol", inci: "Tocopherol", aka: ["vitamin e", "tocopheryl acetate"], match: ["tocopherol", "tocopheryl"], fn: "Antioxidant", rating: "good", blurb: "Vitamin E. Protects the formula and helps calm the look of dry, tight skin.", tags: ["antioxidant", "emollient"] },
  { id: "green-tea", inci: "Camellia Sinensis Leaf Extract", aka: ["green tea extract"], match: ["camellia sinensis", "green tea"], fn: "Antioxidant", rating: "good", blurb: "Green tea. An antioxidant with a soothing reputation.", tags: ["antioxidant", "soothing"] },
  { id: "vit-c", inci: "Ascorbic Acid", match: ["ascorbic acid", "ascorbyl", "ethyl ascorbic acid", "3-o-ethyl ascorbic acid", "magnesium ascorbyl phosphate", "sodium ascorbyl phosphate", "tetrahexyldecyl ascorbate", "aminopropyl ascorbyl phosphate", "vitamin c"], fn: "Antioxidant · brightening", rating: "good", blurb: "Vitamin C. Brightens dullness and defends against daily environmental stress. Can sting on very sensitive skin.", tags: ["antioxidant", "brightening", "active", "vitamin-c"], note: "Can feel tingly on sensitive or compromised skin. Start slowly." },
  { id: "ferulic", inci: "Ferulic Acid", fn: "Antioxidant stabiliser", rating: "good", blurb: "A plant antioxidant that helps vitamin C stay potent.", tags: ["antioxidant"] },
  { id: "retinol", inci: "Retinol", match: ["retinol", "retinal", "retinaldehyde", "retinyl palmitate", "retinyl propionate", "hydroxypinacolone retinoate", "granactive retinoid"], fn: "Retinoid", rating: "watch", blurb: "The gold-standard anti-aging and texture ingredient. Speeds up cell turnover — brilliant if you ease in, irritating if you don't.", tags: ["retinoid", "active", "pregnancy", "photosensitizing"], note: "Start 2 nights a week. Skip while pregnant or breastfeeding. SPF is non-negotiable." },
  { id: "tretinoin", inci: "Tretinoin", aka: ["all-trans retinoic acid"], fn: "Prescription retinoid", rating: "watch", blurb: "A prescription-strength retinoid. Effective and potent — follow your prescriber's instructions.", tags: ["retinoid", "active", "pregnancy", "photosensitizing"], note: "Prescription only. Skip while pregnant or breastfeeding." },
  { id: "adapalene", inci: "Adapalene", fn: "Retinoid", rating: "watch", blurb: "An over-the-counter retinoid with a good tolerance record for acne and texture.", tags: ["retinoid", "active", "pregnancy", "photosensitizing"], note: "Skip while pregnant or breastfeeding. Ease in." },
  { id: "bakuchiol", inci: "Bakuchiol", fn: "Retinoid alternative", rating: "good", blurb: "A plant-derived retinoid-like ingredient. Gentler reputation; research is still young.", tags: ["antioxidant"], note: "Pregnancy data is limited — ask your doctor if you're expecting." },
  { id: "peptide", inci: "Palmitoyl Tripeptide-1", match: ["palmitoyl", "acetyl hexapeptide", "hexapeptide", "pentapeptide", "oligopeptide", "matrixyl", "copper tripeptide", "tripeptide", "tetrapeptide", "sh-polypeptide", "polypeptide"], fn: "Peptide", rating: "good", blurb: "Short chains of amino acids that signal skin to behave a little younger. Gentle and well tolerated.", tags: ["peptide", "active"], note: "Copper peptides prefer not to share a step with strong acids or vitamin C." },
  { id: "aha", inci: "Glycolic Acid", match: ["glycolic acid", "lactic acid", "mandelic acid", "malic acid", "tartaric acid", "citric acid"], fn: "AHA exfoliant", rating: "watch", blurb: "Alpha-hydroxy acid. Loosens dead surface cells for smoother, brighter skin. Can sting and increases sun sensitivity.", tags: ["exfoliant", "aha", "active", "photosensitizing"], note: "Start 1–2× a week at night and wear SPF daily." },
  { id: "bha", inci: "Salicylic Acid", match: ["salicylic acid", "betaine salicylate", "capryloyl salicylic acid"], fn: "BHA exfoliant", rating: "watch", blurb: "Oil-loving exfoliant that gets into pores. Great for congestion and blackheads; can dry skin out if overdone.", tags: ["exfoliant", "bha", "active", "pregnancy"], note: "Ease in. High-dose or leave-on salicylic acid: check with your doctor during pregnancy." },
  { id: "pha", inci: "Gluconolactone", match: ["gluconolactone", "lactobionic acid", "galactose"], fn: "PHA exfoliant", rating: "good", blurb: "A gentler, larger-molecule exfoliant that also hydrates. A good starter acid for sensitive skin.", tags: ["exfoliant", "humectant", "active", "antioxidant"] },
  { id: "azelaic", inci: "Azelaic Acid", fn: "Multi-tasker", rating: "good", blurb: "Helps with redness, bumps and uneven tone. Can feel a little tingly at first.", tags: ["active", "brightening", "soothing"], note: "Prescription strengths exist; ease in and be patient." },
  { id: "benzoyl", inci: "Benzoyl Peroxide", fn: "Acne treatment", rating: "watch", blurb: "A powerful acne-bacteria fighter. Can be drying, bleach towels and clash with retinoids.", tags: ["active", "benzoyl-peroxide", "drying"], note: "Start with a low strength, short contact or 2–3× a week. It can bleach fabric." },
  { id: "arbutin", inci: "Alpha-Arbutin", aka: ["arbutin"], match: ["arbutin"], fn: "Brightening", rating: "good", blurb: "A gentle, stable relative of hydroquinone that helps fade the look of dark spots.", tags: ["brightening", "active"] },
  { id: "tranexamic", inci: "Tranexamic Acid", fn: "Brightening", rating: "good", blurb: "Popular for stubborn dark spots and post-acne marks. Usually well tolerated.", tags: ["brightening", "active"] },
  { id: "kojic", inci: "Kojic Acid", fn: "Brightening", rating: "watch", blurb: "Brightens dark spots but can be a little sensitising.", tags: ["brightening", "irritant"] },
  { id: "licorice", inci: "Glycyrrhiza Glabra Root Extract", aka: ["licorice root extract", "liquorice root extract", "dipotassium glycyrrhizate"], match: ["glycyrrhiza glabra", "glycyrrhiza inflata", "licorice root", "liquorice root", "dipotassium glycyrrhizate"], fn: "Soothing brightener", rating: "good", blurb: "Licorice root. Calms and helps even out tone, gently.", tags: ["soothing", "brightening", "antioxidant"] },
  { id: "caffeine", inci: "Caffeine", fn: "Antioxidant · de-puffer", rating: "good", blurb: "A little wake-up call for tired-looking eyes and skin.", tags: ["antioxidant"] },
  { id: "snail", inci: "Snail Secretion Filtrate", match: ["snail secretion", "snail mucin"], fn: "Humectant · peptide-rich", rating: "good", blurb: "Snail mucin. Hydrating, soothing and oddly beloved by the internet.", tags: ["humectant", "soothing", "peptide"] },
  { id: "cetearyl-alcohol", inci: "Cetearyl Alcohol", match: ["cetearyl alcohol", "cetyl alcohol", "stearyl alcohol", "behenyl alcohol", "arachidyl alcohol", "myristyl alcohol"], fn: "Fatty alcohol", rating: "neutral", blurb: "Not the drying kind of alcohol! These are waxy moisturisers that thicken creams and soften skin.", tags: ["emollient"] },
  { id: "alcohol-denat", inci: "Alcohol Denat.", aka: ["denatured alcohol", "sd alcohol", "alcohol", "ethanol", "isopropyl alcohol"], match: ["alcohol denat", "sd alcohol", "denatured alcohol", "ethanol"], fn: "Drying alcohol", rating: "caution", blurb: "Makes formulas feel light and fast-drying, but can strip moisture and sting compromised skin.", tags: ["drying", "irritant"], note: "Fine in small amounts for oily skin; less friendly for dry or sensitive skin." },
  { id: "fragrance", inci: "Parfum", aka: ["fragrance", "aroma", "perfume"], match: ["parfum", "fragrance", "aroma"], fn: "Fragrance blend", rating: "caution", blurb: "A catch-all for scent compounds. The most common cause of cosmetic irritation and allergies.", tags: ["fragrance", "irritant"], note: "The usual suspect for redness, stinging and itchiness — especially on sensitive skin." },
  { id: "limonene", inci: "Limonene", match: ["limonene", "linalool", "citronellol", "geraniol", "eugenol", "citral", "coumarin", "benzyl salicylate", "hexyl cinnamal", "alpha-isomethyl ionone", "farnesol"], fn: "Fragrance allergen", rating: "watch", blurb: "A scent compound found in essential oils. Listed as an allergen in the EU because it can sensitise skin.", tags: ["fragrance", "irritant"] },
  { id: "essential-oil", inci: "Lavandula Angustifolia Oil", match: ["lavandula", "lavender oil", "citrus", "limonene oil", "tea tree", "melaleuca alternifolia", "eucalyptus", "peppermint oil", "mentha piperita", "rosmarinus", "rosemary oil", "pelargonium", "geranium oil", "ylang", "sandalwood oil", "bergamot", "orange oil", "sweet orange", "lemon peel oil", "lemongrass", "clary sage", "frankincense oil"], fn: "Essential oil", rating: "watch", blurb: "Plant oils smell gorgeous but carry fragrant compounds that can irritate sensitive skin.", tags: ["essential-oil", "fragrance"] },
  { id: "tea-tree", inci: "Melaleuca Alternifolia Leaf Oil", aka: ["tea tree oil"], fn: "Antibacterial botanical", rating: "watch", blurb: "Tea tree oil can help with blemishes, but it's strong and can irritate or sensitise.", tags: ["essential-oil", "fragrance", "active"], note: "Never use undiluted. Patch test." },
  { id: "sls", inci: "Sodium Lauryl Sulfate", aka: ["sls"], fn: "Harsh surfactant", rating: "caution", blurb: "A very effective foaming cleanser that can strip the skin dry.", tags: ["sulfate", "irritant", "surfactant"], note: "Often too harsh for face and for dry or sensitive skin." },
  { id: "sles", inci: "Sodium Laureth Sulfate", aka: ["sles"], fn: "Surfactant", rating: "watch", blurb: "Milder than SLS but still a pretty efficient foaming cleanser. Can dry out delicate skin.", tags: ["sulfate", "surfactant"] },
  { id: "cocamidopropyl", inci: "Cocamidopropyl Betaine", match: ["cocamidopropyl betaine", "cocamidopropyl hydroxysultaine", "cocamidopropyl"], fn: "Gentle surfactant", rating: "neutral", blurb: "A mild coconut-derived foaming agent. Fine for most people.", tags: ["surfactant"] },
  { id: "isethionate", inci: "Sodium Cocoyl Isethionate", match: ["cocoyl isethionate", "lauroyl sarcosinate", "sodium lauroyl", "sodium methyl cocoyl taurate", "lauryl glucoside", "coco-glucoside", "decyl glucoside", "coco glucoside"], fn: "Gentle cleanser", rating: "good", blurb: "A mild, skin-friendly cleansing agent — the kind you want in a face wash.", tags: ["surfactant"] },
  { id: "phenoxyethanol", inci: "Phenoxyethanol", fn: "Preservative", rating: "neutral", blurb: "A widely used preservative that keeps your product from growing mould. Generally well tolerated.", tags: ["preservative"] },
  { id: "paraben", inci: "Methylparaben", match: ["paraben", "methylparaben", "propylparaben", "butylparaben", "ethylparaben"], fn: "Preservative", rating: "neutral", blurb: "Well-studied preservatives with a (mostly unfair) bad reputation. Regulated and generally safe at cosmetic levels.", tags: ["preservative"] },
  { id: "mit", inci: "Methylisothiazolinone", aka: ["methylchloroisothiazolinone", "cmit/mit", "mi"], match: ["isothiazolinone"], fn: "Preservative", rating: "caution", blurb: "A strong preservative and a well-known contact allergen. Banned in leave-on cosmetics in the EU.", tags: ["preservative", "irritant"], note: "Avoid in leave-on products, especially for sensitive skin." },
  { id: "sodium-benzoate", inci: "Sodium Benzoate", aka: ["potassium sorbate", "benzyl alcohol", "sorbic acid", "benzoic acid", "dehydroacetic acid"], match: ["sodium benzoate", "potassium sorbate", "sorbic acid", "benzoic acid", "dehydroacetic acid"], fn: "Preservative", rating: "neutral", blurb: "A mild, food-grade-style preservative. Fine in small amounts.", tags: ["preservative"] },
  { id: "zinc-oxide", inci: "Zinc Oxide", fn: "Mineral UV filter", rating: "good", blurb: "A mineral sunscreen filter that sits on top of skin and reflects UV. Gentle, slightly whitening.", tags: ["spf"] },
  { id: "titanium-dioxide", inci: "Titanium Dioxide", fn: "Mineral UV filter / pigment", rating: "neutral", blurb: "Mineral UV filter and white pigment. Gentle and photostable.", tags: ["spf"] },
  { id: "avobenzone", inci: "Butyl Methoxydibenzoylmethane", aka: ["avobenzone"], match: ["butyl methoxydibenzoylmethane", "avobenzone"], fn: "Chemical UV filter", rating: "neutral", blurb: "A chemical filter that absorbs UVA rays. Needs to be stabilised in the formula (often with octocrylene).", tags: ["spf"] },
  { id: "uv-filters", inci: "Ethylhexyl Triazone", match: ["ethylhexyl triazone", "bemotrizinol", "bis-ethylhexyloxyphenol methoxyphenyl triazine", "tinosorb", "octocrylene", "homosalate", "octisalate", "ethylhexyl salicylate", "oxybenzone", "benzophenone", "ensulizole", "drometrizole", "mexoryl"], fn: "UV filter", rating: "neutral", blurb: "Chemical sunscreen filter that absorbs UV rays. Well regulated, though some can sting eyes or sensitised skin.", tags: ["spf"] },
  { id: "colloidal-oat", inci: "Avena Sativa Kernel Flour", aka: ["colloidal oatmeal", "avena sativa kernel extract"], match: ["avena sativa", "colloidal oatmeal", "oat kernel"], fn: "Soothing", rating: "good", blurb: "Oat. Calms itch and irritation and supports a happy barrier.", tags: ["soothing", "barrier", "antioxidant"] },
  { id: "zinc-pca", inci: "Zinc PCA", aka: ["zinc gluconate", "zinc sulfate"], match: ["zinc pca", "zinc gluconate"], fn: "Oil-balancing", rating: "good", blurb: "A zinc salt that helps calm oily, blemish-prone skin.", tags: ["soothing"] },
  { id: "salicylic-betaine", inci: "Betaine Salicylate", fn: "Gentle BHA", rating: "watch", blurb: "A milder salicylic acid derivative for gentle pore-clearing.", tags: ["exfoliant", "bha", "active"] },
  { id: "witch-hazel", inci: "Hamamelis Virginiana Water", match: ["hamamelis", "witch hazel"], fn: "Astringent botanical", rating: "watch", blurb: "Witch hazel can tighten oily skin, but the alcohol in many versions can dry and irritate.", tags: ["irritant"] },
  { id: "coconut-oil", inci: "Cocos Nucifera Oil", match: ["cocos nucifera", "coconut oil"], fn: "Heavy emollient", rating: "watch", blurb: "Coconut oil smells like a holiday and feels rich — but it's quite comedogenic for many faces.", tags: ["oil", "emollient", "comedogenic"], note: "Lovely on the body. On acne-prone faces, think twice." },
  { id: "isopropyl-myristate", inci: "Isopropyl Myristate", aka: ["isopropyl palmitate", "myristyl myristate", "isopropyl isostearate"], fn: "Emollient", rating: "watch", blurb: "A silky emollient that can feel great — but it's a known congestion risk for acne-prone skin.", tags: ["emollient", "comedogenic"] },
  { id: "lanolin", inci: "Lanolin", aka: ["lanolin alcohol"], fn: "Emollient", rating: "neutral", blurb: "Wool-derived wax that seals in moisture beautifully. A small number of people are allergic.", tags: ["emollient"], note: "A known allergen for a minority — patch test if you've reacted to wool fat before." },
  { id: "mineral-oil", inci: "Paraffinum Liquidum", aka: ["mineral oil"], match: ["paraffinum liquidum", "mineral oil"], fn: "Occlusive", rating: "neutral", blurb: "Cosmetic-grade mineral oil seals in water and is very unlikely to irritate or clog pores.", tags: ["emollient"] },
  { id: "algae", inci: "Algae Extract", match: ["algae extract", "seaweed", "laminaria", "chondrus crispus", "fucus"], fn: "Hydrating botanical", rating: "good", blurb: "Seaweed extracts are rich in moisture-binding compounds and antioxidants.", tags: ["humectant", "antioxidant"] },
  { id: "resveratrol", inci: "Resveratrol", fn: "Antioxidant", rating: "good", blurb: "A red-wine polyphenol that fights free radicals. Often paired with vitamin C and ferulic acid.", tags: ["antioxidant", "active"] },
  { id: "ectoin", inci: "Ectoin", fn: "Protective humectant", rating: "good", blurb: "A extremophile-derived molecule that helps skin hold water and cope with stress.", tags: ["humectant", "soothing"] },
  { id: "beta-glucan", inci: "Beta-Glucan", aka: ["yeast beta-glucan", "sodium carboxymethyl beta-glucan"], match: ["beta-glucan"], fn: "Soothing humectant", rating: "good", blurb: "A calming, hydrating polysaccharide that supports skin repair.", tags: ["soothing", "humectant"] },
  { id: "lactic", inci: "Lactic Acid", fn: "AHA exfoliant", rating: "watch", blurb: "A gentler AHA that exfoliates and hydrates. Still an acid — ease in and wear SPF.", tags: ["exfoliant", "aha", "active", "photosensitizing"] },
  { id: "phthalate", inci: "Diethyl Phthalate", match: ["phthalate"], fn: "Solvent", rating: "caution", blurb: "A fragrance solvent some people prefer to avoid. Not something you want high up on the list.", tags: ["irritant"] },
  { id: "talc", inci: "Talc", fn: "Powder base", rating: "neutral", blurb: "A soft mineral powder used for a silky finish. Cosmetic-grade talc is purified.", tags: [] },
  { id: "mica", inci: "Mica", fn: "Shimmer", rating: "neutral", blurb: "A mineral that gives products their glow. Fine for most.", tags: [] },
  { id: "hydrolyzed-protein", inci: "Hydrolyzed Collagen", match: ["hydrolyzed collagen", "hydrolyzed silk", "hydrolyzed keratin", "hydrolyzed wheat protein", "hydrolyzed rice protein"], fn: "Conditioning protein", rating: "neutral", blurb: "Small protein fragments that help skin feel soft and conditioned.", tags: ["emollient"] },
  { id: "witch-hazel-2", inci: "Hamamelis Virginiana Leaf Extract", match: ["hamamelis virginiana leaf"], fn: "Soothing botanical", rating: "neutral", blurb: "Alcohol-free witch hazel leaf extract; gentler than the distilled water.", tags: ["soothing"] },
  { id: "xanthan", inci: "Xanthan Gum", fn: "Thickener", rating: "neutral", blurb: "A fermentation-derived gum that thickens serums and lotions and keeps them feeling silky.", tags: [] },
  { id: "carbomer", inci: "Carbomer", fn: "Gel thickener", rating: "neutral", blurb: "A synthetic gel-maker that gives products their satisfying, bouncy texture.", tags: [] },
  { id: "edta", inci: "Disodium EDTA", aka: ["tetrasodium edta", "trisodium ethylenediamine disuccinate", "calcium gluconate"], match: ["disodium edta", "tetrasodium edta", "trisodium ethylenediamine disuccinate"], fn: "Chelator", rating: "neutral", blurb: "Locks up trace minerals in water so a formula stays fresh and works properly.", tags: [] },
  { id: "sodium-chloride", inci: "Sodium Chloride", aka: ["salt"], fn: "Thickener", rating: "neutral", blurb: "Plain salt, used in tiny amounts to adjust thickness and texture.", tags: [] },
  { id: "polysorbate", inci: "Polysorbate 20", aka: ["polysorbate 60", "polysorbate 80"], match: ["polysorbate"], fn: "Emulsifier", rating: "neutral", blurb: "Helps oil and water mix and keeps formulas clear. Generally well tolerated.", tags: [] },
  { id: "chlorphenesin", inci: "Chlorphenesin", fn: "Preservative", rating: "neutral", blurb: "A mild preservative often paired with phenoxyethanol. Fine for most people.", tags: ["preservative"] },
  { id: "ph-adjusters", inci: "Sodium Hydroxide", aka: ["triethanolamine", "potassium hydroxide", "aminomethyl propanol", "tromethamine"], match: ["sodium hydroxide", "triethanolamine", "potassium hydroxide", "tromethamine"], fn: "pH adjuster", rating: "neutral", blurb: "Used in tiny amounts to balance a formula's acidity. Not a leave-on active at these levels.", tags: [] },
  { id: "ethylhexylglycerin", inci: "Ethylhexylglycerin", fn: "Preservative booster", rating: "neutral", blurb: "Helps preservatives work harder and softens the skin. Usually well tolerated.", tags: ["humectant"] },
  { id: "peg-emulsifiers", inci: "PEG-150 Pentaerythrityl Tetrastearate", aka: ["peg-6 caprylic/capric glycerides", "peg-40 hydrogenated castor oil"], match: ["peg-6 caprylic capric glycerides", "peg-150 pentaerythrityl tetrastearate", "peg-40 hydrogenated castor oil"], fn: "Emulsifier", rating: "neutral", blurb: "A PEG-based mixer that helps oils and water combine. Generally fine in normal skin.", tags: [] },
  { id: "phytosphingosine", inci: "Phytosphingosine", aka: ["phyto sphingosine", "sphingolipids"], match: ["phytosphingosine", "phyto sphingosine", "sphingolipids"], fn: "Barrier lipid", rating: "good", blurb: "A skin-identical lipid that supports the barrier and calms stressed skin.", tags: ["barrier", "soothing"] },
  { id: "phospholipids", inci: "Phospholipids", aka: ["lecithin"], match: ["phospholipids", "lecithin"], fn: "Barrier lipid · emulsifier", rating: "good", blurb: "Skin-friendly fats that soften, condition and help other ingredients absorb.", tags: ["barrier", "emollient"] },
  { id: "chamomile", inci: "Anthemis Nobilis Flower Extract", aka: ["chamomile extract", "roman chamomile"], match: ["anthemis nobilis", "chamomilla recutita"], fn: "Soothing botanical", rating: "good", blurb: "Chamomile extract. Calms and softens; occasionally a problem for people allergic to daisies.", tags: ["soothing"] },
  { id: "buffers", inci: "Sodium Citrate", aka: ["sodium phosphate", "dipotassium phosphate", "potassium phosphate"], match: ["sodium citrate", "sodium phosphate", "dipotassium phosphate", "potassium phosphate"], fn: "pH buffer", rating: "neutral", blurb: "Keeps a formula at its intended pH so it stays gentle and stable.", tags: [] },
  { id: "caprylyl-glycol", inci: "Caprylyl Glycol", fn: "Humectant · preservative booster", rating: "neutral", blurb: "A skin-conditioning alcohol that also helps keep formulas microbe-free.", tags: ["humectant", "preservative"] },
  { id: "glycol-solvents", inci: "Ethoxydiglycol", aka: ["hexylene glycol", "dipropylene glycol"], match: ["ethoxydiglycol", "hexylene glycol", "dipropylene glycol"], fn: "Solvent", rating: "neutral", blurb: "Helps ingredients dissolve and gives a light, quick-drying feel.", tags: [] },
  { id: "methylpropanediol", inci: "Methylpropanediol", fn: "Solvent · humectant", rating: "neutral", blurb: "A mild solvent and humectant that helps actives dissolve; often used in place of propylene glycol.", tags: ["humectant"] },
  { id: "camellia-oil", inci: "Camellia Oleifera Leaf Extract", aka: ["green tea leaf extract", "camellia sinensis leaf extract"], match: ["camellia oleifera", "camellia sinensis leaf"], fn: "Antioxidant botanical", rating: "good", blurb: "Green tea family. Antioxidant and soothing, with a long history of calming skin.", tags: ["antioxidant", "soothing"] },
  { id: "silica", inci: "Silica", aka: ["perlite", "dimethyl silylate"], match: ["silica", "perlite"], fn: "Texture modifier", rating: "neutral", blurb: "A soft mineral powder that absorbs excess oil and gives a matte, silky finish.", tags: [] },
  { id: "emollient-esters", inci: "Diisopropyl Adipate", aka: ["diisopropyl sebacate", "dicaprylyl carbonate", "c12-15 alkyl benzoate", "dicaprylyl ether", "isoceteth-20"], match: ["diisopropyl adipate", "diisopropyl sebacate", "dicaprylyl carbonate", "c12-15 alkyl benzoate", "dicaprylyl ether"], fn: "Light emollient", rating: "neutral", blurb: "A silky, lightweight emollient that helps actives spread and softens skin without heaviness.", tags: ["emollient"] },
  { id: "uv-filters-modern", inci: "Diethylamino Hydroxybenzoyl Hexyl Benzoate", aka: ["methoxypropylamino cyclohexenylidene ethoxyethylcyanoacetate", "terephthalylidene dicamphor sulfonic acid", "drometrizole trisiloxane", "bis-ethylhexyloxyphenol methoxyphenyl triazine"], match: ["diethylamino hydroxybenzoyl hexyl benzoate", "methoxypropylamino cyclohexenylidene ethoxyethylcyanoacetate", "terephthalylidene dicamphor sulfonic acid", "drometrizole trisiloxane"], fn: "UV filter", rating: "neutral", blurb: "A modern broad-spectrum sunscreen filter. Well regulated and designed to be photostable.", tags: ["spf"] },
  { id: "acrylates", inci: "Acrylates/C10-30 Alkyl Acrylate Crosspolymer", aka: ["c12-22 alkyl acrylate/hydroxyethylacrylate copolymer", "hydroxyethylcellulose"], match: ["acrylates c10-30 alkyl acrylate crosspolymer", "c12-22 alkyl acrylate hydroxyethylacrylate copolymer", "hydroxyethylcellulose"], fn: "Rheology modifier", rating: "neutral", blurb: "Shapes the gel texture and keeps serums from feeling watery.", tags: [] },
  { id: "hydroxyacetophenone", inci: "Hydroxyacetophenone", fn: "Antioxidant · preservative booster", rating: "good", blurb: "A gentle antioxidant that also helps preservatives work better.", tags: ["antioxidant"] },
  { id: "mercaptonicotinoyl", inci: "2-Mercaptonicotinoyl Glycine", fn: "Antioxidant", rating: "good", blurb: "A newer antioxidant that helps protect skin from daily environmental stress.", tags: ["antioxidant"] },
  { id: "thiosulfate", inci: "Sodium Thiosulfate", fn: "Antioxidant stabiliser", rating: "neutral", blurb: "Helps keep light-sensitive formulas stable.", tags: ["antioxidant"] },
  { id: "glyceryl-stearate", inci: "Glyceryl Stearate", aka: ["ceteareth-20", "peg-100 stearate", "glyceryl stearate citrate"], match: ["glyceryl stearate", "ceteareth-20", "peg-100 stearate"], fn: "Emulsifier", rating: "neutral", blurb: "A rich, creamy emulsifier that gives moisturisers their body.", tags: ["emollient"] },
  { id: "sunflower-oil", inci: "Helianthus Annuus Seed Oil", aka: ["sunflower seed oil", "prunus amygdalus dulcis oil", "sweet almond oil"], match: ["helianthus annuus seed oil", "prunus amygdalus dulcis oil"], fn: "Emollient oil", rating: "good", blurb: "A lightweight plant oil rich in linoleic acid; softens and supports the barrier.", tags: ["emollient", "oil"] },
  { id: "pantolactone", inci: "Pantolactone", aka: ["panthenyl ethyl ether"], fn: "Humectant", rating: "good", blurb: "A cousin of panthenol that helps skin hold moisture and feel soft.", tags: ["humectant"] },
  { id: "poloxamer", inci: "Poloxamer 184", fn: "Solubiliser", rating: "neutral", blurb: "A gentle soap-free mixing agent that helps micellar water lift makeup.", tags: [] },
  { id: "cocoamphodiacetate", inci: "Disodium Cocoamphodiacetate", fn: "Gentle surfactant", rating: "good", blurb: "A mild coconut-derived cleanser. A kind choice for sensitive skin.", tags: ["surfactant"] },
  { id: "myrtrimonium", inci: "Myrtrimonium Bromide", fn: "Preservative", rating: "neutral", blurb: "A mild preservative used to keep water-based products fresh.", tags: ["preservative"] },
  { id: "amino-acids", inci: "Arginine", aka: ["aspartic acid", "glycine", "alanine", "serine", "valine", "isoleucine", "proline", "threonine", "histidine", "phenylalanine", "pca"], match: ["aspartic acid", "phenylalanine", "isoleucine", "threonine", "histidine", "arginine", "proline"], fn: "Skin-identical amino acids", rating: "good", blurb: "Building blocks of your skin's natural moisturising factors. They help bind water and condition.", tags: ["humectant", "barrier"] },
  { id: "sugars", inci: "Glucose", aka: ["maltose", "fructose", "mannitol", "xylitol", "rhamnose", "fructooligosaccharides", "sodium lactate", "sucrose", "saccharide isomerate", "glyceryl glucoside", "methyl gluceth-20"], match: ["fructooligosaccharides", "sodium lactate", "saccharide isomerate", "glyceryl glucoside", "methyl gluceth-20", "glucose", "maltose", "fructose", "mannitol", "xylitol", "rhamnose", "sucrose"], fn: "Humectant sugars", rating: "good", blurb: "Sugar alcohols and simple sugars that draw water into the skin and support a healthy surface.", tags: ["humectant"] },
  { id: "fatty-acids", inci: "Linoleic Acid", aka: ["oleic acid", "palmitic acid", "stearic acid", "phytosteryl canola glycerides", "triolein"], match: ["linoleic acid", "oleic acid", "palmitic acid", "stearic acid", "phytosteryl canola glycerides", "triolein"], fn: "Barrier fatty acid", rating: "good", blurb: "Skin-identical fatty acids that reinforce the barrier and soften rough patches.", tags: ["barrier", "emollient"] },
  { id: "cucumber", inci: "Cucumis Sativus Fruit Extract", match: ["cucumis sativus"], fn: "Soothing botanical", rating: "good", blurb: "Cucumber extract. Cooling and hydrating — classic for tired, puffy skin.", tags: ["soothing", "humectant"] },
  { id: "cetrimonium", inci: "Cetrimonium Bromide", fn: "Conditioning preservative", rating: "neutral", blurb: "A mild conditioning agent that also helps keep formulas fresh.", tags: ["preservative"] },
  { id: "behentrimonium", inci: "Behentrimonium Methosulfate", fn: "Conditioning agent", rating: "neutral", blurb: "A creamy conditioning agent that gives lotions a smooth, slip feel.", tags: ["emollient"] },
  { id: "polyglyceryl", inci: "Polyglyceryl-3 Diisostearate", match: ["polyglyceryl-3 diisostearate"], fn: "Emulsifier", rating: "neutral", blurb: "A plant-derived emulsifier that helps rich creams blend smoothly.", tags: [] },
  { id: "nitrogen", inci: "Nitrogen", fn: "Propellant", rating: "neutral", blurb: "An inert gas used to pressurise aerosol mists. It evaporates instantly on contact.", tags: [] },
  { id: "antioxidant-esters", inci: "Pentaerythrityl Tetra-Di-T-Butyl Hydroxyhydrocinnamate", match: ["pentaerythrityl tetra-di-t-butyl hydroxyhydrocinnamate"], fn: "Antioxidant", rating: "good", blurb: "A stabilising antioxidant that keeps oils in a formula from going rancid.", tags: ["antioxidant"] },
  { id: "hexanediol", inci: "1,2-Hexanediol", match: ["1,2-hexanediol", "hexanediol"], fn: "Solvent · humectant", rating: "neutral", blurb: "A lightweight solvent and humectant that also helps preservatives work. A modern formula staple.", tags: ["humectant", "preservative"] },
  { id: "dextrin", inci: "Dextrin", aka: ["maltodextrin", "tapioca starch", "distarch phosphate", "hydroxypropyl starch phosphate"], match: ["dextrin", "maltodextrin", "tapioca starch", "distarch phosphate", "hydroxypropyl starch phosphate"], fn: "Texture modifier", rating: "neutral", blurb: "A plant-derived starch that absorbs excess oil and gives products a soft, silky feel.", tags: [] },
  { id: "aloe", inci: "Aloe Barbadensis Leaf Juice", aka: ["aloe vera", "aloe barbadensis leaf extract"], match: ["aloe barbadensis", "aloe vera"], fn: "Soothing humectant", rating: "good", blurb: "Aloe leaf juice. Cooling and hydrating — a classic comfort ingredient.", tags: ["soothing", "humectant"] },
  { id: "bht", inci: "BHT", aka: ["butylated hydroxytoluene"], fn: "Antioxidant", rating: "neutral", blurb: "Keeps the oils in a formula from going rancid. Used in small amounts.", tags: ["antioxidant"] },
  { id: "dimethyl-isosorbide", inci: "Dimethyl Isosorbide", fn: "Solvent", rating: "neutral", blurb: "Helps active ingredients dissolve and spread evenly across skin.", tags: [] },
  { id: "light-emollients", inci: "Isohexadecane", aka: ["isododecane", "dibutyl adipate", "c10-18 triglycerides", "c13-14 isoparaffin", "isononyl isononanoate", "heptyl undecylenate", "cetyl ethylhexanoate", "diethylhexyl succinate", "triethylhexanoin", "isopropyl stearate", "isopropyl lauroyl sarcosinate"], match: ["isohexadecane", "isododecane", "dibutyl adipate", "c10-18 triglycerides", "c13-14 isoparaffin", "isononyl isononanoate", "heptyl undecylenate", "cetyl ethylhexanoate", "diethylhexyl succinate", "triethylhexanoin", "isopropyl stearate", "isopropyl lauroyl sarcosinate"], fn: "Lightweight emollient", rating: "neutral", blurb: "A weightless, fast-drying emollient that helps sunscreens and serums spread without grease.", tags: ["emollient"] },
  { id: "film-formers", inci: "Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer", aka: ["ammonium polyacryloyldimethyl taurate", "sodium polyacryloyldimethyl taurate", "ammonium acryloyldimethyltaurate/vp copolymer", "sodium acrylate/sodium acryloyldimethyl taurate copolymer", "sodium acryloyldimethyltaurate/vp crosspolymer", "acrylates copolymer", "polyacrylate crosspolymer-6", "vp/eicosene copolymer", "polyurethane-62", "pvm/ma copolymer", "sodium polyacrylate", "polyquaternium-7", "polyquaternium-39", "polyquaternium-51", "polyquaternium-53", "polyquaternium-67", "polyisobutene", "polyester-7", "polyester-5"], match: ["hydroxyethyl acrylate/sodium acryloyldimethyl taurate copolymer", "ammonium polyacryloyldimethyl taurate", "sodium polyacryloyldimethyl taurate", "ammonium acryloyldimethyltaurate/vp copolymer", "sodium acrylate/sodium acryloyldimethyl taurate copolymer", "sodium acryloyldimethyltaurate/vp crosspolymer", "acrylates copolymer", "polyacrylate crosspolymer-6", "vp/eicosene copolymer", "polyurethane-62", "pvm/ma copolymer", "sodium polyacrylate", "polyquaternium", "polyisobutene", "polyester-7", "polyester-5"], fn: "Rheology modifier", rating: "neutral", blurb: "A film-forming polymer that gives gels and lotions a smooth, cushioned texture.", tags: [] },
  { id: "olive-emulsifiers", inci: "Cetearyl Olivate", aka: ["sorbitan olivate", "sorbitan isostearate", "sorbitan sesquioleate", "sorbitan oleate", "sorbitan tristearate", "sorbitan stearate"], match: ["cetearyl olivate", "sorbitan olivate", "sorbitan isostearate", "sorbitan sesquioleate", "sorbitan oleate", "sorbitan tristearate", "sorbitan stearate"], fn: "Olive-derived emulsifier", rating: "neutral", blurb: "Plant-derived emulsifiers that give creams and lotions a soft, silky finish.", tags: [] },
  { id: "sodium-phytate", inci: "Sodium Phytate", aka: ["phytic acid", "sodium metaphosphate"], match: ["sodium phytate", "phytic acid", "sodium metaphosphate"], fn: "Chelator", rating: "neutral", blurb: "A plant-derived chelator that keeps formulas stable and fresh.", tags: [] },
  { id: "stearoyl-glutamate", inci: "Sodium Stearoyl Glutamate", aka: ["stearoyl glutamic acid"], match: ["sodium stearoyl glutamate", "stearoyl glutamic acid"], fn: "Emulsifier", rating: "neutral", blurb: "A mild, amino-acid-derived emulsifier that helps oil and water stay blended.", tags: [] },
  { id: "adenosine", inci: "Adenosine", fn: "Soothing active", rating: "good", blurb: "A yeast-derived ingredient that helps calm skin and supports a smoother-looking texture.", tags: ["soothing", "active"] },
  { id: "ginseng", inci: "Panax Ginseng Root Extract", aka: ["panax ginseng root water", "panax ginseng callus culture extract", "panax ginseng berry extract"], match: ["panax ginseng"], fn: "Antioxidant botanical", rating: "good", blurb: "Ginseng root. A traditional antioxidant botanical that helps skin look refreshed.", tags: ["antioxidant", "soothing"] },
  { id: "polyglutamic", inci: "Polyglutamic Acid", fn: "Humectant", rating: "good", blurb: "A fermentation-derived humectant that holds water and helps skin feel bouncy.", tags: ["humectant"] },
  { id: "glucosides", inci: "Cetearyl Glucoside", aka: ["coco-glucoside", "decyl glucoside", "lauryl glucoside", "arachidyl glucoside"], match: ["cetearyl glucoside", "coco-glucoside", "decyl glucoside", "lauryl glucoside", "arachidyl glucoside"], fn: "Gentle sugar emulsifier", rating: "good", blurb: "Plant-derived sugar-based emulsifiers and mild cleansers. Kind to most skin.", tags: ["surfactant"] },
  { id: "ferments", inci: "Lactobacillus Ferment", aka: ["lactobacillus ferment lysate", "saccharomyces ferment", "saccharomyces lysate", "saccharomyces ferment filtrate", "vitreoscilla ferment", "galactomyces ferment filtrate", "lactobacillus ferment lysate filtrate"], match: ["lactobacillus ferment", "saccharomyces ferment", "saccharomyces lysate", "vitreoscilla ferment", "galactomyces ferment"], fn: "Probiotic ferment", rating: "good", blurb: "Fermented yeast or bacteria filtrates. Skin-conditioning and often soothing.", tags: ["soothing", "antioxidant"] },
];

const EXACT = new Map<string, IngredientInfo>();
for (const ing of INGREDIENTS) {
  EXACT.set(normName(ing.inci), ing);
  for (const a of ing.aka || []) EXACT.set(normName(a), ing);
}

export function normName(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b\d+(\.\d+)?\s*%/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const MATCHERS: { pattern: string; info: IngredientInfo }[] = [];
for (const ing of INGREDIENTS) {
  const pats = new Set<string>();
  for (const m of ing.match || []) pats.add(normName(m));
  for (const a of ing.aka || []) pats.add(normName(a));
  pats.add(normName(ing.inci));
  for (const p of pats) {
    if (p.length >= 4) MATCHERS.push({ pattern: p, info: ing });
  }
}
// Longest patterns first so "betaine salicylate" wins over "salicylate"/others.
MATCHERS.sort((a, b) => b.pattern.length - a.pattern.length);

export function findIngredient(raw: string): IngredientInfo | undefined {
  const n = normName(raw);
  if (!n) return undefined;
  const exact = EXACT.get(n);
  if (exact) return exact;
  const noNums = n.replace(/\b(ci|e|fd c)\s*\d+(\s+\d+)?\b/g, " ").replace(/\s+/g, " ").trim();
  const exact2 = EXACT.get(noNums);
  if (exact2) return exact2;
  for (const m of MATCHERS) {
    // word-start containment: "sodium hyaluronate" matches "hydrolyzed sodium hyaluronate"
    const idx = noNums.indexOf(m.pattern);
    if (idx >= 0 && (idx === 0 || noNums[idx - 1] === " ")) {
      // Avoid overly broad match on bare "alcohol" inside "cetearyl alcohol" (handled by exact matchers first).
      return m.info;
    }
  }
  return undefined;
}

export interface ParsedIngredient {
  raw: string;
  normalized: string;
  position: number;
  percent?: number;
  info?: IngredientInfo;
}

export function parseInci(text: string): ParsedIngredient[] {
  if (!text) return [];
  const t = text
    .replace(/\r/g, "\n")
    .replace(/^\s*(ingredients?|inci|composition)\s*[:\-–]\s*/i, "")
    .replace(/\n+/g, ", ")
    .replace(/[•·|⚫●]/g, ",")
    .replace(/\s+-\s+/g, ", ");
  // Some labels separate with " / " but ingredients themselves contain slashes (Aqua/Water/Eau) — keep slashes.
  // Split on commas/semicolons only outside parentheses so "(6,000 ppm)" stays intact.
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  const chars = Array.from(t);
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    // Keep numeric thousands/decimal separators like "1,2-Hexanediol" or "6,000 ppm" intact.
    const isDigitComma = ch === "," && /\d/.test(chars[i - 1] || "") && /\d/.test(chars[i + 1] || "");
    if ((ch === "," || ch === ";") && depth === 0 && !isDigitComma) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  parts.push(cur);
  const trimmed = parts.map((p) => p.trim()).filter(Boolean);
  const out: ParsedIngredient[] = [];
  const seen = new Set<string>();
  let pos = 0;
  for (const raw of trimmed) {
    // Drop trailing fragrance-free/claims fragments that are too long to be a single INCI name
    if (raw.length > 90 && !raw.includes("(")) continue;
    const pctMatch = raw.match(/(\d+(?:[.,]\d+)?)\s*%/);
    const cleanRaw = raw.replace(/^[\s\-–—]+/, "").replace(/[.*†‡]+$/g, "").trim();
    const normalized = normName(cleanRaw);
    if (!normalized || normalized.length < 2) continue;
    if (seen.has(normalized)) continue;
    seen.add(normalized);
    out.push({
      raw: cleanRaw,
      normalized,
      position: pos,
      percent: pctMatch ? Number(pctMatch[1].replace(",", ".")) : undefined,
      info: findIngredient(cleanRaw),
    });
    pos++;
    if (pos > 90) break;
  }
  return out;
}

export interface ProductContext {
  skinType?: SkinType | "";
  concerns?: ConcernKey[];
}

export type Tone = "good" | "ok" | "watch" | "caution";

/**
 * "universal" = a general use precaution worth knowing for most people using
 * this product (e.g. sun sensitivity, pregnancy note). "contextual" = depends
 * on the person or how the product is used (skin type, sensitivity, frequency,
 * concentration), so it is not a blanket "bad ingredient" label.
 */
export type FlagScope = "universal" | "contextual";

export interface ProductFlag {
  key: string;
  label: string;
  tone: "good" | "info" | "caution";
  detail: string;
  scope: FlagScope;
}

export interface FlaggedIngredient {
  raw: string;
  info: IngredientInfo;
  reason: string;
  scope: FlagScope;
}

export interface IngredientConfidence {
  level: "high" | "medium" | "low";
  label: string;
  knownRatio: number;
  detail: string;
}

export interface IngredientRole {
  id: string;
  label: string;
  count: number;
  examples: string[];
}

export interface CompatibilityNote {
  level: "warn" | "tip" | "good";
  title: string;
  detail: string;
}

export interface ActiveFamilies {
  retinoid: number;
  aha: number;
  bha: number;
  bpo: number;
  vitaminC: number;
  copper: number;
  exfoliants: number;
  spf: number;
  niacinamide: boolean;
  fragrance: boolean;
  dryingAlcohol: boolean;
  pregnancy: string[];
}

export interface IngredientAnalysis {
  ingredients: ParsedIngredient[];
  knownCount: number;
  unknownCount: number;
  score: number;
  verdict: { label: string; blurb: string; tone: Tone };
  highlights: { raw: string; info: IngredientInfo }[];
  watch: FlaggedIngredient[];
  flags: ProductFlag[];
  families: ActiveFamilies;
  compatibility: CompatibilityNote[];
  lowConfidence: boolean;
  confidence: IngredientConfidence;
  roles: IngredientRole[];
}

const EMPTY_FAMILIES = (): ActiveFamilies => ({
  retinoid: 0,
  aha: 0,
  bha: 0,
  bpo: 0,
  vitaminC: 0,
  copper: 0,
  exfoliants: 0,
  spf: 0,
  niacinamide: false,
  fragrance: false,
  dryingAlcohol: false,
  pregnancy: [],
});

export function familiesFromParsed(parsed: ParsedIngredient[]): ActiveFamilies {
  const f = EMPTY_FAMILIES();
  for (const p of parsed) {
    const info = p.info;
    if (!info) continue;
    const n = p.normalized;
    const tags = info.tags;
    if (tags.includes("retinoid")) f.retinoid++;
    if (tags.includes("aha")) f.aha++;
    if (tags.includes("bha")) f.bha++;
    if (tags.includes("benzoyl-peroxide")) f.bpo++;
    if (tags.includes("vitamin-c")) f.vitaminC++;
    if (n.includes("copper")) f.copper++;
    if (tags.includes("exfoliant")) f.exfoliants++;
    if (tags.includes("spf")) f.spf++;
    if (tags.includes("niacinamide")) f.niacinamide = true;
    if (tags.includes("fragrance") || tags.includes("essential-oil")) f.fragrance = true;
    if (tags.includes("drying")) f.dryingAlcohol = true;
    if (tags.includes("pregnancy")) f.pregnancy.push(info.inci);
  }
  return f;
}

export function analyzeProduct(ingredientsText: string, ctx: ProductContext = {}): IngredientAnalysis {
  const parsed = parseInci(ingredientsText);
  const concerns = ctx.concerns || [];
  const skinType = ctx.skinType || "";
  const sensitive = skinType === "sensitive" || concerns.includes("redness");
  const acne = skinType === "oily" || concerns.includes("breakouts") || concerns.includes("pores");
  const dry = skinType === "dry" || concerns.includes("texture");

  let score = 80;
  let bonus = 0;
  let penalty = 0;
  const watch: FlaggedIngredient[] = [];
  const highlights: { raw: string; info: IngredientInfo }[] = [];
  const flags: ProductFlag[] = [];
  const seenFlag = new Set<string>();

  let goodSeen = 0;

  for (const p of parsed) {
    const info = p.info;
    if (!info) continue;
    const tags = info.tags;
    const isFirstFew = p.position <= 6;

    // Bonuses
    if (["barrier", "humectant", "soothing", "antioxidant", "brightening"].some((t) => tags.includes(t as IngredientTag))) {
      const add = Math.min(2.5, 2 / (1 + goodSeen * 0.35));
      bonus += add;
      goodSeen++;
    }
    if (tags.includes("spf")) {
      bonus += isFirstFew ? 6 : 3;
    }
    if (tags.includes("niacinamide")) bonus += isFirstFew ? 4 : 2;
    if (tags.includes("peptide") && !tags.includes("retinoid")) bonus += 2;
    if (
      tags.includes("active") &&
      !tags.includes("irritant") &&
      !tags.includes("drying") &&
      !tags.includes("photosensitizing") &&
      !tags.includes("retinoid") &&
      !tags.includes("exfoliant")
    ) {
      bonus += 2;
    }
    if (tags.includes("retinoid")) bonus += 3;

    // Penalties
    if (tags.includes("fragrance") && !tags.includes("essential-oil")) {
      penalty += sensitive ? 16 : 10;
      addWatch(watch, p.raw, info, sensitive ? "Fragrance is the most common trigger for sensitive or redness-prone skin — and you told us yours leans sensitive." : "Fragrance is the number-one cause of cosmetic irritation. Fine for many, worth knowing if your skin is reactive.");
    }
    if (tags.includes("essential-oil")) {
      penalty += sensitive ? 8 : 4;
      addWatch(watch, p.raw, info, sensitive ? "Essential oils carry fragrant compounds that can irritate sensitive skin." : "Essential oils smell lovely but can sensitise skin over time.");
    }
    if (tags.includes("drying")) {
      penalty += dry || sensitive ? 11 : 6;
      addWatch(watch, p.raw, info, dry ? "Drying alcohol can leave dry skin feeling tighter and rougher." : "Drying alcohol can strip moisture, especially if it's high on the list.");
    }
    if (tags.includes("sulfate") && tags.includes("irritant")) {
      penalty += 6;
      addWatch(watch, p.raw, info, "A harsh foaming cleanser that can strip the skin — best avoided on your face if you're dry or sensitive.");
    } else if (tags.includes("sulfate")) {
      penalty += 2;
    }
    if (tags.includes("irritant") && !tags.includes("fragrance") && !tags.includes("drying") && !(tags.includes("sulfate") && tags.includes("irritant"))) {
      penalty += sensitive ? 5 : 2.5;
      addWatch(watch, p.raw, info, sensitive ? "A known potential irritant — extra relevant for sensitive skin." : "Can irritate some skin types, especially in higher concentrations.");
    }
    if (tags.includes("comedogenic")) {
      penalty += acne ? 7 : 2.5;
      addWatch(watch, p.raw, info, acne ? "A richer emollient with a reputation for clogging pores — you mentioned breakouts or congestion, so keep an eye on this one." : "Can feel heavy or congesting on acne-prone or oily skin.");
    }
    if (tags.includes("preservative") && (tags.includes("irritant") || info.id === "mit")) {
      penalty += 6;
      addWatch(watch, p.raw, info, "A preservative with a higher allergy risk. Best avoided in leave-on products if your skin is sensitive.");
    }
    if (tags.includes("photosensitizing")) penalty += 1.5;
    if (tags.includes("retinoid") || tags.includes("exfoliant")) penalty += 1;

    if (
      info.rating === "good" &&
      ["active", "barrier", "brightening", "soothing", "antioxidant", "humectant", "spf", "peptide"].some((t) => tags.includes(t as IngredientTag))
    ) {
      highlights.push({ raw: p.raw, info });
    }

    // Flags
    if (tags.includes("fragrance") && !seenFlag.has("fragrance")) {
      seenFlag.add("fragrance");
      flags.push({
        key: "fragrance",
        label: "Fragrance",
        tone: "caution",
        detail: sensitive ? "You marked your skin as sensitive, so fragrance may be worth skipping — it's a common trigger, not a universal villain." : "Contains fragrance or fragrant plant oils. Fine for many; worth knowing if your skin is reactive.",
        scope: "contextual",
      });
    }
    if (tags.includes("drying") && !seenFlag.has("drying")) {
      seenFlag.add("drying");
      flags.push({ key: "drying", label: "Drying alcohol", tone: "caution", detail: "Alcohol Denat. can feel light but may dry or sting, especially for dry or sensitive skin.", scope: "contextual" });
    }
    if (tags.includes("retinoid") && !seenFlag.has("retinoid")) {
      seenFlag.add("retinoid");
      flags.push({ key: "retinoid", label: "Retinoid · PM", tone: "info", detail: "General use note: use at night, ease in, and wear SPF every morning.", scope: "universal" });
    }
    if (tags.includes("exfoliant") && !seenFlag.has("exfoliant")) {
      seenFlag.add("exfoliant");
      flags.push({ key: "exfoliant", label: "Exfoliating acid", tone: "info", detail: "General use note: worth spacing out from other acids or retinoids in the same session.", scope: "universal" });
    }
    if (tags.includes("spf") && !seenFlag.has("spf")) {
      seenFlag.add("spf");
      flags.push({ key: "spf", label: "SPF", tone: "good", detail: "Contains UV filters — your morning essential.", scope: "universal" });
    }
    if (tags.includes("comedogenic") && acne && !seenFlag.has("comedogenic")) {
      seenFlag.add("comedogenic");
      flags.push({ key: "comedogenic", label: "Could congest", tone: "caution", detail: "Contains a richer emollient that can congest some breakout-prone skin — not everyone reacts.", scope: "contextual" });
    }
    if (tags.includes("pregnancy") && !seenFlag.has("pregnancy")) {
      seenFlag.add("pregnancy");
      flags.push({ key: "pregnancy", label: "Pregnancy note", tone: "info", detail: "Contains an ingredient usually skipped during pregnancy or breastfeeding — ask your doctor or pharmacist.", scope: "universal" });
    }
  }

  score = Math.round(Math.max(20, Math.min(99, score + bonus - penalty)));
  const knownCount = parsed.filter((p) => p.info).length;
  const unknownCount = parsed.length - knownCount;
  const confidence = buildConfidence(parsed.length, knownCount);
  const lowConfidence = parsed.length > 0 && confidence.level === "low";
  const roles = buildRoles(parsed);

  const f = familiesFromParsed(parsed);

  if (f.fragrance) flags.unshift({
    key: "scented",
    label: "Scented",
    tone: "info",
    detail: "Has a fragrance or essential-oil component. Not automatically bad — just worth knowing.",
    scope: "contextual",
  });

  const compatibility: CompatibilityNote[] = [];
  if (f.retinoid > 0 && (f.aha > 0 || f.bha > 0)) {
    compatibility.push({ level: "warn", title: "Retinoid + acids in one", detail: "Worth not pairing this with other exfoliants or retinoids in the same routine. Start once or twice a week at night if you try it." });
  }
  if (f.aha > 0 && f.bha > 0) {
    compatibility.push({ level: "tip", title: "Two acids, one product", detail: "AHA + BHA together can be potent. Consider 1–2 evenings a week to start and spacing out other exfoliants." });
  }
  if (f.vitaminC > 0 && f.copper > 0) {
    compatibility.push({ level: "tip", title: "Vitamin C + copper peptides", detail: "They prefer different shifts. Use vitamin C in the morning and copper peptides at night." });
  }
  if (f.retinoid > 0) {
    compatibility.push({ level: "tip", title: "Retinoid etiquette", detail: "Common practice: nights only, pea-sized amount, moisturiser after. Skip while pregnant or breastfeeding, and wear SPF daily." });
  }
  if (f.exfoliants > 0 && !f.retinoid) {
    compatibility.push({ level: "tip", title: "Acid etiquette", detail: "Start 1–2 evenings a week. Worth spacing out from retinoids and other exfoliants on the same night, and wear SPF every morning." });
  }
  if (f.bpo > 0) {
    compatibility.push({ level: "tip", title: "Benzoyl peroxide etiquette", detail: "Can bleach towels and pillowcases. Worth alternating nights with retinoids, or using it in the morning only." });
  }
  if (f.fragrance && sensitive) {
    compatibility.push({ level: "warn", title: "Scent vs. your sensitive skin", detail: "Your profile says your skin is sensitive or redness-prone. Patch test on your jaw for 2–3 nights before going all-in." });
  }

  const verdict = scoreVerdict(score);

  const flagsDedup = flags.filter((fl, i, arr) => arr.findIndex((x) => x.key === fl.key) === i);

  return {
    ingredients: parsed,
    knownCount,
    unknownCount,
    score,
    verdict,
    highlights: highlights.slice(0, 5),
    watch: dedupeWatch(watch).slice(0, 5),
    flags: flagsDedup.slice(0, 6),
    families: f,
    compatibility,
    lowConfidence,
    confidence,
    roles,
  };
}

function buildConfidence(total: number, known: number): IngredientConfidence {
  if (total === 0) {
    return { level: "low", label: "No ingredient list", knownRatio: 0, detail: "Add or scan an ingredient list to get a read." };
  }
  const knownRatio = known / total;
  if (known < 3 || knownRatio < 0.6) {
    return {
      level: "low",
      label: "Low confidence",
      knownRatio,
      detail: `We only recognised ${known} of ${total} ingredients on this label, so treat the match score as a rough guess — not a verdict on the formula.`,
    };
  }
  if (knownRatio < 0.85) {
    return {
      level: "medium",
      label: "Medium confidence",
      knownRatio,
      detail: `We recognised ${known} of ${total} ingredients. The rest are outside our dictionary and aren't assumed bad.`,
    };
  }
  return {
    level: "high",
    label: "High confidence",
    knownRatio,
    detail: `We recognised ${known} of ${total} ingredients. Labels still don't show concentration, pH or how a formula is made.`,
  };
}

const ROLE_DEFS: { id: string; label: string; match: (info: IngredientInfo) => boolean }[] = [
  { id: "hydration", label: "Hydration", match: (i) => i.tags.includes("humectant") },
  { id: "barrier", label: "Barrier support", match: (i) => i.tags.includes("barrier") },
  { id: "soothing", label: "Soothing", match: (i) => i.tags.includes("soothing") },
  { id: "brightening", label: "Brightening", match: (i) => i.tags.includes("brightening") },
  { id: "antioxidants", label: "Antioxidants", match: (i) => i.tags.includes("antioxidant") },
  {
    id: "renewal",
    label: "Exfoliation / renewal",
    match: (i) => ["exfoliant", "aha", "bha", "retinoid"].some((t) => i.tags.includes(t as IngredientTag)),
  },
  { id: "sun", label: "UV protection", match: (i) => i.tags.includes("spf") },
  {
    id: "actives",
    label: "Other actives",
    match: (i) =>
      i.tags.includes("active") &&
      !["exfoliant", "aha", "bha", "retinoid"].some((t) => i.tags.includes(t as IngredientTag)),
  },
  { id: "emollients", label: "Emollients / occlusives", match: (i) => ["emollient", "oil", "silicone"].some((t) => i.tags.includes(t as IngredientTag)) },
  { id: "cleansing", label: "Cleansing surfactants", match: (i) => ["surfactant", "sulfate"].some((t) => i.tags.includes(t as IngredientTag)) },
  { id: "fragrance", label: "Scent / fragrance", match: (i) => ["fragrance", "essential-oil"].some((t) => i.tags.includes(t as IngredientTag)) },
  { id: "preservation", label: "Preservation", match: (i) => i.tags.includes("preservative") },
];

function buildRoles(parsed: ParsedIngredient[]): IngredientRole[] {
  const out: IngredientRole[] = [];
  for (const def of ROLE_DEFS) {
    const examples: string[] = [];
    let count = 0;
    for (const p of parsed) {
      if (!p.info || !def.match(p.info)) continue;
      count++;
      if (examples.length < 3 && !examples.includes(p.info.inci)) examples.push(p.info.inci);
    }
    if (count > 0) out.push({ id: def.id, label: def.label, count, examples });
  }
  return out;
}

function addWatch(list: FlaggedIngredient[], raw: string, info: IngredientInfo, reason: string, scope: FlagScope = "contextual") {
  if (list.some((w) => w.info.id === info.id)) return;
  list.push({ raw, info, reason, scope });
}
function dedupeWatch(list: FlaggedIngredient[]): FlaggedIngredient[] {
  const seen = new Set<string>();
  return list.filter((w) => {
    if (seen.has(w.info.id)) return false;
    seen.add(w.info.id);
    return true;
  });
}

export function scoreVerdict(score: number): { label: string; blurb: string; tone: Tone } {
  if (score >= 85) return { label: "Green flag", blurb: "Gentle-looking lineup on paper. Skin has the final vote — patch test and see how yours feels.", tone: "good" };
  if (score >= 70) return { label: "Pretty good", blurb: "Solid lineup on paper, with a couple of details worth watching for your skin.", tone: "good" };
  if (score >= 55) return { label: "Mixed bag", blurb: "Some helpful ingredients, some maybes. How your skin responds matters more than the list.", tone: "ok" };
  if (score >= 40) return { label: "Tread carefully", blurb: "A few common triggers here. Not a hard no — patch test and introduce slowly if you try it.", tone: "watch" };
  return { label: "High drama", blurb: "Lots of potential triggers on this label. Patch test carefully or give it a miss — your call.", tone: "caution" };
}

export function scoreColor(score: number): string {
  if (score >= 85) return "var(--score-excellent)";
  if (score >= 70) return "var(--score-good)";
  if (score >= 55) return "var(--score-mixed)";
  if (score >= 40) return "var(--score-watch)";
  return "var(--score-poor)";
}

export function inferCategory(name: string, ingredientsText: string, hint?: string): ProductCategory {
  const s = `${hint || ""} ${name} ${ingredientsText}`.toLowerCase();
  if (hint) {
    const h = hint.toLowerCase();
    if (h.includes("cleanser")) return "cleanser";
    if (h.includes("toner")) return "toner";
    if (h.includes("sunscreen") || h.includes("sun protection")) return "sunscreen";
    if (h.includes("moistur")) return "moisturizer";
    if (h.includes("eye")) return "eye";
    if (h.includes("mask")) return "mask";
    if (h.includes("oil") && !h.includes("oil control")) return "oil";
  }
  if (/\b(spf|sunscreen|sun fluid|sun milk|uvmune|anthelios|sun protect)\b/.test(s) || /\b(spf|sun)\b.*\d{2}/.test(s)) return "sunscreen";
  if (/\b(cleanser|cleansing|face wash|facial wash|foaming|micellar|cleansing water|balm)\b/.test(s)) return "cleanser";
  if (/\b(toner|toning|essence)\b/.test(s)) return "toner";
  if (/\b(eye cream|eye serum|eye contour)\b/.test(s)) return "eye";
  if (/\b(mask|peel|peeling solution)\b/.test(s)) return "mask";
  if (/\b(facial oil|face oil|oil serum)\b/.test(s)) return "oil";
  if (/\b(lotion|cream|moisturi[sz]er|moisturi[sz]ing|gel cream|emulsion)\b/.test(s)) return "moisturizer";
  if (/\b(serum|treatment|exfoliant|acid|retinol|niacinamide|vitamin c|bha|aha)\b/.test(s)) return "treatment";
  return "other";
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  cleanser: "Cleanser",
  toner: "Toner & essence",
  treatment: "Serum & treatment",
  moisturizer: "Moisturiser",
  sunscreen: "SPF",
  eye: "Eye care",
  oil: "Face oil",
  mask: "Mask",
  other: "Other",
};
