export type ConcernKey = "glow" | "redness" | "pigmentation" | "texture" | "pores" | "breakouts";

export type Scores = Record<ConcernKey, number>;

export interface ConcernMeta {
  key: ConcernKey;
  label: string;
  /** What a high score means, in plain English. */
  high: string;
  low: string;
  color: string;
  hint: string;
}

export const CONCERNS: ConcernMeta[] = [
  {
    key: "glow",
    label: "Glow",
    high: "bright and rested",
    low: "a little flat",
    color: "var(--chart-glow)",
    hint: "Overall radiance — light bouncing off your skin.",
  },
  {
    key: "redness",
    label: "Calm",
    high: "calm and even",
    low: "a bit flushed",
    color: "var(--chart-calm)",
    hint: "How red or flushed your skin looks in this light.",
  },
  {
    key: "pigmentation",
    label: "Even tone",
    high: "even-toned",
    low: "a few dark spots",
    color: "var(--chart-even)",
    hint: "Dark-spot and tone-evenness estimate.",
  },
  {
    key: "texture",
    label: "Smoothness",
    high: "smooth",
    low: "a little textured",
    color: "var(--chart-smooth)",
    hint: "Fine surface detail picked up by the camera.",
  },
  {
    key: "pores",
    label: "Refined pores",
    high: "refined",
    low: "visible",
    color: "var(--chart-pores)",
    hint: "Tiny dark dots and pore-like detail in the centre of the photo.",
  },
  {
    key: "breakouts",
    label: "Clear spots",
    high: "clear",
    low: "a few spots",
    color: "var(--chart-spots)",
    hint: "Small red spots detected relative to the surrounding skin.",
  },
];

export const CONCERN_KEYS = CONCERNS.map((c) => c.key) as ConcernKey[];

export const SKIN_TYPES = ["dry", "oily", "combination", "normal", "sensitive", "unsure"] as const;
export type SkinType = (typeof SKIN_TYPES)[number];

export interface Profile {
  name: string;
  skinType: SkinType | "";
  concerns: ConcernKey[];
  createdAt: number;
  updatedAt: number;
}

export type Lighting = "good" | "dim" | "bright" | "uneven";

export interface PhotoAnalysis {
  lighting: Lighting;
  confidence: number;
  skinCoverage: number;
  notes: string[];
  raw: {
    meanLuma: number;
    redness: number;
    spotDensity: number;
    texture: number;
    darkDotDensity: number;
    rednessBlobs: number;
  };
}

export interface PhotoEntry {
  id: string;
  createdAt: number;
  dateKey: string;
  thumb: string;
  width: number;
  height: number;
  scores: Scores;
  overall: number;
  analysis: PhotoAnalysis;
  note?: string;
  focus?: ConcernKey[];
  updatedAt: number;
}

export type ProductCategory =
  | "cleanser"
  | "toner"
  | "treatment"
  | "moisturizer"
  | "sunscreen"
  | "eye"
  | "oil"
  | "mask"
  | "other";

export type ProductSource = "catalog" | "lookup" | "ocr" | "manual";

export const SHELF_STATUSES = ["using", "trial", "paused", "finished", "stopped"] as const;
export type ShelfStatus = (typeof SHELF_STATUSES)[number];

export interface Product {
  id: string;
  name: string;
  brand: string;
  barcode?: string;
  category: ProductCategory;
  ingredientsText: string;
  source: ProductSource;
  imageUrl?: string;
  notes?: string;
  /** What's happening with this product on your shelf. Optional; older data has none. */
  shelfStatus?: ShelfStatus;
  /** Short reason for the status, e.g. "broke me out" or "ran out". */
  statusNote?: string;
  /** When the status last changed (used for the progress timeline). */
  statusUpdatedAt?: number;
  createdAt: number;
  updatedAt: number;
}

export type Period = "AM" | "PM";

export type StepCategory = "cleanse" | "tone" | "treat" | "eye" | "moisturize" | "spf" | "oil" | "mask";

export interface RoutineStep {
  id: string;
  period: Period;
  name: string;
  productId?: string;
  category: StepCategory;
  /** Days of week the step is scheduled: 0 = Sunday … 6 = Saturday. */
  days: number[];
  time?: string; // "HH:MM" 24h
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface RoutineLog {
  dateKey: string;
  am: Record<string, number>;
  pm: Record<string, number>;
  updatedAt: number;
}

export interface FeelingLog {
  dateKey: string;
  mood: 1 | 2 | 3 | 4 | 5;
  note?: string;
  updatedAt: number;
}

export interface Tombstone {
  id: string; // `${collection}:${recordId}`
  at: number;
}

export interface SyncEnvelope {
  version: 1;
  exportedAt: number;
  profile: Profile;
  photos: PhotoEntry[];
  blobs: Record<string, string>; // `photo:<id>` -> data URL (base64)
  products: Product[];
  steps: RoutineStep[];
  routineLogs: RoutineLog[];
  feelings: FeelingLog[];
  tombstones: Tombstone[];
}

export interface DayAdherence {
  dateKey: string;
  scheduled: number;
  done: number;
  ratio: number; // 0..1
  rest: boolean;
  hasPhoto: boolean;
  photoScore?: number;
}

export type ThemePref = "dark" | "light" | "system";

export const MOODS: { value: 1 | 2 | 3 | 4 | 5; label: string }[] = [
  { value: 1, label: "SOS" },
  { value: 2, label: "Grumpy" },
  { value: 3, label: "Meh" },
  { value: 4, label: "Chill" },
  { value: 5, label: "Glowing" },
];
