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
 * A curated starter catalogue so search works offline and on first run.
 * Ingredient lists were retrieved from Open Beauty Facts (openbeautyfacts.org,
 * ODbL) on 31 Dec 2026 and expanded on 1 Jan 2027. Lists were normalised for
 * consistent INCI casing, line-wrap artefacts, OCR typos and trailing formula
 * codes; ingredient order and composition were not altered. Always check the
 * label on your own product — brands reformulate.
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
  },
  {
    "id": "cerave-hydrating-cleanser",
    "name": "Hydrating Facial Cleanser",
    "brand": "CeraVe",
    "barcode": "3606000537576",
    "category": "cleanser",
    "ingredientsText": "Aqua/Water/Eau, Glycerin, Cetearyl Alcohol, PEG-40 Stearate, Stearyl Alcohol, Potassium Phosphate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Glyceryl Stearate, Behentrimonium Methosulfate, Sodium Lauroyl Lactylate, Sodium Hyaluronate, Cholesterol, Phenoxyethanol, Disodium EDTA, Dipotassium Phosphate, Tocopherol, Phytosphingosine, Xanthan Gum, Cetyl Alcohol, Polysorbate 20, Ethylhexylglycerin"
  },
  {
    "id": "cerave-acne-foaming-cleanser",
    "name": "Acne Foaming Cream Cleanser",
    "brand": "CeraVe",
    "barcode": "3606000512238",
    "category": "cleanser",
    "ingredientsText": "Benzoyl Peroxide 4%, Water, Glycerin, Propylene Glycol, Cocamidopropyl Hydroxysultaine, Sodium C14-16 Olefin Sulfonate, Xanthan Gum, Potassium Hydroxide, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Niacinamide, Glycolic Acid, Sodium Chloride, Sodium Citrate, Sodium Hyaluronate, Sodium Lauroyl Lactylate, Sodium Hydroxide, Cholesterol, Phenoxyethanol, Propanediol, Citric Acid, Tetrasodium EDTA, Diethylhexyl Sodium Sulfosuccinate, Phytosphingosine, Ethylhexylglycerin, Benzoic Acid"
  },
  {
    "id": "cerave-cream-to-foam-cleanser",
    "name": "Hydrating Cream-to-Foam Cleanser",
    "brand": "CeraVe",
    "barcode": "3337875743563",
    "category": "cleanser",
    "ingredientsText": "Aqua/Water, Glycerin, Sodium Methyl Cocoyl Taurate, Coco-Betaine, Sodium Cocoyl Isethionate, Sodium Chloride, PCA, PPG-5-Ceteth-20, PEG-100 Stearate, PEG-150 Pentaerythrityl Tetrastearate, PEG-6 Caprylic/Capric Glycerides, PEG-30 Dipolyhydroxystearate, CI 77891/Titanium Dioxide, Aspartic Acid, Ceramide NP, Ceramide AP, Ceramide EOP, Sorbitan Isostearate, Carbomer, Glycol Distearate, Glyceryl Stearate, Glyceryl Oleate, Glycine, Trideceth-6, Cetearyl Alcohol, Behentrimonium Methosulfate, Threonine, Sodium Hydroxide, Salicylic Acid, Sodium PCA, Sodium Lactate, Arginine, Sodium Lauroyl Lactylate, Serine, Sodium Benzoate, Valine, Sodium Hyaluronate, Proline, Isoleucine, Cholesterol, Phenoxyethanol, Alanine, Phenylalanine, Coconut Acid, Coco-Glucoside, Chlorphenesin, Disodium EDTA, Hydroxyethyl Urea, Citric Acid, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Caprylyl Glycol, Phytosphingosine, Xanthan Gum, Histidine, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Polyquaternium-53, Polyquaternium-39, Polysorbate 60, Ethylhexylglycerin, Benzoic Acid"
  },
  {
    "id": "lrp-toleriane-cleanser",
    "name": "Toleriane Hydrating Gentle Cleanser",
    "brand": "La Roche-Posay",
    "barcode": "3337875545778",
    "category": "cleanser",
    "ingredientsText": "Aqua/Water/Eau, Glycerin, Pentaerythrityl Tetraethylhexanoate, Propanediol, Ammonium Polyacryloyldimethyl Taurate, Polysorbate 60, Ceramide NP, Niacinamide, Sodium Chloride, Coco-Betaine, Disodium EDTA, Caprylyl Glycol, Citric Acid, Trisodium Ethylenediamine Disuccinate, Panthenol, Pentylene Glycol, Ethylhexylglycerin, Tocopherol, Chlorphenesin"
  },
  {
    "id": "bioderma-sebium-gel",
    "name": "Sébium Gel Moussant",
    "brand": "Bioderma",
    "barcode": "3401578653709",
    "category": "cleanser",
    "ingredientsText": "Aqua/Water/Eau, Sodium Cocoamphoacetate, Sodium Laureth Sulfate, Methylpropanediol, Disodium EDTA, Mannitol, Xylitol, Rhamnose, Fructooligosaccharides, Zinc Sulfate, Copper Sulfate, Ginkgo Biloba Leaf Extract, PEG-90 Glyceryl Isostearate, Lactic Acid, Laureth-2, Potassium Sorbate, Sodium Chloride, Propylene Glycol, Sodium Hydroxide, Fragrance (Parfum)"
  },
  {
    "id": "garnier-vitamin-c-wash",
    "name": "SkinActive Vitamin C Brightening Cream Cleanser",
    "brand": "Garnier",
    "barcode": "3600542586108",
    "category": "cleanser",
    "ingredientsText": "Aqua/Water, Glycerin, Sodium Methyl Cocoyl Taurate, Coco-Betaine, Sodium Cocoyl Isethionate, Sodium Chloride, Glyceryl Stearate, PEG-100 Stearate, PPG-5-Ceteth-20, PEG-55 Propylene Glycol Oleate, Sodium Citrate, Sodium Hydroxide, Coconut Acid, Ascorbyl Glucoside, Polyquaternium-53, Propylene Glycol, Caprylyl Glycol, Citric Acid, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Sodium Benzoate, Salicylic Acid, Phenoxyethanol, Chlorphenesin, Linalool, Limonene, Parfum/Fragrance"
  },
  {
    "id": "neutrogena-ultra-gentle-cleanser",
    "name": "Ultra Gentle Daily Cleanser",
    "brand": "Neutrogena",
    "barcode": "0070501872956",
    "category": "cleanser",
    "ingredientsText": "Water, Glycerin, Cocamidopropyl Betaine, Lauryl Glucoside, Potassium Acrylates Copolymer, PEG-120 Methyl Glucose Dioleate, Disodium Lauroamphodiacetate, Sodium Cocoyl Sarcosinate, Ethylhexylglycerin, Caprylyl Glycol, Potassium Sorbate, Fragrance"
  },
  {
    "id": "simple-refreshing-wash",
    "name": "Refreshing Facial Wash",
    "brand": "Simple",
    "barcode": "8909106061781",
    "category": "cleanser",
    "ingredientsText": "Aqua, Cocamidopropyl Betaine, Propylene Glycol, Hydroxypropyl Methylcellulose, Panthenol, Disodium EDTA, Sodium Hydroxide, Dipropylene Glycol, Phenoxyethanol, Sodium Chloride, Tocopheryl Acetate, Citric Acid"
  },
  {
    "id": "cosrx-good-morning-cleanser",
    "name": "Low pH Good Morning Gel Cleanser",
    "brand": "COSRX",
    "barcode": "0021599190200",
    "category": "cleanser",
    "ingredientsText": "Water, Cocamidopropyl Betaine, Sodium Lauroyl Methyl Isethionate, Sodium Chloride, Butylene Glycol, Polysorbate 20, Styrax Japonicus Branch/Fruit/Leaf Extract, Saccharomyces Ferment, Cryptomeria Japonica Leaf Extract, Nelumbo Nucifera Leaf Extract, Pinus Palustris Leaf Extract, Ulmus Davidiana Root Extract, Oenothera Biennis (Evening Primrose) Flower Extract, Pueraria Lobata Root Extract, Melaleuca Alternifolia (Tea Tree) Leaf Oil, Allantoin, Caprylyl Glycol, Ethylhexylglycerin, Betaine Salicylate, Citric Acid, Ethyl Hexanediol, 1,2-Hexanediol, Trisodium Ethylenediamine Disuccinate, Sodium Benzoate, Disodium EDTA"
  },
  {
    "id": "inkey-oat-balm",
    "name": "Oat Cleansing Balm",
    "brand": "The INKEY List",
    "barcode": "5060879828872",
    "category": "cleanser",
    "ingredientsText": "Prunus Amygdalus Dulcis (Sweet Almond) Oil, PEG-20 Glyceryl Triisostearate, Avena Sativa (Oat) Kernel Oil, Cera Microcristallina, Helianthus Annuus (Sunflower) Seed Wax, Sorbitan Olivate, Polyglyceryl-10 Stearate, Polyglyceryl-6 Caprylate, Polyglyceryl-4 Caprate, Jojoba Esters, Phenoxyethanol, Aqua (Water), Hippophae Rhamnoides (Seaberry) Fruit Oil, Tocopherol, Polyglycerin-3, Acacia Decurrens (Early Green Wattle) Flower Wax, Helianthus Annuus (Sunflower) Seed Oil, Ascorbyl Palmitate"
  },
  {
    "id": "fresh-soy-cleanser",
    "name": "Soy Face Cleanser",
    "brand": "Fresh",
    "barcode": "0809280149078",
    "category": "cleanser",
    "ingredientsText": "Aqua (Water), Coco-Glucoside, Glycerin, Butylene Glycol, PEG-7 Glyceryl Cocoate, Xanthan Gum, Glycine Soja (Soybean) Oil, Helianthus Annuus (Sunflower) Seed Oil, Borago Officinalis Seed Oil, Aloe Barbadensis Leaf Juice, Cucumis Sativus (Cucumber) Fruit Extract, Rosa Damascena Extract, Rosa Damascena Flower Water, Centaurea Cyanus Flower Extract, Glycine Soja (Soybean) Sterols, Panax Ginseng Root Extract, Rosa Damascena Flower Oil, Malva Sylvestris (Mallow) Flower Extract, Tocopherol, Ascorbyl Palmitate, PEG-120 Methyl Glucose Dioleate, PEG-40 Hydrogenated Castor Oil, Caprylyl Glycol, Polysorbate 20, Caprylic/Capric Triglyceride, Silica, Benzoic Acid, Disodium EDTA, Citric Acid, Behenyl Alcohol, Glyceryl Stearate, Lecithin, Pentylene Glycol, Hydrolyzed Soy Protein, Caramel, Sodium Benzoate, Potassium Sorbate, Phenoxyethanol"
  },
  {
    "id": "clinique-liquid-soap",
    "name": "All About Clean Liquid Facial Soap Mild",
    "brand": "Clinique",
    "barcode": "0695652145638",
    "category": "cleanser",
    "ingredientsText": "Water/Aqua/Eau, Sodium Laureth Sulfate, Sodium Chloride, Cocamidopropyl Hydroxysultaine, Lauramidopropyl Betaine, Sodium Cocoyl Sarcosinate, TEA-Cocoyl Glutamate, Di-PPG-2 Myreth-10 Adipate, Aloe Barbadensis Leaf Juice, PEG-120 Methyl Glucose Dioleate, Sucrose, Sodium Hyaluronate, Cetyl Triethylmonium Dimethicone PEG-8 Succinate, Butylene Glycol, Hexylene Glycol, Polyquaternium-7, Laureth-2, Caprylyl Glycol, Sodium Sulfate, Tocopheryl Acetate, EDTA, Disodium EDTA, Phenoxyethanol"
  },
  {
    "id": "skin1004-centella-foam",
    "name": "Madagascar Centella Ampoule Foam",
    "brand": "SKIN1004",
    "barcode": "8809913830818",
    "category": "cleanser",
    "ingredientsText": "Aqua, Sodium Cocoyl Isethionate, Glycerin, Sodium Methyl Cocoyl Taurate, Coco-Betaine, Centella Asiatica Extract, Potassium Cocoyl Glycinate, 1,2-Hexanediol, Potassium Cocoate, Potassium Benzoate, Polyquaternium-67, Citric Acid, Sodium Chloride, Butylene Glycol, Dextrin, Theobroma Cacao (Cocoa) Extract, Disodium EDTA, Sodium Acetate, Sodium Bicarbonate, Sodium Hyaluronate, Coptis Chinensis Root Extract, Coccinia Indica Fruit Extract, Eclipta Prostrata Extract"
  },
  {
    "id": "dermalogica-special-gel",
    "name": "Special Cleansing Gel",
    "brand": "Dermalogica",
    "barcode": "0885204332900",
    "category": "cleanser",
    "ingredientsText": "Water/Aqua/Eau, Disodium Laureth Sulfosuccinate, Sodium Lauroyl Sarcosinate, Quillaja Saponaria Bark Extract, Lavandula Angustifolia (Lavender) Oil, Melissa Officinalis Leaf Extract, Citrus Limon (Lemon) Peel Oil, Citrus Aurantium Bergamia (Bergamot) Fruit Oil, Cymbopogon Winterianus Herb Oil, Glycerin, Cocamidopropyl Betaine, Coco-Betaine, Hydroxyethylcellulose, Sodium Cocoyl Isethionate, Capryloyl Glycine, Sodium Lauryl Sulfoacetate, Methylpropanediol, Ethylhexylglycerin, Caprylhydroxamic Acid, PPG-5-Ceteth-20, Sodium Hydroxide, Disodium EDTA"
  },
  {
    "id": "curel-foaming-wash",
    "name": "Foaming Facial Wash",
    "brand": "Curél",
    "barcode": "4901301269348",
    "category": "cleanser",
    "ingredientsText": "Aqua, Glycerin, Maltitol, Propylene Glycol, PEG-150, Sodium Cocoyl Glutamate, Sodium Lauroyl Aspartate, Lauryl Hydroxysultaine, Polysorbate 60, Ethylhexylglycerin, Disodium EDTA, Dipotassium Glycyrrhizate, Potassium Hydroxide, Phenoxyethanol, Methylparaben"
  },
  {
    "id": "farmacy-green-clean",
    "name": "Green Clean Cleansing Balm",
    "brand": "Farmacy",
    "barcode": "0818832023841",
    "category": "cleanser",
    "ingredientsText": "Cetyl Ethylhexanoate, Helianthus Annuus (Sunflower) Seed Oil, Polyglyceryl-6 Dicaprate, Helianthus Annuus (Sunflower) Seed Wax, Polyglyceryl-10 Dioleate, Stearyl Behenate, C10-18 Triglycerides, Polyhydroxystearic Acid, Moringa Oleifera Seed Oil, Ocimum Sanctum Leaf Extract, Eruca Sativa Leaf Extract, Carica Papaya (Papaya) Fruit Extract, Zingiber Officinale (Ginger) Root Oil, Linum Usitatissimum (Linseed) Seed Oil, Brassica Campestris (Rapeseed) Seed Oil, Sorbitan Sesquioleate, Citrus Aurantium Dulcis (Orange) Peel Oil, Cananga Odorata Flower Oil, Citrus Aurantium Bergamia (Bergamot) Fruit Oil, Citrus Aurantifolia (Lime) Oil, Stearoyl Glutamic Acid, Caprylic/Capric Triglyceride, Glyceryl Laurate, Tocopherol, Lecithin, Chromium Oxide Greens (CI 77288), Citral, Limonene, Linalool"
  },
  {
    "id": "thayers-rose-toner",
    "name": "Alcohol-Free Rose Petal Witch Hazel Facial Toner",
    "brand": "Thayers",
    "barcode": "6935743174876",
    "category": "toner",
    "ingredientsText": "Aloe Barbadensis Leaf Juice, Hamamelis Virginiana (Witch Hazel) Extract, Rosa Centifolia (Rose) Flower Water, Glycerin, Fragrance (Parfum), Citric Acid, Potassium Sorbate, Phenoxyethanol"
  },
  {
    "id": "thayers-unscented-toner",
    "name": "Witch Hazel Facial Toner Unscented",
    "brand": "Thayers",
    "barcode": "0041507070080",
    "category": "toner",
    "ingredientsText": "Aqua, Glycerin, Hamamelis Virginiana Extract, Aloe Barbadensis Leaf Extract, Phenoxyethanol, Caprylyl Glycol, Ethylhexylglycerin, Citric Acid, Potassium Hydroxide"
  },
  {
    "id": "paulas-choice-pore-toner",
    "name": "Skin Balancing Pore-Reducing Toner",
    "brand": "Paula's Choice",
    "barcode": "0655439013505",
    "category": "toner",
    "ingredientsText": "Aqua, Hamamelis Virginiana (Witch Hazel) Water, Alcohol Denat, Polysorbate 20, Butylene Glycol, Glycerin, Salicylic Acid, Camellia Oleifera Leaf Extract, Epilobium Angustifolium Flower/Leaf/Stem Extract, Chamomilla Recutita (Matricaria) Flower Extract, Ginkgo Biloba Leaf Extract, Avena Sativa (Oat) Kernel Extract, Mentha Piperita (Peppermint) Leaf Extract, Melissa Officinalis Leaf Extract, Achillea Millefolium Extract, Arctium Lappa Root Extract, Artemisia Absinthium Extract, Bellis Perennis (Daisy) Flower Extract, Calendula Officinalis Flower Extract, Echinacea Purpurea Extract, Glycyrrhiza Glabra (Licorice) Root Extract, Hedera Helix (Ivy) Extract, Lavandula Angustifolia (Lavender) Flower/Leaf/Stem Extract, Tilia Cordata Flower Extract, Viola Tricolor Extract, PEG-40 Hydrogenated Castor Oil, Sodium Hydroxide, Disodium EDTA, Citric Acid, Sodium Benzoate, Potassium Sorbate, Phenoxyethanol, Ethylhexylglycerin"
  },
  {
    "id": "lrp-effaclar-toner",
    "name": "Effaclar Clarifying Solution Acne Toner",
    "brand": "La Roche-Posay",
    "barcode": "0883140040248",
    "category": "toner",
    "ingredientsText": "Aqua, Hamamelis Virginiana (Witch Hazel) Leaf Water, Alcohol Denat, Salicylic Acid, Glycerin, Capryloyl Glycine, Zinc PCA, Disodium EDTA, Phenoxyethanol"
  },
  {
    "id": "pixi-clarity-tonic",
    "name": "Clarity Tonic",
    "brand": "Pixi",
    "barcode": "0885190821549",
    "category": "toner",
    "ingredientsText": "Aqua/Water/Eau, Aloe Barbadensis Leaf Juice, Propanediol, Glycerin, Sodium PCA, Betaine, Lactobacillus Ferment Lysate Filtrate, Glycolic Acid, Sodium Hyaluronate, Salicylic Acid, Glycyrrhiza Glabra (Licorice) Root Extract, Salix Alba (Willow) Bark Extract, Magnesium Ascorbyl Phosphate, Centella Asiatica Extract, Saccharum Officinarum (Sugarcane) Extract/Extrait de Canne À Sucre, Leuconostoc/Radish Root Ferment Filtrate, Populus Tremuloides Bark Extract, Lactic Acid, Sodium Citrate, Sodium Hydroxide, Ethylhexylglycerin, Citric Acid, Potassium Sorbate, Sodium Benzoate, Phenoxyethanol"
  },
  {
    "id": "boj-ginseng-water",
    "name": "Ginseng Essence Water",
    "brand": "Beauty of Joseon",
    "barcode": "8809738310960",
    "category": "toner",
    "ingredientsText": "Panax Ginseng Root Water, Butylene Glycol, Glycerin, Propanediol, Niacinamide, 1,2-Hexanediol, Water, Hydroxyacetophenone, Glyceryl Glucoside, Panthenol, Xanthan Gum, Allantoin, Dipotassium Glycyrrhizate, Adenosine, Dextrin, Theobroma Cacao (Cocoa) Extract, Disodium EDTA, Glucose, Panax Ginseng Callus Culture Extract, Panax Ginseng Root Extract, Panax Ginseng Berry Extract, Ethylhexylglycerin, Lactobacillus/Panax Ginseng Root Ferment Filtrate, Sodium Hyaluronate"
  },
  {
    "id": "innisfree-green-tea-toner",
    "name": "Green Tea Balancing Skin Toner",
    "brand": "Innisfree",
    "barcode": "8809843673431",
    "category": "toner",
    "ingredientsText": "Water, Propanediol, Butylene Glycol, Glycerin, Camellia Sinensis Leaf Water, 1,2-Hexanediol, Betaine, PEG-60 Hydrogenated Castor Oil, Ethylhexylglycerin, Disodium EDTA, Sodium Hyaluronate, Citric Acid, Sodium Citrate, Fragrance"
  },
  {
    "id": "mario-green-tea-spray",
    "name": "Facial Spray with Aloe, Cucumber and Green Tea",
    "brand": "Mario Badescu",
    "barcode": "0785364133365",
    "category": "toner",
    "ingredientsText": "Aqua (Water, Eau), Propylene Glycol, Mentha Piperita (Peppermint) Leaf Water, Cucumis Sativus (Cucumber) Fruit Water, Aloe Barbadensis Leaf Juice, Camellia Sinensis Leaf Extract, Cucumis Sativus (Cucumber) Fruit Extract, Fucus Vesiculosus (Bladderwrack) Extract, Propanediol, Polysorbate 20, Ethylhexylglycerin, Bisabolol, Parfum, Sodium Chloride, Citric Acid, Potassium Sorbate, Sodium Benzoate, CI 19140 (Yellow 5), CI 42090 (Blue 1)"
  },
  {
    "id": "byoma-milky-toner",
    "name": "Hydrating Milky Toner",
    "brand": "BYOMA",
    "barcode": "5060489796189",
    "category": "toner",
    "ingredientsText": "Aqua, Butylene Glycol, Glycerin, Dipropylene Glycol, 1,2-Hexanediol, Panthenol, Limnanthes Alba (Meadowfoam) Seed Oil, Polyglutamic Acid, Pullulan, Saccharide Isomerate, Xanthan Gum, Centella Asiatica Extract, Gluconolactone, Sphingolipids, Sodium Citrate, Beta-Glucan, Tocopherol, Ceramide NP, Citric Acid, Carbomer, Ethylhexylglycerin, Polyglyceryl-3 Methylglucose Distearate, Tromethamine, Symphytum Officinale Root Extract, Hydrogenated Lecithin, Sodium Phytate, Sodium Hyaluronate, Methyl Glucose Sesquistearate, Cetearyl Glucoside"
  },
  {
    "id": "purito-centella-toner",
    "name": "Wonder Releaf Centella Toner Unscented",
    "brand": "Purito Seoul",
    "barcode": "8809563100347",
    "category": "toner",
    "ingredientsText": "Aqua/Water, Butylene Glycol, Pentylene Glycol, Dipropylene Glycol, 1,2-Hexanediol, Centella Asiatica Extract (6,000 ppm), Sodium Hyaluronate, Panthenol, Madecassoside (0.003 ppm), Asiaticoside (0.002 ppm), Madecassic Acid (0.0002 ppm), Asiatic Acid (0.0002 ppm), Trehalose, Carbomer, Allantoin, Arginine, Ethylhexylglycerin, Disodium EDTA, Portulaca Oleracea Extract"
  },
  {
    "id": "ordinary-azelaic-acid",
    "name": "Azelaic Acid Suspension 10%",
    "brand": "The Ordinary",
    "barcode": "0769915190588",
    "category": "treatment",
    "ingredientsText": "Aqua (Water), Isodecyl Neopentanoate, Dimethicone, Azelaic Acid, Dimethicone/Bis-Isobutyl PPG-20 Crosspolymer, Dimethyl Isosorbide, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Polysilicone-11, Isohexadecane, Tocopherol, Trisodium Ethylenediamine Disuccinate, Isoceteth-20, Polysorbate 60, Triethanolamine, Ethoxydiglycol, Phenoxyethanol, Chlorphenesin"
  },
  {
    "id": "ordinary-lactic-acid",
    "name": "Lactic Acid 10% + HA",
    "brand": "The Ordinary",
    "barcode": "0769915190373",
    "category": "treatment",
    "ingredientsText": "Aqua (Water), Lactic Acid, Glycerin, Pentylene Glycol, Propanediol, Sodium Hydroxide, Sodium Hyaluronate Crosspolymer, Tasmannia Lanceolata Fruit/Leaf Extract, Acacia Senegal Gum, Xanthan Gum, Isoceteth-20, Trisodium Ethylenediamine Disuccinate, Ethylhexylglycerin, 1,2-Hexanediol, Caprylyl Glycol"
  },
  {
    "id": "ordinary-retinoid-2",
    "name": "Granactive Retinoid 2% Emulsion",
    "brand": "The Ordinary",
    "barcode": "0769915190045",
    "category": "treatment",
    "ingredientsText": "Aqua (Water), Glycerin, Ethyl Linoleate, Propanediol, Caprylic/Capric Triglyceride, Dimethyl Isosorbide, Cetearyl Isononanoate, Bisabolol, Hydroxypinacolone Retinoate, Retinol, Tasmannia Lanceolata Fruit/Leaf Extract, Inulin Lauryl Carbamate, Glyceryl Stearate, Ceteareth-12, Ceteareth-20, Cetearyl Alcohol, Carrageenan, Xanthan Gum, Acacia Senegal Gum, Cetyl Palmitate, Sucrose Laurate, Polysorbate 20, Isoceteth-20, Behentrimonium Chloride, Trisodium Ethylenediamine Disuccinate, Disodium EDTA, Dehydroacetic Acid, Benzoic Acid, Ethylhexylglycerin, Phenoxyethanol, Chlorphenesin"
  },
  {
    "id": "ordinary-glycolic-toner",
    "name": "Glycolic Acid 7% Exfoliating Toner",
    "brand": "The Ordinary",
    "barcode": "0769915190977",
    "category": "toner",
    "ingredientsText": "Aqua (Water), Glycolic Acid, Rosa Damascena Flower Water, Centaurea Cyanus Flower Water, Aloe Barbadensis Leaf Water, Propanediol, Glycerin, Triethanolamine, Aminomethyl Propanol, Panax Ginseng Root Extract, Tasmannia Lanceolata Fruit/Leaf Extract, Aspartic Acid, Alanine, Glycine, Serine, Valine, Isoleucine, Proline, Threonine, Histidine, Phenylalanine, Glutamic Acid, Arginine, PCA, Sodium PCA, Sodium Lactate, Fructose, Glucose, Sucrose, Urea, Hexyl Nicotinate, Dextrin, Citric Acid, Polysorbate 20, Gellan Gum, Trisodium Ethylenediamine Disuccinate, Sodium Chloride, Hexylene Glycol, Potassium Sorbate, Sodium Benzoate, 1,2-Hexanediol, Caprylyl Glycol"
  },
  {
    "id": "cosrx-niacinamide-15",
    "name": "The Niacinamide 15 Serum",
    "brand": "COSRX",
    "barcode": "8809598454637",
    "category": "treatment",
    "ingredientsText": "Aqua/Water, Pentylene Glycol, Niacinamide (15%), Butylene Glycol, Acetyl Glucosamine, 1,2-Hexanediol, Zinc PCA, Trehalose, Xanthan Gum, Pullulan, Allantoin, Ethylhexylglycerin, Sodium Phytate, Citric Acid, Tocopherol"
  },
  {
    "id": "cosrx-hyaluronic-3",
    "name": "The Hyaluronic Acid 3 Serum",
    "brand": "COSRX",
    "barcode": "8809598454668",
    "category": "treatment",
    "ingredientsText": "Water, Butylene Glycol, Propanediol, Glycerin, Sodium Hyaluronate (3%), Pentylene Glycol, 1,2-Hexanediol, Diethoxyethyl Succinate, Sodium Polyacryloyldimethyl Taurate, Betaine, Xanthan Gum, Dimethicone, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Sodium PCA, Sodium Lactate, PCA, Glyceryl Acrylate/Acrylic Acid Copolymer, Hydrogenated Lecithin, Ethylhexylglycerin, Serine, Alanine, Glycine, Sodium Phytate, Sorbitan Isostearate, PVM/MA Copolymer, Glutamic Acid, Citric Acid, Lysine HCl, Threonine, Arginine, Sodium Methyl Stearoyl Taurate, Proline, Ceramide NP, Cholesterol, Caprylic/Capric Triglyceride, Phytosphingosine, Stearic Acid, Oleic Acid, Alcohol, Tocopherol, Lactic Acid, Caprylyl Glycol, Caprylhydroxamic Acid"
  },
  {
    "id": "boj-glow-serum",
    "name": "Glow Serum Propolis + Niacinamide",
    "brand": "Beauty of Joseon",
    "barcode": "8809968132080",
    "category": "treatment",
    "ingredientsText": "Water, Dipropylene Glycol, Glycerin, Butylene Glycol, Propolis Extract, Niacinamide, 1,2-Hexanediol, Betaine Salicylate, Sodium Polyacryloyldimethyl Taurate, Tromethamine, Polyglyceryl-10 Laurate, Xanthan Gum, Carbomer, Ethylhexylglycerin, Melia Azadirachta Flower Extract, Ocimum Sanctum Leaf Extract, Melia Azadirachta Leaf Extract, Sodium Hyaluronate, Curcuma Longa (Turmeric) Root Extract, Dextrin, Theobroma Cacao (Cocoa) Extract, Corallina Officinalis Extract, Melaleuca Alternifolia (Tea Tree) Extract, Centella Asiatica Extract, Methylpropanediol, Lotus Corniculatus Seed Extract, Pentylene Glycol, Octanediol, Calophyllum Inophyllum Seed Oil, Tocopherol"
  },
  {
    "id": "good-molecules-discoloration",
    "name": "Discoloration Correcting Serum",
    "brand": "Good Molecules",
    "barcode": "0810019611155",
    "category": "treatment",
    "ingredientsText": "Aqua/Water/Eau, Propanediol, Glycerin, Niacinamide, Cetyl Tranexamate Mesylate, Cetearyl Alcohol, Ceratonia Siliqua (Carob) Gum, Tamarindus Indica Seed Gum, Caprylyl Glycol, Ethylhexylglycerin, Tocopherol"
  },
  {
    "id": "inkey-retinol-serum",
    "name": "Retinol Serum",
    "brand": "The INKEY List",
    "barcode": "5060879820685",
    "category": "treatment",
    "ingredientsText": "Water (Aqua/Eau), Glycerin, Butylene Glycol, Propanediol, Dicaprylyl Carbonate, Dimethicone, Retinyl Acetate, Phenoxyethanol, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Caprylyl Glycol, Phospholipids, Squalane, Dimethyl Isosorbide, Glycine Soja (Soybean) Oil, Carbomer, Polysorbate 60, Tocopheryl Acetate, Glycolipids, Hydroxypinacolone Retinoate, Sodium Hydroxide, Sorbitan Isostearate, Glycine Soja (Soybean) Sterols, Tetrasodium Glutamate Diacetate, Tetrahexyldecyl Ascorbate, Leuconostoc/Radish Root Ferment Filtrate, Hyaluronic Acid, Sodium Lactate, Tocopherol, Polysorbate 20, Palmitoyl Tetrapeptide-7, Palmitoyl Tripeptide-1"
  },
  {
    "id": "vichy-mineral-89",
    "name": "Minéral 89",
    "brand": "Vichy",
    "barcode": "3337875543248",
    "category": "treatment",
    "ingredientsText": "Aqua/Water, PEG/PPG/Polybutylene Glycol-8/5/3 Glycerin, Glycerin, Butylene Glycol, Methyl Gluceth-20, Carbomer, Sodium Hyaluronate, Phenoxyethanol, Caprylyl Glycol, Citric Acid, Biosaccharide Gum-1"
  },
  {
    "id": "lrp-hyalu-b5",
    "name": "Hyalu B5 Serum",
    "brand": "La Roche-Posay",
    "barcode": "3337875583657",
    "category": "treatment",
    "ingredientsText": "Aqua/Water, Glycerin, Alcohol Denat, Propylene Glycol, Panthenol, Pentylene Glycol, Dimethicone, PEG-6 Caprylic/Capric Glycerides, PPG-6-Decyltetradeceth-30, Glyceryl Isostearate, Madecassoside, Sodium Hyaluronate, Ammonium Polyacryloyldimethyl Taurate, Disodium EDTA, Hydrolyzed Hyaluronic Acid, Caprylyl Glycol, Citric Acid, Xanthan Gum, Butylene Glycol, Tocopherol, Phenoxyethanol, Parfum/Fragrance"
  },
  {
    "id": "lrp-cicaplast-b5",
    "name": "Cicaplast Baume B5+",
    "brand": "La Roche-Posay",
    "barcode": "3337875816847",
    "category": "treatment",
    "ingredientsText": "Eau, Hydrogenated Polyisobutene, Dimethicone, Glycerin, Butyrospermum Parkii Butter, Panthenol, Corn Starch, Propanediol, Butylene Glycol, Cetyl PEG/PPG-10/1 Dimethicone, Trihydroxystearin, Centella Asiatica Leaf Extract, Polymnia Sonchifolia Root Juice, Zinc Gluconate, Madecassoside, Manganese Gluconate, Alpha-Glucan Oligosaccharide, Silica, Aluminum Hydroxide, Magnesium Sulfate, Mannose, Capryloyl Glycine, Caprylyl Glycol, Vitreoscilla Ferment, Citric Acid, Trisodium Ethylenediamine Disuccinate, Lactobacillus, Acetylated Glycol Stearate, Maltodextrin, Polyglyceryl-4 Isostearate, Tocopherol, Pentaerythrityl Tetra-Di-T-Butyl Hydroxyhydrocinnamate, CI 77891"
  },
  {
    "id": "cerave-retinol-serum",
    "name": "Skin Renewing Retinol Serum",
    "brand": "CeraVe",
    "barcode": "3606000537316",
    "category": "treatment",
    "ingredientsText": "Aqua/Water/Eau, Glycerin, Caprylic/Capric Triglyceride, Potassium Cetyl Phosphate, Hydrogenated Palm Glycerides, Polysorbate 20, Dimethicone, PEG-40 Stearate, Potassium Phosphate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Niacinamide, Triethanolamine, Cetearyl Alcohol, Behentrimonium Methosulfate, Triethyl Citrate, Cichorium Intybus Root Extract/Chicory Root Extract, Lecithin, Retinol, Sodium Lauroyl Lactylate, Sodium Hyaluronate, Cholesterol, Phenoxyethanol, Alcohol, Tocopherol, Hydroxyethylcellulose, Caprylyl Methicone, Hydroxyacetophenone, Citric Acid, Caprylyl Glycol, Trisodium Ethylenediamine Disuccinate, Pentylene Glycol, Xanthan Gum, Phytosphingosine, Butyrospermum Parkii Butter/Shea Butter, Ethylhexylglycerin, Benzoic Acid"
  },
  {
    "id": "paulas-choice-mandelic",
    "name": "6% Mandelic Acid + 2% Lactic Acid Exfoliant",
    "brand": "Paula's Choice",
    "barcode": "2000000152356",
    "category": "treatment",
    "ingredientsText": "Water, 2,3-Butanediol, Mandelic Acid, Lactic Acid, Sodium Hydroxide, Myrica Cerifera (Bayberry) Fruit Extract, Akebia Quinata (Chocolate Vine) Stem Extract, Prunus Lannesiana (Cherry Blossom) Flower Extract, Lactobacillus Ferment Lysate, Saccharomyces Lysate, Achillea Millefolium Extract, Saccharide Isomerate, Arginine, Hydroxyacetophenone, Butylene Glycol, Sodium Phytate, Pentylene Glycol, Xanthan Gum, Citric Acid, Sodium Citrate, 2-Hexanediol, Caprylyl Glycol, Sodium Benzoate"
  },
  {
    "id": "drunk-elephant-c-firma",
    "name": "C-Firma Vitamin C Day Serum",
    "brand": "Drunk Elephant",
    "barcode": "0856556004111",
    "category": "treatment",
    "ingredientsText": "Water/Aqua/Eau, Dimethyl Isosorbide, Ascorbic Acid, Laureth-23, Glycerin, Lactobacillus/Pumpkin Ferment Extract, Sclerocarya Birrea Seed Oil, Dipotassium Glycyrrhizate, Glycyrrhiza Glabra (Licorice) Root Extract, Vitis Vinifera (Grape) Juice Extract, Phyllanthus Emblica Fruit Extract, Camellia Sinensis Leaf Extract, Tocopherol, Lactobacillus/Punica Granatum Fruit Ferment Extract, Sodium Hyaluronate Crosspolymer, Hydrolyzed Quinoa, Phytosterols, Glutamylamidoethyl Imidazole, Hydrolyzed Wheat Protein, Ferulic Acid, Acetyl Glucosamine, Sodium Hyaluronate, Tetrahydrobisdemethoxydiferuloylmethane, Tetrahydrodemethoxydiferuloylmethane, Tetrahydrodiferuloylmethane, Glycine, Leuconostoc/Radish Root Ferment Filtrate, Sucrose, Maltodextrin, Chondrus Crispus Extract, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Isohexadecane, Phenoxyethanol, Caprylhydroxamic Acid, Caprylyl Glycol, Sorbitan Isostearate, Propanediol, Pentylene Glycol, Xanthan Gum, Butylene Glycol, Sodium Hydroxide, Chlorphenesin, Polysorbate 60, Sodium Dehydroacetate, Potassium Sorbate, Sorbic Acid, Ethylhexylglycerin"
  },
  {
    "id": "skinceuticals-pigment-corrector",
    "name": "Advanced Pigment Corrector",
    "brand": "SkinCeuticals",
    "barcode": "0883140023234",
    "category": "treatment",
    "ingredientsText": "Aqua/Water/Eau, Cyclohexasiloxane, Dimethicone, Glycerin, Alcohol Denat, Butylene Glycol, Polysilicone-11, Pentaerythrityl Tetraethylhexanoate, PTFE, Methylsilanol/Silicate Crosspolymer, Hydroxyphenoxy Propionic Acid, Ammonium Polyacryldimethyltauramide/Ammonium Polyacryloyldimethyl Taurate, Ellagic Acid, Inulin Lauryl Carbamate, Phenoxyethanol, Pentylene Glycol, Ammonium Acryloyldimethyltaurate/Steareth-8 Methacrylate Copolymer, Dimethiconol, CI 77891/Titanium Dioxide, Salicylic Acid, Chlorphenesin, Faex Extract/Yeast Extract/Extrait de Levure, Sodium Hydroxide, Xanthan Gum, Mica, Disodium EDTA, PPG-5-Ceteth-20, Citric Acid"
  },
  {
    "id": "torriden-dive-in-serum",
    "name": "Dive In Serum",
    "brand": "Torriden",
    "barcode": "8809504741653",
    "category": "treatment",
    "ingredientsText": "Water, Butylene Glycol, Glycerin, Dipropylene Glycol, 1,2-Hexanediol, Polyglyceryl-10 Laurate, Propanediol, Panthenol, Carbomer, Allantoin, Betaine, Tromethamine, Sodium Hyaluronate, Ethylhexylglycerin, Hydrolyzed Hyaluronic Acid, Xanthan Gum, Glyceryl Acrylate/Acrylic Acid Copolymer, Malachite Extract, Pentylene Glycol, PVM/MA Copolymer, Sodium Acetylated Hyaluronate, Sodium Hyaluronate Crosspolymer, Hydrolyzed Sodium Hyaluronate, Cholesterol, Madecassic Acid, Madecassoside, Trehalose, Ceramide NP, Beta-Glucan, Hamamelis Virginiana Leaf Extract, Paeonia Suffruticosa Root Extract, Portulaca Oleracea Extract, Scutellaria Baicalensis Root Extract"
  },
  {
    "id": "boj-revive-serum",
    "name": "Revive Serum Ginseng + Snail Mucin",
    "brand": "Beauty of Joseon",
    "barcode": "8809738316139",
    "category": "treatment",
    "ingredientsText": "Panax Ginseng Root Water (63.36%), Water, Butylene Glycol, Snail Secretion Filtrate (3.01%), Dipropylene Glycol, 1,2-Hexanediol, Glycerin, Niacinamide, Propanediol, Trehalose, Carbomer, Tromethamine, Xanthan Gum, Centella Asiatica Extract, Ganoderma Lucidum (Mushroom) Extract, Panax Ginseng Root Extract (880 ppm), Malt Extract, Sodium Polyacrylate, Adenosine, Glyceryl Acrylate/Acrylic Acid Copolymer, Disodium EDTA, Phellinus Linteus Extract, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Forsythia Suspensa Fruit Extract, Lonicera Japonica (Honeysuckle) Flower Extract, Scutellaria Baicalensis Root Extract, Sodium Acetylated Hyaluronate"
  },
  {
    "id": "olay-retinol-24",
    "name": "Retinol 24 Night Serum",
    "brand": "Olay",
    "barcode": "4902430917896",
    "category": "treatment",
    "ingredientsText": "Water, Dimethicone, Glycerin, Dimethicone Crosspolymer, Polyacrylamide, Retinyl Propionate, Titanium Dioxide, C13-14 Isoparaffin, Laureth-4, Polysorbate 20, Hydroxyacetophenone, Dimethiconol, Laureth-7, Phenoxyethanol, Disodium EDTA, Niacinamide, Benzyl Alcohol, Caprylic/Capric Triglyceride, Retinol, Palmitoyl Pentapeptide-4, CI 77019"
  },
  {
    "id": "cerave-moisturising-cream",
    "name": "Moisturising Cream",
    "brand": "CeraVe",
    "barcode": "3337875597388",
    "category": "moisturizer",
    "ingredientsText": "Aqua, Glycerin, Cetearyl Alcohol, Caprylic/Capric Triglyceride, Cetyl Alcohol, Ceteareth-20, Petrolatum, Dimethicone, Phenoxyethanol, Behentrimonium Methosulfate, Potassium Phosphate, Ethylhexylglycerin, Sodium Lauroyl Lactylate, Disodium EDTA, Dipotassium Phosphate, Ceramide NP, Ceramide AP, Phytosphingosine, Cholesterol, Xanthan Gum, Carbomer, Sodium Hyaluronate, Tocopherol, Ceramide EOP"
  },
  {
    "id": "cerave-pm-lotion",
    "name": "PM Facial Moisturising Lotion",
    "brand": "CeraVe",
    "barcode": "3606000537453",
    "category": "moisturizer",
    "ingredientsText": "Water, Glycerin, Caprylic/Capric Triglyceride, Niacinamide, Behentrimonium Methosulfate, Cetearyl Alcohol, Ceteareth-20, Ceramide NP, Ceramide AP, Ceramide EOP, Phytosphingosine, Hyaluronic Acid, Cholesterol, Dimethicone, Polyglyceryl-3 Diisostearate, Potassium Phosphate, Dipotassium Phosphate, Sodium Lauroyl Lactylate, Disodium EDTA, Methylparaben, Propylparaben, Carbomer, Xanthan Gum"
  },
  {
    "id": "cetaphil-moisturising-lotion",
    "name": "Moisturizing Lotion",
    "brand": "Cetaphil",
    "barcode": "0772618078008",
    "category": "moisturizer",
    "ingredientsText": "Aqua, Glycerin, Isopropyl Palmitate, Cetearyl Alcohol, Ceteareth-20, Panthenol, Niacinamide, Tocopheryl Acetate, Dimethicone, Persea Gratissima (Avocado) Oil, Helianthus Annuus (Sunflower) Seed Oil, Glyceryl Stearate, Sodium Benzoate, Benzyl Alcohol, Citric Acid, Pantolactone Fil.1745"
  },
  {
    "id": "lrp-toleriane-ultra",
    "name": "Toleriane Ultra",
    "brand": "La Roche-Posay",
    "barcode": "3337872412486",
    "category": "moisturizer",
    "ingredientsText": "Aqua/Water, Isocetyl Stearate, Squalane, Butyrospermum Parkii Butter/Shea Butter, Dimethicone, Glycerin, Aluminum Starch Octenylsuccinate, Pentylene Glycol, PEG-100 Stearate, Glyceryl Stearate, Cetyl Alcohol, Dimethiconol, Sodium Hydroxide, Acetyl Dipeptide-1 Cetyl Ester, Acrylates/C10-30 Alkyl Acrylate Crosspolymer"
  },
  {
    "id": "lrp-lipikar-apm",
    "name": "Lipikar Baume AP+M",
    "brand": "La Roche-Posay",
    "barcode": "3337875696548",
    "category": "moisturizer",
    "ingredientsText": "Aqua, Butyrospermum Parkii Butter, Glycerin, Dimethicone, Niacinamide, Cetearyl Alcohol, Brassica Campestris Seed Oil, Glyceryl Stearate, Ammonium Polyacryloyldimethyl Taurate, PEG-100 Stearate, Propanediol, Ophiopogon Japonicus Root Extract, PEG-20 Methyl Glucose Sesquistearate, Sorbitan Tristearate, Dimethiconol, Sodium Chloride, Mannose, Coco-Betaine, Disodium EDTA, Capryloyl Glycine, Caprylyl Glycol, Vitreoscilla Ferment, Citric Acid, Maltodextrin, Xanthan Gum, Tocopherol, Pentaerythrityl Tetra-Di-T-Butyl Hydroxyhydrocinnamate"
  },
  {
    "id": "neutrogena-hydro-boost-gel",
    "name": "Hydro Boost Water Gel",
    "brand": "Neutrogena",
    "barcode": "3574661554280",
    "category": "moisturizer",
    "ingredientsText": "Aqua, Dimethicone, Glycerin, Dimethicone Crosspolymer, Trehalose, Sodium Hyaluronate, Ethylhexylglycerin, Cetearyl Olivate, Dimethiconol, Polyacrylamide, C13-14 Isoparaffin, Sorbitan Olivate, Laureth-7, Carbomer, Sodium Hydroxide, Chlorphenesin, Phenoxyethanol, Parfum, CI 42090"
  },
  {
    "id": "clinique-moisture-surge",
    "name": "Moisture Surge 100H Auto-Replenishing Hydrator",
    "brand": "Clinique",
    "barcode": "0192333066942",
    "category": "moisturizer",
    "ingredientsText": "Water/Aqua/Eau, Dimethicone, Butylene Glycol, Glycerin, Trisiloxane, Trehalose, Sucrose, Ammonium Acryloyldimethyltaurate/VP Copolymer, Hydroxyethyl Urea, Camellia Sinensis (Green TEA) Leaf Extract, Silybum Marianum (Lady's Thistle) Extract, Betula Alba (Birch) Bark Extract, Saccharomyces Lysate Extract, Aloe Barbadensis Leaf Water, Aloe Barbadensis Leaf Extract, Thermus Thermophillus Ferment, Caffeine, Sorbitol, Palmitoyl Hexapeptide-12, Sodium Hyaluronate, Caprylyl Glycol, Oleth-10, Sodium Polyaspartate, Aloe Barbadensis Leaf Polysaccharides, Lactobacillus Ferment Lysate, Saccharide Isomerate, Hydrogenated Lecithin, Tocopheryl Acetate, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Glyceryl Polymethacrylate, Tromethamine, PEG-8, Hexylene Glycol, Magnesium Ascorbyl Phosphate, Citric Acid, BHT, Disodium EDTA, Sodium Citrate, Potassium Sorbate, Sodium Benzoate, Phenoxyethanol, Red 4 (CI 14700), Yellow 5 (CI 19140)"
  },
  {
    "id": "clinique-dramatically-different",
    "name": "Dramatically Different Moisturizing Lotion+",
    "brand": "Clinique",
    "barcode": "0020714598907",
    "category": "moisturizer",
    "ingredientsText": "Water/Aqua/Eau, Mineral Oil/Paraffinum Liquidum/Huile Minérale, Glycerin, Petrolatum, Stearic Acid, Glyceryl Stearate, Sesamum Indicum (Sesame) Oil, Urea, Lanolin Alcohol, Triethanolamine, Hordeum Vulgare (Barley) Extract/Extrait D'orge, Cucumis Sativus (Cucumber) Fruit Extract, Helianthus Annuus (Sunflower) Seedcake, Propylene Glycol Dicaprate, Sodium Hyaluronate, Butylene Glycol, Pentylene Glycol, Trisodium EDTA, Phenoxyethanol, Yellow 6 (CI 15985), Yellow 5 (CI 19140), Red 33 (CI 17200)"
  },
  {
    "id": "kiehls-ultra-facial-cream",
    "name": "Ultra Facial Cream",
    "brand": "Kiehl's",
    "barcode": "3605971545672",
    "category": "moisturizer",
    "ingredientsText": "Aqua/Water, Glycerin, Cyclohexasiloxane, Squalane, Bis-PEG-18 Methyl Ether Dimethyl Silane, Sucrose Stearate, Stearyl Alcohol, PEG-8 Stearate, Urea, Myristyl Myristate, Pentaerythrityl Tetraethylhexanoate, Prunus Armeniaca Kernel Oil/Apricot Kernel Oil, Phenoxyethanol, Persea Gratissima Oil/Avocado Oil, Olea Europaea Oil/Olive Fruit Oil, Oryza Sativa Bran Oil/Rice Bran Oil, Cetyl Alcohol, Glyceryl Stearate, Imperata Cylindrica Root Extract, Stearic Acid, Methylparaben, Chlorphenesin, Palmitic Acid, Disodium EDTA, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Propylparaben, Carbomer, Triethanolamine, Prunus Amygdalus Dulcis Oil/Sweet Almond Oil, Xanthan Gum, Sodium Hydroxide, Tocopherol, Pseudoalteromonas Ferment Extract, Hydroxypalmitoyl Sphinganine, Caprylyl Glycol"
  },
  {
    "id": "laneige-water-bank-cream",
    "name": "Water Bank Blue Hyaluronic Cream",
    "brand": "Laneige",
    "barcode": "8809925136649",
    "category": "moisturizer",
    "ingredientsText": "Water/Aqua/Eau, Butylene Glycol, Cetearyl Alcohol, Glycerin, Hydrogenated Poly(C6-14 Olefin), Diethylhexyl Succinate, 1,2-Hexanediol, Glyceryl Stearate Se, Phytosteryl/Behenyl/Octyldodecyl Lauroyl Glutamate, Triolein, Glyceryl Stearate, Squalane, Methyl Trimethicone, Isononyl Isononanoate, Myristyl Myristate, C10-18 Triglycerides, Lactobacillus Ferment Lysate, Cetearyl Glucoside, Carbomer, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Sodium Stearoyl Glutamate, Tromethamine, Niacinamide, Sodium Metaphosphate, Glyceryl Caprylate, Propanediol, Ethylhexylglycerin, Ceramide NP, Fragrance/Parfum, Caprylyl Glycol, Hydrolyzed Hyaluronic Acid, Sorbitan Isostearate, Sodium Hyaluronate, Dextrin, Asiaticoside, Carthamus Tinctorius (Safflower) Flower Extract, Madecassic Acid, Asiatic Acid, Theobroma Cacao (Cocoa) Extract, Tocopherol, Sodium Hyaluronate Crosspolymer, Hyaluronic Acid, Vegetable Oil/Olus Oil/Huile Végétale, Adenium Obesum Leaf Cell Extract, Sodium Acetylated Hyaluronate, Acetyl Tetrapeptide-2, Undaria Pinnatifida Extract"
  },
  {
    "id": "bubble-slam-dunk",
    "name": "Slam Dunk Hydrating Moisturizer",
    "brand": "Bubble",
    "barcode": "0810172841505",
    "category": "moisturizer",
    "ingredientsText": "Aqua/Water/Eau, Isononyl Isononanoate, Glycerin, Heptyl Undecylenate, Glyceryl Stearate Citrate, Caprylic/Capric Triglyceride, Polyglyceryl-3 Stearate, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Aloe Barbadensis Leaf Juice Powder, Anthemis Nobilis Flower Extract, Arginine, Butyrospermum Parkii (Shea) Butter, Cetyl Alcohol, Glucose, Hoya Lacunosa Flower Extract, Hydrogenated Lecithin, Hydrolyzed Pea Protein, Oenothera Biennis (Evening Primrose) Oil, Persea Gratissima (Avocado) Oil, Sodium Chloride, Sodium Phytate, Sodium Succinate, Tocopherol, Tocopheryl Acetate, Phenoxyethanol"
  },
  {
    "id": "aveeno-calm-restore-night",
    "name": "Calm + Restore Night Cream",
    "brand": "Aveeno",
    "barcode": "3574661674711",
    "category": "moisturizer",
    "ingredientsText": "Aqua, Isopropyl Palmitate, Glycerin, Cetyl Alcohol, Glyceryl Stearate Se, Avena Sativa Kernel (Oat) Flour, Butyrospermum Parkii Butter, Chrysanthemum Parthenium Flower/Leaf/Stem Juice, Caprylyl Glycol, Copper Gluconate, Tropolone, 1,2-Hexanediol, Magnesium Aspartate, Zinc Gluconate, Pentylene Glycol, Hydrogenated Palm Glycerides, Sodium Polyacrylate, Potassium Cetyl Phosphate, Carbomer, Sodium Hydroxide, Citric Acid, Sodium Metabisulfite, Phenoxyethanol, Potassium Sorbate, Sodium Benzoate"
  },
  {
    "id": "olay-regenerist",
    "name": "Regenerist Micro-Sculpting Cream",
    "brand": "Olay",
    "barcode": "4902430734936",
    "category": "moisturizer",
    "ingredientsText": "Water, Glycerin, Isohexadecane, Distarch Phosphate, Niacinamide, Isopropyl Isostearate, Dimethicone, Panthenol, Stearyl Alcohol, Cetyl Alcohol, Titanium Dioxide, Sodium Acrylates Copolymer, Behenyl Alcohol, Caprylic/Capric Triglyceride, Phenoxyethanol, Mica, Ethylhexylglycerin, Dimethiconol, Hydroxyacetophenone, Fragrance, PEG-100 Stearate, Cetearyl Alcohol, Cetearyl Glucoside, Palmitic Acid, Stearic Acid, Disodium EDTA, Sodium Hyaluronate, Palmitoyl Pentapeptide-4"
  },
  {
    "id": "neutrogena-rapid-wrinkle",
    "name": "Rapid Wrinkle Repair Retinol Regenerating Cream",
    "brand": "Neutrogena",
    "barcode": "0070501111079",
    "category": "moisturizer",
    "ingredientsText": "Water, Pentaerythrityl Tetraethylhexanoate, Glycerin, Dimethicone, PPG-15 Stearyl Ether, Stearyl Alcohol, Cetearyl Alcohol, Butylene Glycol, Glyceryl Behenate, Ceteareth-20, Isohexadecane, Dimethicone Crosspolymer, Cyclopentasiloxane, Cellulose, Sodium Polyacrylate, Phenoxyethanol, Caprylyl Glycol, Sodium Acryloyldimethyltaurate/VP Crosspolymer, Polyacrylamide, C13-14 Isoparaffin, Chlorphenesin, Polysorbate 20, Hydrolyzed Myrtus Communis Leaf Extract, Retinol, BHT, Sodium Hyaluronate, Disodium EDTA, Sodium Hydroxide, Laureth-7, Ascorbic Acid"
  },
  {
    "id": "eucerin-urearepair",
    "name": "UreaRepair",
    "brand": "Eucerin",
    "barcode": "4005800024245",
    "category": "moisturizer",
    "ingredientsText": "Aqua, Urea, Glycerin, Isopropyl Stearate, Dicaprylyl Ether, Glyceryl Glucoside, Sodium Lactate, Butyrospermum Parkii Butter, Polyglyceryl-4 Diisostearate/Polyhydroxystearate/Sebacate, Tapioca Starch, Carnitine, Cetearyl Alcohol, Ceramide NP, Arginine HCl, Sodium PCA, Histidine HCl, Lactic Acid, Mannitol, Arginine, Serine, Sucrose, PCA, Citrulline, Glycogen, Alanine, Threonine, Glutamic Acid, Lysine HCl, Sodium Chloride, 1,2-Hexanediol, Phenoxyethanol, Potassium Sorbate"
  },
  {
    "id": "sulwhasoo-ginseng-cream",
    "name": "Concentrated Ginseng Rejuvenating Cream",
    "brand": "Sulwhasoo",
    "barcode": "8809925175303",
    "category": "moisturizer",
    "ingredientsText": "Water, Butylene Glycol, Dimethicone, Glycerin, Triethylhexanoin, Squalane, Hydrogenated Polyisobutene, 1,2-Hexanediol, Vinyl Dimethicone/Methicone Silsesquioxane Crosspolymer, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Cetearyl Olivate, Methoxy PEG-114/Polyepsilon Caprolactone, Cetearyl Alcohol, Sorbitan Olivate, Glyceryl Stearate, Palmitic Acid, Stearic Acid, Arachidyl Alcohol, Fragrance/Parfum, Behenyl Alcohol, Hydrolyzed Ginseng Saponins, Glyceryl Caprylate, Mannitol, Sorbitan Isostearate, Polysorbate 60, Arachidyl Glucoside, Phenoxyethanol, Ethylhexylglycerin, Sodium Metaphosphate, Sodium Stearoyl Glutamate, Linalool, Tocopheryl Acetate, Ascorbyl Tetraisopalmitate, Dextrin, Panax Ginseng Root Extract, Theobroma Cacao (Cocoa) Extract, Limonene, Sodium Chloride, Rehmannia Glutinosa Root Extract, Paeonia Lactiflora Root Extract, Panax Ginseng Flower Extract, Polygonatum Odoratum Rhizome Extract, Nelumbo Nucifera Flower Extract, Lilium Tigrinum Bulb Extract, Acetyl Tetrapeptide-11, Caprylyl Glycol, Tocopherol, Acetyl Heptapeptide-4, Hexapeptide-9, Acetyl Hexapeptide-8, Sodium Hydroxide, Acetyl Octapeptide-3"
  },
  {
    "id": "inkey-vitamin-bce",
    "name": "Vitamin B, C and E Moisturizer",
    "brand": "The INKEY List",
    "barcode": "5060879821989",
    "category": "moisturizer",
    "ingredientsText": "Water, Glycerin, Glyceryl Stearate Se, Cetearyl Alcohol, Caprylic/Capric Triglyceride, Cocos Nucifera (Coconut) Oil, Stearic Acid, Phenoxyethanol, Benzyl Alcohol, Carbomer, Sodium Hydroxide, Niacinamide, Panthenol, Sodium Ascorbyl Phosphate, Sodium Hyaluronate, Tocopheryl Acetate, Ethylhexylglycerin, Dehydroacetic Acid, Lecithin, Trisodium Ethylenediamine Disuccinate, Ascorbyl Palmitate, Tocopherol, Helianthus Annuus (Sunflower) Seed Oil"
  },
  {
    "id": "cerave-eye-repair",
    "name": "Eye Repair Cream",
    "brand": "CeraVe",
    "barcode": "3606000537613",
    "category": "eye",
    "ingredientsText": "Aqua/Water/Eau, Niacinamide, Cetyl Alcohol, Caprylic/Capric Triglyceride, Glycerin, Propanediol, Isononyl Isononanoate, Jojoba Esters, PEG-20 Methyl Glucose Sesquistearate, Cetearyl Alcohol, Dimethicone, Methyl Glucose Sesquistearate, Asparagopsis Armata Extract, Ceramide NP, Ceramide AP, Potassium Sorbate, Ceramide EOP, Carbomer, Sorbitol, Zinc Citrate, Behentrimonium Methosulfate, Triethanolamine, Aloe Barbadensis Leaf Extract, Sodium Lauroyl Lactylate, Sodium Hydroxide, Equisetum Arvense Extract, Cholesterol, Phenoxyethanol, Prunus Amygdalus Dulcis Oil/Sweet Almond Oil, Tocopherol, Ascophyllum Nodosum Extract, Laureth-4, Hydrogenated Vegetable Oil, Tetrasodium EDTA, Hydrolyzed Hyaluronic Acid, Maltodextrin, Phytosphingosine, Xanthan Gum, Butylene Glycol, Ethylhexylglycerin, Chrysanthellum Indicum Extract"
  },
  {
    "id": "ordinary-caffeine-eye",
    "name": "Caffeine Solution 5% + EGCG",
    "brand": "The Ordinary",
    "barcode": "0769915190670",
    "category": "eye",
    "ingredientsText": "Aqua (Water), Caffeine, Maltodextrin, Glycerin, Propanediol, Epigallocatechin Gallatyl Glucoside, Gallyl Glucoside, Hyaluronic Acid, Oxidized Glutathione, Melanin, Glycine Soja (Soybean) Seed Extract, Pentylene Glycol, Hydroxyethylcellulose, Polyacrylate Crosspolymer-6, Xanthan Gum, Lactic Acid, Dehydroacetic Acid, Trisodium Ethylenediamine Disuccinate, Propyl Gallate, Dimethyl Isosorbide, Benzylalcohol, 1,2-Hexanediol, Ethylhexylglycerin, Phenoxyethanol, Caprylyl Glycol"
  },
  {
    "id": "boj-revive-eye",
    "name": "Revive Eye Serum Ginseng + Retinal",
    "brand": "Beauty of Joseon",
    "barcode": "8809738316146",
    "category": "eye",
    "ingredientsText": "Aqua, Glycerin, Dipropylene Glycol, Caprylic/Capric Triglyceride, 1,2-Hexanediol, Butylene Glycol Dicaprylate/Dicaprate, Niacinamide, Pentaerythrityl Tetraethylhexanoate, Cetearyl Alcohol, Cetearyl Olivate, Sorbitan Olivate, Butylene Glycol, Hydrogenated Lecithin, Panax Ginseng Root Extract, Carbomer, Glyceryl Stearate, Tromethamine, Macadamia Ternifolia Seed Oil, Ethylhexylglycerin, Adenosine, Cholesterol, Dextrin, Polyglyceryl-10 Oleate, Theobroma Cacao (Cocoa) Extract, Disodium EDTA, Brassica Campestris (Rapeseed) Sterols, Phytosteryl/Behenyl/Octyldodecyl Lauroyl Glutamate, Retinal, Silica, Aluminum/Magnesium Hydroxide Stearate, Sodium Hyaluronate, Tocopherol, Potassium Cetyl Phosphate, Pentaerythrityl Tetra-Di-T-Butyl Hydroxyhydrocinnamate, Ceramide NP, Palmitoyl Tripeptide-5"
  },
  {
    "id": "origins-ginzing-eye",
    "name": "GinZing Refreshing Eye Cream",
    "brand": "Origins",
    "barcode": "0717334255012",
    "category": "eye",
    "ingredientsText": "Water/Aqua/Eau, Butylene Glycol, PEG-100 Stearate, Dimethicone, Silica, Cetyl Ricinoleate, Olea Europaea (Olive) Fruit Oil, Glycerin, Panax Ginseng (Ginseng) Root Extract, Coffea Arabica (Coffee) Seed Oil, Caffeine, Citrus Aurantium Dulcis (Orange) Peel Extract, Aminopropyl Ascorbyl Phosphate, Caprylic/Capric Triglyceride, Hypnea Musciformis (Algae) Extract, Gelidiella Acerosa Extract, Sigesbeckia Orientalis (St. Paul's Wort) Extract, Ascophyllum Nodosum Extract, Chrysanthellum Indicum Extract, Asparagopsis Armata Extract, Cucumis Sativus (Cucumber) Fruit Extract, Pyrus Malus (Apple) Fruit Extract, Scutellaria Baicalensis Root Extract, Molasses Extract/Saccharum Officinarum/Extrait de Melasse, Butyrospermum Parkii (Shea) Butter, Simmondsia Chinensis (Jojoba) Seed Oil, Sodium Hyaluronate, Niacinamide, Linoleic Acid, Phytosphingosine, Tocopheryl Acetate, Methyl Trimethicone, Trehalose, Tribehenin, Inulin, Sorbitol, Ethylhexylglycerin, Caprylyl Glycol, Tocopherol, Myristyl Alcohol, Hydrogenated Lecithin, Jojoba Wax PEG-120 Esters, Carbomer, Behenyl Alcohol, Sodium Hydroxide, BHT, Hydroxyacetophenone, Sodium Metabisulfite, Sodium Sulfite, Disodium EDTA, Phenoxyethanol, Chlorphenesin, Sorbic Acid, Potassium Sorbate, Mica, Titanium Dioxide (CI 77891), Iron Oxides (CI 77491), Iron Oxides (CI 77492), Bismuth Oxychloride (CI 77163)"
  },
  {
    "id": "kiehls-avocado-eye",
    "name": "Creamy Eye Treatment with Avocado",
    "brand": "Kiehl's",
    "barcode": "3700194714413",
    "category": "eye",
    "ingredientsText": "Aqua/Water, Butyrospermum Parkii Butter/Shea Butter, Butylene Glycol, Tridecyl Stearate, PEG-30 Dipolyhydroxystearate, Isodecyl Salicylate, Tridecyl Trimellitate, Persea Gratissima Oil/Avocado Oil, Isocetyl Stearoyl Stearate, Propylene Glycol, Dipentaerythrityl Hexacaprylate/Hexacaprate, Sorbitan Sesquioleate, Magnesium Sulfate, Hydrogenated Castor Oil, Sodium PCA, Phenoxyethanol, Chlorphenesin, Hydrogenated Jojoba Oil, P-Anisic Acid, Tocopheryl Acetate, Isopropyl Palmitate, Disodium EDTA, Copper PCA, Helianthus Annuus Seed Oil/Sunflower Seed Oil, CI 40800/Beta-Carotene, Citric Acid"
  },
  {
    "id": "mario-caffeine-eye",
    "name": "Caffeine Eye Cream",
    "brand": "Mario Badescu",
    "barcode": "0785364300125",
    "category": "eye",
    "ingredientsText": "Aqua (Water, Eau), Cyclopentasiloxane, Dimethicone, Glycerin, Cetyl Alcohol, Stearyl Alcohol, Tocopheryl Acetate, Caffeine, Butylene Glycol, Sodium Hyaluronate, Glyceryl Stearate, PEG-100 Stearate, Phenoxyethanol, Methylparaben, Ethylparaben, Propylparaben, Diazolidinyl Urea, Disodium EDTA, Allantoin, Glycyrrhiza Glabra (Licorice) Root Extract, Chamomilla Recutita (Matricaria) Flower Extract, Propylene Glycol, Sodium Hydroxide"
  },
  {
    "id": "eltamd-uv-clear",
    "name": "UV Clear Broad-Spectrum SPF 46",
    "brand": "EltaMD",
    "barcode": "0390205025008",
    "category": "sunscreen",
    "ingredientsText": "Octinoxate (7.5%), Zinc Oxide (9.0%), Water, Cyclopentasiloxane, Niacinamide, Octyldodecyl Neopentanoate, Hydroxyethyl Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Butylene Glycol, Phenoxyethanol, Polyisobutene, Triethoxycaprylylsilane, Tocopheryl Acetate, PEG-7 Trimethylolpropane Coconut Ether, Oleth-3 Phosphate, Iodopropynyl Butylcarbamate, Lactic Acid, Sodium Hyaluronate, Phosphoric Acid"
  },
  {
    "id": "supergoop-unseen",
    "name": "Unseen Sunscreen SPF 40",
    "brand": "Supergoop!",
    "barcode": "0816218026530",
    "category": "sunscreen",
    "ingredientsText": "Avobenzone 3%, Homosalate 8%, Octisalate 5%, Octocrylene 4%, Isododecane, Dimethicone Crosspolymer, Dimethicone/Bis-Isobutyl PPG-20 Crosspolymer, Polymethylsilsesquioxane, Isohexadecane, Dicaprylyl Carbonate, Meadowfoam Estolide, Caprylic/Capric Triglyceride, Polyester-7, Neopentyl Glycol Diheptanoate, Lithothamnion Calcareum Extract, Caprylyl Glycol, Butyrospermum Parkii (Shea) Butter, Jojoba Esters, Mannitol, Olibanum, Lecithin, Microcrystalline Cellulose, Diatomaceous Earth, Zinc Sulfate, Silica, Tocopherol"
  },
  {
    "id": "supergoop-play",
    "name": "Play Everyday Lotion SPF 50",
    "brand": "Supergoop!",
    "barcode": "0816218022969",
    "category": "sunscreen",
    "ingredientsText": "Avobenzone (3%), Homosalate (10%), Octisalate (5%), Octocrylene (7.5%), Water, Acrylates Copolymer, Diisopropyl Sebacate, Glycerin, Isodecyl Neopentanoate, Isododecane, Lauryl Lactate, Cetyl Alcohol, Potassium Cetyl Phosphate, Brassica Campestris/Aleurites Fordi Oil Copolymer, Oryza Sativa (Rice) Bran Extract, Cetearyl Olivate, Ammonium Acryloyldimethyltaurate/VP Copolymer, Hydroxyacetophenone, Sorbitan Olivate, Diethylhexyl Syringylidenemalonate, Aniba Rosaeodora (Rosewood) Wood Oil, Chlorphenesin, Citrus Aurantium Dulcis (Orange) Peel Oil, Citrus Limon (Lemon) Peel Oil, Ethylhexylglycerin, Eucalyptus Globulus Leaf Oil, Ocimum Basilicum (Basil) Flower/Leaf Extract, Pelargonium Graveolens Flower Oil, Pogostemon Cablin Oil, Pentylene Glycol, 1,2-Hexanediol, Caprylyl Glycol, Xanthan Gum, Helianthus Annuus (Sunflower) Extract, Behenic Acid, Cetyl Behenate, Isostearyl Isostearate, Trisodium Ethylenediamine Disuccinate, Tocopherol, Allantoin, Rosmarinus Officinalis (Rosemary) Leaf Extract, Caprylic/Capric Triglyceride, Dexpanthenol, Pentasodium Triphosphate, Citric Acid"
  },
  {
    "id": "nivea-sun-shine-control",
    "name": "UV Face Shine Control SPF 50",
    "brand": "Nivea Sun",
    "barcode": "4006000137995",
    "category": "sunscreen",
    "ingredientsText": "Aqua, Alcohol Denat, Butyl Methoxydibenzoylmethane, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Isopropyl Palmitate, C12-15 Alkyl Benzoate, Dibutyl Adipate, Ethylhexyl Triazone, Butylene Glycol Dicaprylate/Dicaprate, Cetearyl Alcohol, Distarch Phosphate, Phenylbenzimidazole Sulfonic Acid, Glyceryl Stearate, Tapioca Starch, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Glycerin, Glycyrrhiza Inflata Root Extract, Tocopheryl Acetate, Hydroxypropyl Starch Phosphate, Xanthan Gum, Cocoglycerides, Hydrogenated Coco-Glycerides, Hydrogenated Rapeseed Oil, Sodium Stearoyl Glutamate, Silica Dimethyl Silylate, Sodium Hydroxide, Sodium Chloride, Hydroxyacetophenone, Ethylhexylglycerin, Phenoxyethanol, Trisodium EDTA, Linalool, Benzyl Alcohol, Alpha-Isomethyl Ionone, Limonene, Geraniol, Citronellol, Parfum"
  },
  {
    "id": "garnier-ambre-hydra24",
    "name": "Ambre Solaire Hydra 24H Protect+ SPF 30",
    "brand": "Garnier",
    "barcode": "3600542624909",
    "category": "sunscreen",
    "ingredientsText": "Aqua/Water, Isopropyl Palmitate, Glycerin, Alcohol Denat, Ethylhexyl Salicylate, Butyl Methoxydibenzoylmethane, Ethylhexyl Triazone, Propanediol, Isopropyl Myristate, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Oxidized Starch Acetate, Copernicia Cerifera Cera/Carnauba Wax, C12-22 Alkyl Acrylate/Hydroxyethylacrylate Copolymer, Tocopherol, Ascorbyl Glucoside, Hydroxyacetophenone, Triethanolamine, Trisodium Ethylenediamine Disuccinate, Xanthan Gum, Drometrizole Trisiloxane, Caprylyl Glycol, Acrylates Copolymer, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Butyrospermum Parkii Butter/Shea Butter, Parfum/Fragrance"
  },
  {
    "id": "eucerin-oil-control",
    "name": "Oil Control Sun Gel-Cream SPF 50+",
    "brand": "Eucerin",
    "barcode": "4005900140906",
    "category": "sunscreen",
    "ingredientsText": "Aqua, C12-15 Alkyl Benzoate, Alcohol Denat, Butyl Methoxydibenzoylmethane, Butylene Glycol Dicaprylate/Dicaprate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Dibutyl Adipate, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Glyceryl Stearate Citrate, Phenylbenzimidazole Sulfonic Acid, Silica, Tapioca Starch, Behenyl Alcohol, Cetearyl Alcohol, Silica Dimethyl Silylate, Carnitine, Glycyrrhetinic Acid, Glycyrrhiza Inflata Root Extract, Glycerin, Dimethicone, Copernicia Cerifera Cera, Hydroxypropyl Methylcellulose, Carrageenan, Xanthan Gum, Sodium Hydroxide, Trisodium EDTA, Hydroxyacetophenone, Ethylhexylglycerin, Phenoxyethanol"
  },
  {
    "id": "bioderma-photoderm-aquafluide",
    "name": "Photoderm Max Aquafluide SPF 50+",
    "brand": "Bioderma",
    "barcode": "3401561197715",
    "category": "sunscreen",
    "ingredientsText": "Aqua/Water/Eau, Dicaprylyl Carbonate, Octocrylene, Methylene Bis-Benzotriazolyl Tetramethylbutylphenol (Nano), Butyl Methoxydibenzoylmethane, Glycerin, Methyl Methacrylate Crosspolymer, Cyclohexasiloxane, Cyclopentasiloxane, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Polymethylsilsesquioxane, Methylpropanediol, HDI/Trimethylol Hexyllactone Crosspolymer, C20-22 Alkyl Phosphate, C20-22 Alcohols, Decyl Glucoside, Glyceryl Stearate Citrate, Pentylene Glycol, Microcrystalline Cellulose, C30-45 Alkyl Cetearyl Dimethicone Crosspolymer, 1,2-Hexanediol, Caprylyl Glycol, Disodium EDTA, Xanthan Gum, Mannitol, Xylitol, Sodium Hydroxide, Cellulose Gum, Rhamnose, Propylene Glycol, Citric Acid, Ectoin, Tocopherol"
  },
  {
    "id": "boj-relief-sun",
    "name": "Relief Sun Aqua Fresh SPF 50+",
    "brand": "Beauty of Joseon",
    "barcode": "8809968130277",
    "category": "sunscreen",
    "ingredientsText": "Water, Oryza Sativa (Rice) Seed Water, Dibutyl Adipate, Butyloctyl Salicylate, Ethylhexyl Triazone, Drometrizole Trisiloxane, Polyglyceryl-3 Distearate, Terephthalylidene Dicamphor Sulfonic Acid, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Polymethylsilsesquioxane, Tromethamine, 1,2-Hexanediol, Panthenol, Pentylene Glycol, Glyceryl Stearate, Silica, Caprylyl Methicone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Propanediol, Potassium Cetyl Phosphate, Poly C10-30 Alkyl Acrylate, Methylpropanediol, Carbomer, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Ethylhexylglycerin, Xanthan Gum, Glycerin, Polyether-1, Avena Sativa (Oat) Kernel Extract, Cynara Scolymus (Artichoke) Leaf Extract, Polyquaternium-51, Camellia Sinensis Leaf Water, Hydrogenated Lecithin, Beta-Glucan, Biosaccharide Gum-1, Inositol, Tocopherol, Ferulic Acid, Oryza Sativa (Rice) Bran Oil, Citric Acid, Ceramide NP, Phytosphingosine, Sodium Hyaluronate, Rice Amino Acids, Rice Sh-Oligopeptide-1"
  },
  {
    "id": "summer-fridays-shadedrops",
    "name": "ShadeDrops Broad Spectrum SPF 30",
    "brand": "Summer Fridays",
    "barcode": "2000000152404",
    "category": "sunscreen",
    "ingredientsText": "Zinc Oxide 9.4%, Water, C12-15 Alkyl Benzoate, Sorbitan Oleate Decylglucoside Crosspolymer, Argania Spinosa Kernel Oil, Tocopheryl Acetate, Ammonium Acryloyldimethyltaurate/VP Copolymer, Glycerin, Caramel, Polyester-5, Squalane, Butyrospermum Parkii (Shea) Butter Extract, Bisabolol, Phospholipids, Tocopherol, Ethyl Ferulate, Urea, Ethylhexylglycerin, Gluconolactone, Triethoxycaprylylsilane, Dimethicone, Sodium Chloride, Benzyl Alcohol, Sodium Benzoate, Sorbic Acid, Chlorphenesin, Phenoxyethanol"
  },
  {
    "id": "bondi-sands-zinc",
    "name": "Zinc Mineral SPF 50+",
    "brand": "Bondi Sands",
    "barcode": "0810020173413",
    "category": "sunscreen",
    "ingredientsText": "Aqua (Water), Zinc Oxide (Nano), Isododecane, Neopentyl Glycol Diheptanoate, PEG-30 Dipolyhydroxystearate, Alcohol Denat, Titanium Dioxide, Dimethicone, Glycerin, C18-36 Acid Triglyceride, Phenoxyethanol, Polyglyceryl-3 Diisostearate, VP/Eicosene Copolymer, Hydroxyacetophenone, Aluminum Hydroxide, Stearic Acid, Polyhydroxystearic Acid, Tocopheryl Acetate, Sodium Hyaluronate, Xanthan Gum, CI 77492 (Iron Oxides), Aloe Barbadensis Leaf Juice, Hydrated Silica"
  },
  {
    "id": "skin1004-sun-serum",
    "name": "Madagascar Centella Hyalu-Cica Water-Fit Sun Serum SPF 50+",
    "brand": "SKIN1004",
    "barcode": "8809913830450",
    "category": "sunscreen",
    "ingredientsText": "Water, Dibutyl Adipate, Propanediol, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Polymethylsilsesquioxane, Ethylhexyl Triazone, Methylene Bis-Benzotriazolyl Tetramethylbutylphenol (Nano), Niacinamide, Coco-Caprylate/Caprate, Caprylyl Methicone, Diethylhexyl Butamido Triazone, Glycerin, 1,2-Hexanediol, Butylene Glycol, Pentylene Glycol, Behenyl Alcohol, Poly C10-30 Alkyl Acrylate, Polyglyceryl-3 Methylglucose Distearate, Decyl Glucoside, Tromethamine, Carbomer, Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Sodium Stearoyl Glutamate, Polyacrylate Crosspolymer-6, Ethylhexylglycerin, Adenosine, Xanthan Gum, Centella Asiatica Extract, T-Butyl Alcohol, Sodium Hyaluronate, Betula Platyphylla Japonica Bark Extract, Tocopherol, Hydrolyzed Hyaluronic Acid, Camellia Sinensis Leaf Extract, Ginkgo Biloba Leaf Extract, Brassica Oleracea Italica (Broccoli) Sprout Extract, Camellia Japonica Leaf Extract, Eruca Sativa Leaf Extract, Medicago Sativa (Alfalfa) Extract, Triticum Vulgare (Wheat) Sprout Extract, Inositol, Hyaluronic Acid"
  },
  {
    "id": "cerave-am-spf30",
    "name": "AM Facial Moisturising Lotion SPF 30",
    "brand": "CeraVe",
    "barcode": "0793379245584",
    "category": "sunscreen",
    "ingredientsText": "Homosalate 12%, Octinoxate 7.5%, Octocrylene 2%, Zinc Oxide 3.5%, Water, Niacinamide, Behentrimonium Methosulfate, Cetearyl Alcohol, Glycerin, Aluminum Starch Octenylsuccinate, Boron Nitride, Dimethicone, Ceramide NP, Ceramide AP, Ceramide EOP, Cholesterol, Hyaluronic Acid, Phytosphingosine, Hydroxyethylcellulose, Disodium EDTA, Sodium Lauroyl Lactylate, Methylparaben, Propylparaben, Carbomer, Xanthan Gum"
  },
  {
    "id": "neutrogena-hydro-boost-spf50",
    "name": "Hydro Boost Water Gel Lotion SPF 50",
    "brand": "Neutrogena",
    "barcode": "0070501113424",
    "category": "sunscreen",
    "ingredientsText": "Water, Homosalate, Octocrylene, Ethylhexyl Salicylate, Oxybenzone, Glycerin, Alcohol Denat, Caprylyl Methicone, Butyl Methoxydibenzoylmethane, Diisopropyl Adipate, Silica, Dicaprylyl Carbonate, Dimethicone, Polyurethane-62, Phenoxyethanol, Hydroxyacetophenone, Pentylene Glycol, Aluminum Starch Octenylsuccinate, Sodium Acryloyldimethyltaurate/VP Crosspolymer, Acrylates/Dimethicone Copolymer, Fragrance, Glyceryl Stearate, Chlorphenesin, Menthyl Lactate, Tocopheryl Acetate, Disodium EDTA, Trideceth-6, Hydrolyzed Hyaluronic Acid, Sodium Hydroxide, CI 60725, CI 42090"
  },
  {
    "id": "skinceuticals-uv-defense",
    "name": "Advanced Brightening UV Defense SPF 50",
    "brand": "SkinCeuticals",
    "barcode": "3337875702478",
    "category": "sunscreen",
    "ingredientsText": "Aqua/Water, Alcohol Denat, Ethylhexyl Triazone, Drometrizole Trisiloxane, Isononyl Isononanoate, Isopropyl Lauroyl Sarcosinate, Butyl Methoxydibenzoylmethane, Diisopropyl Sebacate, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Niacinamide, Dimethicone, Methylene Bis-Benzotriazolyl Tetramethylbutylphenol (Nano)/Methylene Bis-Benzotriazolyl Tetramethylbutylphenol, Octocrylene, Propanediol, Ethylhexyl Salicylate, Cetearyl Alcohol, Silica, Tranexamic Acid, Tocopherol, Phenoxyethanol, PEG-10 Dimethicone, CI 77891/Titanium Dioxide, Polyglyceryl-10 Laurate, Sodium Stearoyl Glutamate, Caprylyl Glycol, Butylene Glycol, Cetearyl Glucoside, Mica, Glycerin, PEG-20, Ammonium Acryloyldimethyltaurate/VP Copolymer, Trisodium Ethylenediamine Disuccinate, Carbomer, Inulin Lauryl Carbamate, T-Butyl Alcohol"
  },
  {
    "id": "bio-oil",
    "name": "Skincare Oil",
    "brand": "Bio-Oil",
    "barcode": "3256987458373",
    "category": "oil",
    "ingredientsText": "Paraffinum Liquidum (Mineral Oil), Triisononanoin, Cetearyl Ethylhexanoate, Isopropyl Myristate, Retinyl Palmitate, Tocopheryl Acetate, Anthemis Nobilis Flower Oil, Lavandula Angustifolia (Lavender) Oil, Rosmarinus Officinalis (Rosemary) Leaf Oil, Calendula Officinalis Flower Extract, Helianthus Annuus (Sunflower) Seed Oil, Glycine Soja (Soybean) Oil, BHT, Bisabolol, Parfum"
  },
  {
    "id": "byoma-hydrating-oil",
    "name": "Hydrating Recovery Oil",
    "brand": "BYOMA",
    "barcode": "5060489794208",
    "category": "oil",
    "ingredientsText": "Macadamia Ternifolia Seed Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Hippophae Rhamnoides Fruit Oil, Dipropylene Glycol, Squalane, Sphingolipids, Hydroxyacetophenone, Olea Europaea (Olive) Fruit Oil, Rosa Canina Fruit Oil, Prunus Amygdalus Dulcis (Sweet Almond) Oil, Caprylyl Glycol, Ceramide NP, Ethylhexylglycerin, Tocopherol, Dipotassium Glycyrrhizate, Tanacetum Annuum Flower Oil"
  },
  {
    "id": "fresh-umbrian-clay",
    "name": "Umbrian Clay Purifying Mask",
    "brand": "Fresh",
    "barcode": "0809280158278",
    "category": "mask",
    "ingredientsText": "Solum Fullonum (Fuller's Earth), Water, Glycerin, Butylene Glycol, Pentylene Glycol, Cocamidopropyl Betaine, Vitis Vinifera (Grape) Seed Oil, Xanthan Gum, Sodium Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Parfum, C15-19 Alkane, Polyglyceryl-6 Laurate, Polyglycerin-6, Sorbitan Oleate, Sorbitan Isostearate, Citric Acid, Chlorphenesin, Linalool, Farnesol"
  },
  {
    "id": "laneige-lip-mask",
    "name": "Lip Sleeping Mask Berry",
    "brand": "Laneige",
    "barcode": "8809803586047",
    "category": "mask",
    "ingredientsText": "Diisostearyl Malate, Hydrogenated Polyisobutene, Phytosteryl/Isostearyl/Cetyl/Stearyl/Behenyl Dimer Dilinoleate, Hydrogenated Poly(C6-14 Olefin), Polybutene, Microcrystalline Wax/Cera Microcristallina/Cire Microcristalline, Butyrospermum Parkii (Shea) Butter, Synthetic Wax, Ethylene/Propylene/Styrene Copolymer, Sucrose Tetrastearate Triacetate, Mica, Euphorbia Cerifera (Candelilla) Wax/Euphorbia Cerifera Cera/Cire de Candelilla, Candelilla Wax Esters, Astrocaryum Murumuru Seed Butter, Titanium Dioxide (CI 77891), Fragrance/Parfum, Glyceryl Caprylate, Polyglyceryl-2 Diisostearate, Copernicia Cerifera (Carnauba) Wax/Copernicia Cerifera Cera/Cire de Carnauba, Methicone, Polyglyceryl-3 Triisostearate, Cocos Nucifera (Coconut) Oil, Yellow 6 Lake (CI 15985), Ascorbic Acid, Water/Aqua/Eau, Glycerin, Propanediol, BHT, Punica Granatum Fruit Juice, Rubus Idaeus (Raspberry) Juice, Vitis Vinifera (Grape) Juice"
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
