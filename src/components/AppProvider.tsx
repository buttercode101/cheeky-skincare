"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  clearEverything,
  deletePhoto as dbDeletePhoto,
  deleteProduct as dbDeleteProduct,
  deleteStep as dbDeleteStep,
  exportAll,
  getProfile,
  importAll,
  type ImportResult,
  listFeelings,
  listLogs,
  listPhotos,
  listProducts,
  listSteps,
  saveFeeling as dbSaveFeeling,
  saveLog,
  savePhoto as dbSavePhoto,
  saveProduct as dbSaveProduct,
  saveProfile as dbSaveProfile,
  saveStep as dbSaveStep,
  setMeta,
} from "@/lib/db";
import { mergeEnvelopes } from "@/lib/db";
import { SYNC_AUTO_STORAGE, SYNC_KEY_STORAGE, SYNC_REMEMBER_STORAGE, deriveSyncId, syncNow } from "@/lib/sync";
import { todayKey } from "@/lib/format";
import { toggleStepLog } from "@/lib/routine";
import type {
  FeelingLog,
  Period,
  PhotoEntry,
  Product,
  Profile,
  RoutineLog,
  RoutineStep,
  SyncEnvelope,
  ThemePref,
} from "@/lib/types";

export type ToastTone = "default" | "success" | "warn" | "error";
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

export interface SyncStatus {
  configured: boolean;
  /** Whether the passphrase is persisted in localStorage (opt-in) or only in memory. */
  remembered: boolean;
  auto: boolean;
  busy: boolean;
  lastSync?: number;
  message?: string;
  error?: boolean;
  /** Short non-reversible sync-id fingerprint, safe to display for device matching. */
  fingerprint?: string;
}

