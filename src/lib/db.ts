import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { blobToDataUrl, dataUrlToBlob } from "./image";
import type {
  FeelingLog,
  PhotoEntry,
  Product,
  Profile,
  RoutineLog,
  RoutineStep,
  SyncEnvelope,
  Tombstone,
} from "./types";

/**
 * Local-first persistence.
 *
 * Everything lives in IndexedDB on this device. There is no server-side user
 * table, no analytics, no cookies. Photos are stored as JPEG blobs in their own
 * store so list views only read the tiny inline thumbnails.
 */

export const DB_NAME = "cheeky-skincare";
const DB_VERSION = 1;

interface CheekySchema extends DBSchema {
  meta: { key: string; value: unknown };
  photos: {
    key: string;
    value: PhotoEntry;
    indexes: { "by-date": string };
  };
  blobs: { key: string; value: { id: string; blob: Blob } };
  products: { key: string; value: Product };
  steps: { key: string; value: RoutineStep };
  logs: { key: string; value: RoutineLog };
  feelings: { key: string; value: FeelingLog };
  tombstones: { key: string; value: Tombstone };
}

export type Collection = "photos" | "products" | "steps" | "logs" | "feelings";

let dbPromise: Promise<IDBPDatabase<CheekySchema>> | null = null;

export function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined";
}

export function getDb(): Promise<IDBPDatabase<CheekySchema>> {
  if (!dbPromise) {
    dbPromise = openDB<CheekySchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
        if (!db.objectStoreNames.contains("photos")) {
          const s = db.createObjectStore("photos", { keyPath: "id" });
          s.createIndex("by-date", "dateKey");
        }
        if (!db.objectStoreNames.contains("blobs")) db.createObjectStore("blobs", { keyPath: "id" });
        if (!db.objectStoreNames.contains("products")) db.createObjectStore("products", { keyPath: "id" });
        if (!db.objectStoreNames.contains("steps")) db.createObjectStore("steps", { keyPath: "id" });
        if (!db.objectStoreNames.contains("logs")) db.createObjectStore("logs", { keyPath: "dateKey" });
        if (!db.objectStoreNames.contains("feelings")) db.createObjectStore("feelings", { keyPath: "dateKey" });
        if (!db.objectStoreNames.contains("tombstones")) db.createObjectStore("tombstones", { keyPath: "id" });
      },
    });
  }
  return dbPromise;
}

export function emptyProfile(): Profile {
  return { name: "", skinType: "", concerns: [], createdAt: 0, updatedAt: 0 };
}

export function emptyEnvelope(): SyncEnvelope {
  return {
    version: 1,
    exportedAt: Date.now(),
    profile: emptyProfile(),
    photos: [],
    blobs: {},
    products: [],
    steps: [],
    routineLogs: [],
    feelings: [],
    tombstones: [],
  };
}

export async function getProfile(): Promise<Profile> {
  const db = await getDb();
  return ((await db.get("meta", "profile")) as Profile | undefined) || emptyProfile();
}

export async function saveProfile(p: Profile, recordTombstone = true): Promise<Profile> {
  const db = await getDb();
  const next = { ...p, updatedAt: Date.now() };
  if (!next.createdAt) next.createdAt = next.updatedAt;
  await db.put("meta", next, "profile");
  // Profile has no per-record tombstone; clear any old one so merges accept it.
  if (recordTombstone) await db.delete("tombstones", "profile");
  return next;
}

export async function addTombstone(collection: string, recordId: string): Promise<void> {
  const db = await getDb();
  await db.put("tombstones", { id: `${collection}:${recordId}`, at: Date.now() });
}

export async function listPhotos(): Promise<PhotoEntry[]> {
  const db = await getDb();
  const all = await db.getAll("photos");
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function getPhotoBlob(id: string): Promise<Blob | undefined> {
  const db = await getDb();
  return (await db.get("blobs", id))?.blob;
}

export async function savePhoto(photo: PhotoEntry, blob?: Blob): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["photos", "blobs", "tombstones"], "readwrite");
  await tx.objectStore("photos").put(photo);
  if (blob) await tx.objectStore("blobs").put({ id: photo.id, blob });
  await tx.objectStore("tombstones").delete(`photos:${photo.id}`);
  await tx.done;
}

export async function deletePhoto(id: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["photos", "blobs", "tombstones"], "readwrite");
  await tx.objectStore("photos").delete(id);
  await tx.objectStore("blobs").delete(id);
  await tx.objectStore("tombstones").put({ id: `photos:${id}`, at: Date.now() });
  await tx.done;
}

export async function listProducts(): Promise<Product[]> {
  const db = await getDb();
  const all = await db.getAll("products");
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function saveProduct(p: Product): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["products", "tombstones"], "readwrite");
  await tx.objectStore("products").put(p);
  await tx.objectStore("tombstones").delete(`products:${p.id}`);
  await tx.done;
}

