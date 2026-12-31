import type { Product, ProductCategory } from "@/lib/types";

export interface SeedProduct {
  id: string;
  name: string;
  brand: string;
  barcode: string;
  category: ProductCategory;
  ingredientsText: string;
}

/**
 * A small, curated starter catalogue so search works offline and on first run.
 * Ingredient lists were retrieved from Open Beauty Facts (openbeautyfacts.org,
 * ODbL) on 31 Dec 2026 and lightly normalised (whitespace only). Always check
 * the label on your own product — brands reformulate.
 */
export const SEED_PRODUCTS: SeedProduct[] = [
  {
    "id": "cerave-foaming-cleanser",
    "name": "Foaming Facial Cleanser",
    "brand": "CeraVe",
    "barcode": "3606000537750",
    "category": "cleanser",
    "ingredientsText": "Aqua/Water/Eau, Cocamidopropyl Hydroxysultaine, Glycerin, Sodium Lauroyl Sarcosinate, PEG-150 Pentaerythrityl Tetrastearate, Niacinamide, PEG-6 Caprylic/Capric Glycerides, Sodium Methyl Cocoyl Taurate, Propylene Glycol, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Methylparaben, Sodium Chloride, Sodium Lauroyl Lactylate, Cholesterol, Disodium EDTA, Propylparaben, Citric Acid, Tetrasodium EDTA, Hydrolyzed Hyaluronic Acid, Phytosphingosine, Xanthan Gum"
  },
  {
    "id": "ordinary-hyaluronic-acid",
    "name": "Hyaluronic Acid 2% + B5",
    "brand": "The Ordinary",
    "barcode": "0769915233506",
    "category": "treatment",
    "ingredientsText": "Aqua/Water/Eau, Sodium Hyaluronate, Propanediol, Pentylene Glycol, Hydrolyzed Hyaluronic Acid, Sodium Hyaluronate Crosspolymer, Phospholipids, Sphingolipids, Panthenol, Anthemis Nobilis Flower Extract, Glycerin, Polysorbate 20, Citric Acid, Sodium Citrate, P-Anisic Acid, Tocopherol, Trisodium Ethylenediamine Disuccinate, Caprylyl Glycol, Ethoxydiglycol, Ethylhexylglycerin, Hexylene Glycol, Phenoxyethanol, Chlorphenesin"
  },
  {
    "id": "paulas-choice-2-bha",
    "name": "Skin Perfecting 2% BHA Liquid Exfoliant",
    "brand": "Paula's Choice",
    "barcode": "0787734079020",
    "category": "treatment",
    "ingredientsText": "Aqua, Methylpropanediol, Butylene Glycol, Salicylic Acid, Camellia Oleifera Leaf Extract, Polysorbate 20, Sodium Hydroxide, Tetrasodium EDTA"
  },
  {
    "id": "lrp-uvmune-400",
    "name": "Anthelios UVMune 400 SPF 50+",
    "brand": "La Roche-Posay",
    "barcode": "3337875917407",
    "category": "sunscreen",
    "ingredientsText": "Aqua, Alcohol Denat., Silica, Diisopropyl Adipate, Diisopropyl Sebacate, Ethylhexyl Triazone, Butyl Methoxydibenzoylmethane, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Dicaprylyl Carbonate, Glycerin, Propanediol, C12-22 Alkyl Acrylate/Hydroxyethylacrylate Copolymer, Diethylamino Hydroxybenzoyl Hexyl Benzoate, C12-15 Alkyl Benzoate, Methoxypropylamino Cyclohexenylidene Ethoxyethylcyanoacetate, Perlite, Drometrizole Trisiloxane, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Citric Acid, Disodium Phosphate, Hydroxyacetophenone, Hydroxyethylcellulose, 2-Mercaptonicotinoyl Glycine, Pentaerythrityl Tetra-Di-T-Butyl Hydroxyhydrocinnamate, Pentylene Glycol, Polysorbate 60, Sodium Phosphate, Sodium Thiosulfate, Terephthalylidene Dicamphor Sulfonic Acid, Tocopherol, Triethanolamine, Trisodium Ethylenediamine Disuccinate"
  },
  {
    "id": "cetaphil-moisturising-cream",
    "name": "Moisturising Cream",
    "brand": "Cetaphil",
    "barcode": "3499320013017",
    "category": "moisturizer",
    "ingredientsText": "aqua, glycerin, petrolatum, dicaprylyl ether, dimethicone, glyceryl stearate, cetyl alcohol, helianthus annuus seed oil, prunus amygdalus dulcis oil, tocopherol, tocopheryl acetate, panthenol, citric acid, sodium hydroxide, benzyl alcohol, phenoxyethanol, caprylyl glycol"
  },
  {
    "id": "cetaphil-gentle-cleanser",
    "name": "Gentle Skin Cleanser",
    "brand": "Cetaphil",
    "barcode": "8906005274106",
    "category": "cleanser",
    "ingredientsText": "AQUA, GLYCERIN, CETEARYL ALCOHOL, PANTHENOL, NIACINAMIDE, PANTOLACTONE, XANTHAN GUM, SODIUM COCOYL ISETHIONATE, SODIUM BENZOATE, CITRIC ACID."
  },
  {
    "id": "garnier-micellar-water",
    "name": "Micellar Cleansing Water All-in-1",
    "brand": "Garnier",
    "barcode": "3600542081337",
    "category": "cleanser",
    "ingredientsText": "AQUA / WATER, HEXYLENE GLYCOL, GLYCERIN, POLOXAMER 184, DISODIUM COCOAMPHODIACETATE, DISODIUM EDTA, CITRIC ACID, PANTHENOL, MYRTRIMONIUM BROMIDE"
  },
  {
    "id": "ordinary-nmf-ha",
    "name": "Natural Moisturizing Factors + HA",
    "brand": "The Ordinary",
    "barcode": "0769915190731",
    "category": "moisturizer",
    "ingredientsText": "Aqua (Water), Caprylic/Capric Triglyceride, Cetyl Alcohol, Propanediol, Stearyl Alcohol, Glycerin, Sodium Hyaluronate, Arginine, Aspartic Acid, Glycine, Alanine, Serine, Valine, Isoleucine, Proline, Threonine, Histidine, Phenylalanine, Glucose, Maltose, Fructose, Trehalose, Sodium Pca, Pca, Sodium Lactate, Urea, Allantoin, Linoleic Acid, Oleic Acid, Phytosteryl Canola Glycerides, Palmitic Acid, Stearic Acid, Lecithin, Triolein, Tocopherol, Carbomer, Isoceteth-20, Polysorbate 60, Sodium Chloride, Citric Acid, Trisodium Ethylenediamine Disuccinate, Pentylene Glycol, Triethanolamine, Sodium Hydroxide, Phenoxyethanol, Chlorphenesin."
  },
  {
    "id": "bioderma-sensibio-h2o",
    "name": "Sensibio H2O Micellar Water",
    "brand": "Bioderma",
    "barcode": "3401345935571",
    "category": "cleanser",
    "ingredientsText": "AQUA/WATER/EAU, PEG-6 CAPRYLIC/CAPRIC GLYCERIDES, FRUCTOOLIGOSACCHARIDES, MANNITOL, XYLITOL, RHAMNOSE, CUCUMIS SATIVUS (CUCUMBER) FRUIT EXTRACT, PROPYLENE GLYCOL, CETRIMONIUM BROMIDE, DISODIUM EDTA. [BI 446]"
  },
  {
    "id": "cerave-moisturising-lotion",
    "name": "Moisturising Lotion",
    "brand": "CeraVe",
    "barcode": "3337875597210",
    "category": "moisturizer",
    "ingredientsText": "AQUA/WATER, GLYCERIN, CAPRYLIC/CAPRIC TRIGLYCERIDE, CETEARYL ALCOHOL, CETYL ALCOHOL, DIMETHICONE, PHENOXYETHANOL, POLYSORBATE 20, CETEARETH-20, BEHENTRIMONIUM METHOSULFATE, POLYGLYCERYL-3 DIISOSTEARATE, SODIUM LAUROYL LACTYLATE, ETHYLHEXYLGLYCERIN, POTASSIUM PHOSPHATE, DISODIUM EDTA, DIPOTASSIUM PHOSPHATE, CERAMIDE NP, CERAMIDE AP, PHYTO SPHINGOSINE, CHOLESTEROL, XANTHAN GUM, CARBOMER, SODIUM HYALURONATE, TOCOPHEROL, CERAMIDE EOP."
  },
  {
    "id": "cerave-sa-smoothing-cleanser",
    "name": "SA Smoothing Cleanser",
    "brand": "CeraVe",
    "barcode": "3337875795456",
    "category": "cleanser",
    "ingredientsText": "AQUA/WATER, SODIUM LAUROYL SARCOSINATE. COCAMIDOPROPYL HYDROXYSULTAINE, GLYCERIN, NIACINAMIDE. GLUCONOLACTONE, SODIUM METHYL COCOYL TAURATE, PEG-150 PENTAERYTHRITYL TETRASTEARATE, CERAMIDE NP, CERAMIDE AP, CERAMIDE EOP, CARBOMER, CALCIUM GLUCONATE, SALICYLIC ACID. SODIUM BENZOATE, SODIUM LAUROYL LACTYLATE, CHOLESTEROL. PHENOXYETHANOL, DISODIUM EDTA, TETRASODIUM EDTA, HYALURONIC ACID, PHYTOSPHINGOSINE, XANTHAN GUM, ETHYLHEXYLGLYCERIN."
  },
  {
    "id": "avene-thermal-spring-water",
    "name": "Thermal Spring Water Spray",
    "brand": "Avène",
    "barcode": "3282770259490",
    "category": "toner",
    "ingredientsText": "Avène thermal spring water (Avène aqua), Nitrogen"
  }
];

export function seedToProduct(s: SeedProduct): Product {
  const now = Date.now();
  return {
    id: `seed-${s.id}`,
    name: s.name,
    brand: s.brand,
    barcode: s.barcode,
    category: s.category,
    ingredientsText: s.ingredientsText,
    source: "catalog",
    createdAt: now,
    updatedAt: now,
  };
}