interface AppContextValue {
  ready: boolean;
  loadError: string | null;
  profile: Profile;
  photos: PhotoEntry[];
  products: Product[];
  steps: RoutineStep[];
  logs: Record<string, RoutineLog>;
  feelings: Record<string, FeelingLog>;
  theme: ThemePref;
  resolvedTheme: "dark" | "light";
  setTheme: (t: ThemePref) => void;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  addPhoto: (photo: PhotoEntry, blob: Blob) => Promise<void>;
  removePhoto: (id: string) => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  removeProduct: (id: string) => Promise<void>;
  addStep: (step: RoutineStep) => Promise<void>;
  updateStep: (step: RoutineStep) => Promise<void>;
  removeStep: (id: string) => Promise<void>;
  addSteps: (steps: RoutineStep[]) => Promise<void>;
  toggleStep: (dateKey: string, period: Period, stepId: string) => Promise<void>;
  setFeeling: (mood: FeelingLog["mood"], note?: string, dateKey?: string) => Promise<void>;
  replaceFromEnvelope: (env: SyncEnvelope, mode?: "merge" | "replace") => Promise<ImportResult>;
  wipeAll: () => Promise<void>;
  refresh: () => Promise<void>;
  syncStatus: SyncStatus;
  setSyncKey: (key: string, remember?: boolean) => void;
  clearSyncKey: () => void;
  setSyncRemember: (on: boolean) => void;
  setSyncAuto: (on: boolean) => void;
  runSync: () => Promise<{ ok: boolean; message: string }>;
  pullOnly?: never;
  toast: (message: string, tone?: ToastTone) => void;
  toasts: ToastItem[];
  dismissToast: (id: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const KEY_STORE = SYNC_KEY_STORAGE;
const REMEMBER_STORE = SYNC_REMEMBER_STORAGE;
const AUTO_STORE = SYNC_AUTO_STORAGE;
const LAST_STORE = "cheeky.sync.last";

async function shortFingerprint(key: string): Promise<string | undefined> {
  try {
    const id = await deriveSyncId(key);
    return id.slice(0, 8).toUpperCase().replace(/(.{4})/, "$1-");
  } catch {
    return undefined;
  }
}

function readLocal(key: string): string | null {
  try {
    return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}
function writeLocal(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* storage might be blocked — everything core still works in-memory/IDB */
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>({ name: "", skinType: "", concerns: [], createdAt: 0, updatedAt: 0 });
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [steps, setSteps] = useState<RoutineStep[]>([]);
  const [logs, setLogs] = useState<Record<string, RoutineLog>>({});
  const [feelings, setFeelings] = useState<Record<string, FeelingLog>>({});
  const [theme, setThemeState] = useState<ThemePref>("dark");
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({ configured: false, remembered: false, auto: false, busy: false });
  const [mutationTick, setMutationTick] = useState(0);
  const toastId = useRef(0);
  const syncing = useRef(false);
  const syncKeyRef = useRef("");

  const toast = useCallback((message: string, tone: ToastTone = "default") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const applyTheme = useCallback((pref: ThemePref) => {
    const prefersLight = typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: light)").matches;
    const resolved: "dark" | "light" = pref === "system" ? (prefersLight ? "light" : "dark") : pref;
    const root = document.documentElement;
    root.classList.add("theme-switching");
    root.classList.toggle("dark", resolved === "dark");
    root.style.colorScheme = resolved;
    window.setTimeout(() => root.classList.remove("theme-switching"), 80);
    setResolvedTheme(resolved);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "dark" ? "#0b0b0d" : "#f4f2ed");
  }, []);

  const setTheme = useCallback(
    (t: ThemePref) => {
      setThemeState(t);
      writeLocal("cheeky.theme", t);
      applyTheme(t);
    },
    [applyTheme],
  );

  // Initial data load from IndexedDB.
  const load = useCallback(async () => {
    try {
      const [p, ph, pr, st, lg, fl] = await Promise.all([
        getProfile(),
        listPhotos(),
        listProducts(),
        listSteps(),
        listLogs(),
        listFeelings(),
      ]);
      setProfile(p);
      setPhotos(ph);
      setProducts(pr);
      setSteps(st);
      setLogs(Object.fromEntries(lg.map((l) => [l.dateKey, l])));
      setFeelings(Object.fromEntries(fl.map((f) => [f.dateKey, f])));
    } catch (err) {
      console.error("Failed to load local data", err);
      setLoadError("We couldn't open storage on this device. Private browsing or blocked site data can cause this — your data hasn't been touched.");
    }
  }, []);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  useEffect(() => {
    (async () => {
      const storedTheme = (readLocal("cheeky.theme") as ThemePref | null) || "dark";
      setThemeState(storedTheme);
      applyTheme(storedTheme);
      // The sync passphrase is held in memory by default. If an older build
      // left it in localStorage without an explicit opt-in, move it into memory
      // for this session and remove the stored copy so a reload asks again.
      const storedKey = readLocal(KEY_STORE) || "";
      const rememberedFlag = readLocal(REMEMBER_STORE) === "1";
      const keepStored = !!storedKey && rememberedFlag;
      if (storedKey) {
        syncKeyRef.current = storedKey;
        if (!keepStored) writeLocal(KEY_STORE, null);
      }
      const auto = readLocal(AUTO_STORE) === "1";
      const last = Number(readLocal(LAST_STORE) || 0) || undefined;
      const fingerprint = storedKey ? await shortFingerprint(storedKey) : undefined;
      setSyncStatus({ configured: !!storedKey, remembered: keepStored, auto, busy: false, lastSync: last, fingerprint });
      await load();
      setReady(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Follow OS theme changes while "system" is selected.
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = () => applyTheme("system");
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, [theme, applyTheme]);

  const bump = useCallback(() => setMutationTick((n) => n + 1), []);

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      const next = await dbSaveProfile({ ...profile, ...patch });
      setProfile(next);
      bump();
    },
    [profile, bump],
  );

  const addPhoto = useCallback(
    async (photo: PhotoEntry, blob: Blob) => {
      await dbSavePhoto(photo, blob);
      setPhotos((prev) => [photo, ...prev.filter((p) => p.id !== photo.id)].sort((a, b) => b.createdAt - a.createdAt));
      bump();
    },
    [bump],
  );

  const removePhoto = useCallback(
    async (id: string) => {
      await dbDeletePhoto(id);
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      bump();
    },
    [bump],
  );

  const saveProduct = useCallback(
    async (product: Product) => {
      const next = { ...product, updatedAt: Date.now() };
      await dbSaveProduct(next);
      setProducts((prev) => [next, ...prev.filter((p) => p.id !== next.id)].sort((a, b) => b.updatedAt - a.updatedAt));
      bump();
    },
    [bump],
  );

  const removeProduct = useCallback(
    async (id: string) => {
      await dbDeleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      bump();
    },
    [bump],
  );

  const addStep = useCallback(
    async (step: RoutineStep) => {
      await dbSaveStep(step);
      setSteps((prev) => [...prev.filter((s) => s.id !== step.id), step]);
      bump();
    },
    [bump],
  );

  const updateStep = useCallback(
    async (step: RoutineStep) => {
      await dbSaveStep(step);
      setSteps((prev) => prev.map((s) => (s.id === step.id ? step : s)));
      bump();
    },
    [bump],
  );

  const removeStep = useCallback(
    async (id: string) => {
      await dbDeleteStep(id);
      setSteps((prev) => prev.filter((s) => s.id !== id));
      setLogs((prev) => {
        const next: Record<string, RoutineLog> = {};
        for (const [k, log] of Object.entries(prev)) {
          if (log.am[id] === undefined && log.pm[id] === undefined) {
            next[k] = log;
            continue;
          }
          const am = { ...log.am };
          const pm = { ...log.pm };
          delete am[id];
          delete pm[id];
          next[k] = { ...log, am, pm };
          saveLog(next[k]).catch(() => undefined);
        }
        return next;
      });
      bump();
    },
    [bump],
  );

  const addSteps = useCallback(
    async (list: RoutineStep[]) => {
      for (const s of list) await dbSaveStep(s);
      setSteps((prev) => [...prev, ...list]);
      bump();
    },
    [bump],
  );

  const toggleStep = useCallback(
    async (dateKey: string, period: Period, stepId: string) => {
      const prevLog = logs[dateKey];
      const next = toggleStepLog(prevLog, period, stepId);
      next.dateKey = dateKey;
      setLogs((prev) => ({ ...prev, [dateKey]: next }));
      await saveLog(next);
      bump();
    },
    [logs, bump],
  );

  const setFeeling = useCallback(
    async (mood: FeelingLog["mood"], note?: string, dateKey: string = todayKey()) => {
      const prev = feelings[dateKey];
      const next: FeelingLog = { dateKey, mood, note: note ?? prev?.note, updatedAt: Date.now() };
      setFeelings((prevMap) => ({ ...prevMap, [dateKey]: next }));
      await dbSaveFeeling(next);
      bump();
    },
    [feelings, bump],
  );

  const replaceFromEnvelope = useCallback(
    async (env: SyncEnvelope, mode: "merge" | "replace" = "merge") => {
      const result = await importAll(env, mode);
      await load();
      bump();
      return result;
    },
    [load, bump],
  );

  const wipeAll = useCallback(async () => {
    await clearEverything();
    try {
      await setMeta("wipedAt", Date.now());
    } catch {
      /* ignore */
    }
    setProfile({ name: "", skinType: "", concerns: [], createdAt: 0, updatedAt: 0 });
    setPhotos([]);
    setProducts([]);
    setSteps([]);
    setLogs({});
    setFeelings({});
    bump();
  }, [bump]);

  const setSyncKey = useCallback((key: string, remember = false) => {
    syncKeyRef.current = key;
    if (remember) writeLocal(KEY_STORE, key);
    else writeLocal(KEY_STORE, null);
    writeLocal(REMEMBER_STORE, remember ? "1" : null);
    setSyncStatus((s) => ({ ...s, configured: true, remembered: remember, fingerprint: undefined, error: false, message: undefined }));
    void shortFingerprint(key).then((fingerprint) => {
      if (syncKeyRef.current === key) setSyncStatus((s) => ({ ...s, fingerprint }));
    });
  }, []);

  const setSyncRemember = useCallback((on: boolean) => {
    const key = syncKeyRef.current;
    const keep = on && !!key;
    if (keep) writeLocal(KEY_STORE, key);
    else writeLocal(KEY_STORE, null);
    writeLocal(REMEMBER_STORE, keep ? "1" : null);
    setSyncStatus((s) => ({ ...s, remembered: keep }));
  }, []);

  const clearSyncKey = useCallback(() => {
    syncKeyRef.current = "";
    writeLocal(KEY_STORE, null);
    writeLocal(REMEMBER_STORE, null);
    writeLocal(AUTO_STORE, null);
    setSyncStatus((s) => ({ ...s, configured: false, remembered: false, auto: false, error: false, message: undefined, fingerprint: undefined }));
  }, []);

  const setSyncAuto = useCallback((on: boolean) => {
    writeLocal(AUTO_STORE, on ? "1" : null);
    setSyncStatus((s) => ({ ...s, auto: on }));
  }, []);

  const runSync = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    const key = syncKeyRef.current;
    if (!key) return { ok: false, message: "Add a sync key first." };
    if (syncing.current) return { ok: false, message: "A sync is already running." };
    syncing.current = true;
    setSyncStatus((s) => ({ ...s, busy: true, message: "Syncing…", error: false }));
    try {
      const result = await syncNow(key, exportAll, async (merged) => {
        await importAll(merged, "replace");
        await load();
      }, mergeEnvelopes);
      writeLocal(LAST_STORE, String(Date.now()));
      const msg =
        result.action === "pushed"
          ? "Encrypted snapshot pushed. Your other devices can now pull it with the same key."
          : result.action === "merged"
            ? "Synced — changes from both sides merged and pushed."
            : "Synced — pulled the latest snapshot from your other device.";
      setSyncStatus((s) => ({ ...s, configured: true, auto: readLocal(AUTO_STORE) === "1", busy: false, lastSync: Date.now(), message: msg, error: false }));
      bump();
      return { ok: true, message: msg };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sync failed. Try again.";
      setSyncStatus((s) => ({ ...s, busy: false, message, error: true }));
      return { ok: false, message };
    } finally {
      syncing.current = false;
    }
  }, [load, bump]);

  // Optional auto-sync: debounce 2.5s after a local mutation when enabled.
  useEffect(() => {
    if (!ready || mutationTick === 0) return;
    if (readLocal(AUTO_STORE) !== "1" || !syncKeyRef.current) return;
    const t = window.setTimeout(() => {
      void runSync();
    }, 2500);
    return () => window.clearTimeout(t);
  }, [mutationTick, ready, runSync]);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      loadError,
      profile,
      photos,
      products,
      steps,
      logs,
      feelings,
      theme,
      resolvedTheme,
      setTheme,
      updateProfile,
      addPhoto,
      removePhoto,
      saveProduct,
      removeProduct,
      addStep,
      updateStep,
      removeStep,
      addSteps,
      toggleStep,
      setFeeling,
      replaceFromEnvelope,
      wipeAll,
      refresh,
      syncStatus,
      setSyncKey,
      clearSyncKey,
      setSyncRemember,
      setSyncAuto,
      runSync,
      toast,
      toasts,
      dismissToast,
    }),
    [
      ready, loadError, profile, photos, products, steps, logs, feelings, theme, resolvedTheme, setTheme, updateProfile,
      addPhoto, removePhoto, saveProduct, removeProduct, addStep, updateStep, removeStep, addSteps, toggleStep, setFeeling,
      replaceFromEnvelope, wipeAll, refresh, syncStatus, setSyncKey, clearSyncKey, setSyncRemember, setSyncAuto, runSync, toast, toasts, dismissToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function makeId(prefix = "id"): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `${prefix}-${crypto.randomUUID()}`;
  } catch {
    /* fall through */
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