export async function deleteProduct(id: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["products", "tombstones"], "readwrite");
  await tx.objectStore("products").delete(id);
  await tx.objectStore("tombstones").put({ id: `products:${id}`, at: Date.now() });
  await tx.done;
}

export async function listSteps(): Promise<RoutineStep[]> {
  const db = await getDb();
  const all = await db.getAll("steps");
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function saveStep(s: RoutineStep): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["steps", "tombstones"], "readwrite");
  await tx.objectStore("steps").put(s);
  await tx.objectStore("tombstones").delete(`steps:${s.id}`);
  await tx.done;
}

export async function deleteStep(id: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(["steps", "tombstones"], "readwrite");
  await tx.objectStore("steps").delete(id);
  await tx.objectStore("tombstones").put({ id: `steps:${id}`, at: Date.now() });
  await tx.done;
}

export async function listLogs(): Promise<RoutineLog[]> {
  const db = await getDb();
  return db.getAll("logs");
}

export async function saveLog(log: RoutineLog): Promise<void> {
  const db = await getDb();
  await db.put("logs", log);
}

export async function listFeelings(): Promise<FeelingLog[]> {
  const db = await getDb();
  return db.getAll("feelings");
}

export async function saveFeeling(f: FeelingLog): Promise<void> {
  const db = await getDb();
  await db.put("feelings", f);
}

export async function listTombstones(): Promise<Tombstone[]> {
  const db = await getDb();
  return db.getAll("tombstones");
}

export async function getMeta<T = unknown>(key: string): Promise<T | undefined> {
  const db = await getDb();
  return (await db.get("meta", key)) as T | undefined;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  const db = await getDb();
  await db.put("meta", value, key);
}

export async function clearEverything(): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(
    ["meta", "photos", "blobs", "products", "steps", "logs", "feelings", "tombstones"],
    "readwrite",
  );
  await Promise.all([
    tx.objectStore("meta").clear(),
    tx.objectStore("photos").clear(),
    tx.objectStore("blobs").clear(),
    tx.objectStore("products").clear(),
    tx.objectStore("steps").clear(),
    tx.objectStore("logs").clear(),
    tx.objectStore("feelings").clear(),
    tx.objectStore("tombstones").clear(),
    tx.done,
  ]);
}

/** Snapshot everything (including full-size photos as data URLs) for backup or sync. */
export async function exportAll(): Promise<SyncEnvelope> {
  const db = await getDb();
  const [profile, photos, products, steps, routineLogs, feelings, tombstones, blobs] = await Promise.all([
    getProfile(),
    listPhotos(),
    listProducts(),
    listSteps(),
    listLogs(),
    listFeelings(),
    listTombstones(),
    db.getAll("blobs"),
  ]);
  const blobMap: Record<string, string> = {};
  for (const b of blobs) {
    blobMap[`photo:${b.id}`] = await blobToDataUrl(b.blob);
  }
  return {
    version: 1,
    exportedAt: Date.now(),
    profile,
    photos,
    blobs: blobMap,
    products,
    steps,
    routineLogs,
    feelings,
    tombstones,
  };
}

/**
 * Merge two snapshots: newest `updatedAt` wins per record, deletes are carried
 * as tombstones, and the profile is taken from whichever side changed last.
 */
export function mergeEnvelopes(local: SyncEnvelope, remote: SyncEnvelope): SyncEnvelope {
  const tombMap = new Map<string, number>();
  for (const t of [...local.tombstones, ...remote.tombstones]) {
    tombMap.set(t.id, Math.max(tombMap.get(t.id) || 0, t.at));
  }
  const tombstones = [...tombMap.entries()].map(([id, at]) => ({ id, at }));

  const isDeleted = (collection: string, id: string, updatedAt: number) => {
    const at = tombMap.get(`${collection}:${id}`);
    return at !== undefined && at >= updatedAt;
  };

  const mergeById = <T extends { id: string; updatedAt: number }>(collection: string, a: T[], b: T[]): T[] => {
    const map = new Map<string, T>();
    for (const rec of [...a, ...b]) {
      if (isDeleted(collection, rec.id, rec.updatedAt)) continue;
      const cur = map.get(rec.id);
      if (!cur || rec.updatedAt > cur.updatedAt) map.set(rec.id, rec);
    }
    return [...map.values()];
  };

  const mergeByKey = <T extends { dateKey: string; updatedAt: number }>(a: T[], b: T[]): T[] => {
    const map = new Map<string, T>();
    for (const rec of [...a, ...b]) {
      const cur = map.get(rec.dateKey);
      if (!cur || rec.updatedAt > cur.updatedAt) map.set(rec.dateKey, rec);
    }
    return [...map.values()];
  };

  const photos = mergeById("photos", local.photos, remote.photos);
  const products = mergeById("products", local.products, remote.products);
  const steps = mergeById("steps", local.steps, remote.steps);

  // Keep a blob only for photos that survived the merge. When both sides have
  // the same photo, prefer the blob from the side whose metadata won.
  const blobs: Record<string, string> = {};
  for (const p of photos) {
    const key = `photo:${p.id}`;
    const localPhoto = local.photos.find((x) => x.id === p.id);
    const winnerIsRemote = !localPhoto || p.updatedAt > localPhoto.updatedAt;
    const preferred = winnerIsRemote ? remote.blobs[key] : local.blobs[key];
    const fallback = local.blobs[key] || remote.blobs[key];
    if (preferred || fallback) blobs[key] = (preferred || fallback)!;
  }

  const profile =
    remote.profile.updatedAt > local.profile.updatedAt ? remote.profile : local.profile;

  // Keep tombstones that are recent enough or still relevant (older than 120
  // days are pruned). Records older than their tombstone stay hidden.
  const cutoff = Date.now() - 120 * 86400000;
  const keptTombstones = tombstones.filter((t) => t.at >= cutoff);

  return {
    version: 1,
    exportedAt: Date.now(),
    profile,
    photos,
    blobs,
    products,
    steps,
    routineLogs: mergeByKey(local.routineLogs, remote.routineLogs),
    feelings: mergeByKey(local.feelings, remote.feelings),
    tombstones: keptTombstones,
  };
}

/** Write a snapshot into IndexedDB. `replace` wipes existing data first. */
export async function importAll(env: SyncEnvelope, mode: "merge" | "replace" = "merge"): Promise<SyncEnvelope> {
  const db = await getDb();
  let target = env;
  if (mode === "merge") {
    const local = await exportAll();
    target = mergeEnvelopes(local, env);
  }
  const targetPhotoIds = new Set(target.photos.map((p) => p.id));
  const targetProductIds = new Set(target.products.map((p) => p.id));
  const targetStepIds = new Set(target.steps.map((s) => s.id));

  // Pre-compute what needs removing (can't await inside a single IDB transaction).
  const stalePhotoIds = mode === "replace" ? [] : (await db.getAllKeys("photos")).filter((id) => !targetPhotoIds.has(String(id)));
  const staleBlobIds = mode === "replace" ? [] : (await db.getAllKeys("blobs")).filter((id) => !targetPhotoIds.has(String(id)));
  const staleProductIds = mode === "replace" ? [] : (await db.getAllKeys("products")).filter((id) => !targetProductIds.has(String(id)));
  const staleStepIds = mode === "replace" ? [] : (await db.getAllKeys("steps")).filter((id) => !targetStepIds.has(String(id)));

  const decodedBlobs: { id: string; blob: Blob }[] = [];
  for (const [key, dataUrl] of Object.entries(target.blobs || {})) {
    if (!key.startsWith("photo:")) continue;
    const id = key.slice("photo:".length);
    if (!targetPhotoIds.has(id)) continue;
    try {
      decodedBlobs.push({ id, blob: dataUrlToBlob(dataUrl) });
    } catch {
      /* skip corrupt blob, photo still has thumb */
    }
  }

  const stores = ["meta", "photos", "blobs", "products", "steps", "logs", "feelings", "tombstones"] as const;
  const tx = db.transaction(stores, "readwrite");
  if (mode === "replace") {
    await Promise.all(stores.map((s) => tx.objectStore(s).clear()));
  } else {
    await Promise.all([
      ...stalePhotoIds.map((id) => tx.objectStore("photos").delete(id)),
      ...staleBlobIds.map((id) => tx.objectStore("blobs").delete(id)),
      ...staleProductIds.map((id) => tx.objectStore("products").delete(id)),
      ...staleStepIds.map((id) => tx.objectStore("steps").delete(id)),
    ]);
  }
  if (target.profile.name || target.profile.updatedAt) {
    await tx.objectStore("meta").put(target.profile, "profile");
  }
  await Promise.all([
    ...target.photos.map((p) => tx.objectStore("photos").put(p)),
    ...decodedBlobs.map((b) => tx.objectStore("blobs").put(b)),
    ...target.products.map((p) => tx.objectStore("products").put(p)),
    ...target.steps.map((s) => tx.objectStore("steps").put(s)),
    ...target.routineLogs.map((l) => tx.objectStore("logs").put(l)),
    ...target.feelings.map((f) => tx.objectStore("feelings").put(f)),
    ...target.tombstones.map((t) => tx.objectStore("tombstones").put(t)),
  ]);
  await tx.done;
  return target;
}

export async function estimateStorage(): Promise<{ usage: number; quota: number; persisted: boolean }> {
  let usage = 0;
  let quota = 0;
  let persisted = false;
  try {
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      usage = est.usage || 0;
      quota = est.quota || 0;
    }
    if (navigator.storage?.persisted) persisted = await navigator.storage.persisted();
  } catch {
    /* not available */
  }
  return { usage, quota, persisted };
}

export async function requestPersistence(): Promise<boolean> {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {
    /* ignore */
  }
  return false;
}
