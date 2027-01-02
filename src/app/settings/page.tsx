"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Check,
  ChevronRight,
  Cloud,
  CloudOff,
  Database,
  Download,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  Lock,
  Monitor,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserRound,
} from "lucide-react";
import { useApp } from "@/components/AppProvider";
import ProfileSheet from "@/components/ProfileSheet";
import { InlineError, Notice, SectionTitle, Skeleton } from "@/components/ui";
import { estimateStorage, requestPersistence, exportAll, importReportWarning } from "@/lib/db";
import { keyStrength } from "@/lib/sync";
import { buildBackup, downloadText, validateEnvelope } from "@/lib/export";
import { formatTime, todayKey } from "@/lib/format";
import { formatBytes } from "@/lib/image";
import type { SyncEnvelope, ThemePref } from "@/lib/types";

export default function SettingsPage() {
  const app = useApp();
  const {
    ready,
    profile,
    photos,
    products,
    steps,
    logs,
    feelings,
    theme,
    setTheme,
    wipeAll,
    refresh,
    syncStatus,
    setSyncKey,
    clearSyncKey,
    setSyncRemember,
    setSyncAuto,
    runSync,
    replaceFromEnvelope,
    toast,
  } = app;

  const [profileOpen, setProfileOpen] = useState(false);
  const [keyInput, setKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [confirmForget, setConfirmForget] = useState(false);
  const [rememberKey, setRememberKey] = useState(false);
  const [storage, setStorage] = useState<{ usage: number; quota: number; persisted: boolean } | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [persistBusy, setPersistBusy] = useState(false);
  const [resetStep, setResetStep] = useState(0);
  const [resetBusy, setResetBusy] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const loadStorage = useCallback(async () => {
    try {
      const s = await estimateStorage();
      setStorage(s);
      setStorageError(null);
    } catch {
      setStorageError("Your browser wouldn't share storage estimates. Everything still works.");
    }
  }, []);

  useEffect(() => {
    if (ready) void loadStorage();
  }, [ready, photos.length, products.length, steps.length, loadStorage]);

  if (!ready) {
    return (
      <div className="pb-6" aria-busy="true">
        <div className="page-head space-y-3">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-11 w-56" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-[150px] w-full !rounded-[28px]" />
            <Skeleton className="h-[320px] w-full !rounded-[28px]" />
          </div>
          <div className="space-y-4 lg:col-span-4">
            <Skeleton className="h-[200px] w-full !rounded-[28px]" />
            <Skeleton className="h-[180px] w-full !rounded-[28px]" />
          </div>
        </div>
      </div>
    );
  }

  const strength = keyStrength(keyInput);

  const enableSync = () => {
    setKeyError(null);
    if (keyInput.trim().length < 8) {
      setKeyError("Use at least 8 characters. Longer is much safer — this key is the only way to decrypt your synced data.");
      return;
    }
    setSyncKey(keyInput.trim(), rememberKey);
    setKeyInput("");
    setShowKey(false);
    toast(
      rememberKey
        ? "Sync key saved in this browser only. Hit “Sync now” to push or pull."
        : "Sync key active for this session only — it clears on reload. Hit “Sync now” to push or pull.",
      "success",
    );
  };

  const doSync = async () => {
    const res = await runSync();
    if (res.ok) toast(res.message, "success");
    else toast(res.message, "error");
  };

  const forgetKey = () => {
    if (!confirmForget) {
      setConfirmForget(true);
      return;
    }
    clearSyncKey();
    setConfirmForget(false);
    toast("Sync key removed from this device. Your encrypted snapshot stays on the server until overwritten.", "default");
  };

  const doPersist = async () => {
    setPersistBusy(true);
    try {
      const ok = await requestPersistence();
      toast(ok ? "Your browser agreed to keep this data around. Nice." : "Browser declined persistent storage — keep exporting backups to be safe.", ok ? "success" : "default");
      await loadStorage();
    } finally {
      setPersistBusy(false);
    }
  };

  const doBackup = async () => {
    setBackupBusy(true);
    try {
      const env = await exportAll();
      const backup = buildBackup(
        { profile, photos, products, steps, logs, feelings: Object.values(feelings), exportedAt: Date.now() },
        env.blobs,
      );
      downloadText(JSON.stringify(backup, null, 2), `cheeky-backup-${todayKey()}.json`, "application/json");
      toast("Full backup downloaded — photos included.", "success");
    } catch {
      toast("We couldn't create the backup. Try again.", "error");
    } finally {
      setBackupBusy(false);
    }
  };

  const onImportFile = async (file: File | null | undefined) => {
    setImportError(null);
    if (!file) return;
    try {
      if (file.size > 120 * 1024 * 1024) throw new Error("That file is over 120 MB — too big to import safely in a browser.");
      const text = await file.text();
      let raw: unknown;
      try {
        raw = JSON.parse(text);
      } catch {
        throw new Error("That file isn't valid JSON. Pick a Cheeky backup (.json).");
      }
      const env: SyncEnvelope = validateEnvelope(raw);
      const { report } = await replaceFromEnvelope(env, "merge");
      toast(`Backup merged — ${env.photos.length} check-in${env.photos.length === 1 ? "" : "s"} and ${env.steps.length} routine step${env.steps.length === 1 ? "" : "s"} considered.`, "success");
      const warning = importReportWarning(report);
      if (warning) toast(warning, "default");
      await refresh();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Couldn't read that backup file.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  const doReset = async () => {
    if (resetStep === 0) {
      setResetStep(1);
      return;
    }
    setResetBusy(true);
    try {
      await wipeAll();
      setResetStep(0);
      toast("All local data erased. Sync key kept — remove it below if you want a clean slate.", "default");
      await loadStorage();
    } catch {
      toast("Couldn't wipe everything. Nothing was half-deleted — try again.", "error");
    } finally {
      setResetBusy(false);
    }
  };

  const localItemCount = photos.length + products.length + steps.length + Object.keys(logs).length + Object.keys(feelings).length;
  const usagePct = storage && storage.quota > 0 ? Math.min(100, Math.round((storage.usage / storage.quota) * 100)) : 0;

  return (
    <div className="pb-6">
      <ProfileSheet open={profileOpen} onClose={() => setProfileOpen(false)} />

      <div className="page-head">
        <p className="kicker">Settings</p>
        <h1 className="page-title mt-1.5">
          Your device, <span className="gradient-text">your rules.</span>
        </h1>
        <p className="page-sub">
          No account to manage, no password reset emails, no “verify your identity” maze. Just your profile, appearance, an optional encrypted sync key, and honest data controls.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* ── Main column ─────────────────────────────────────────────── */}
        <div className="space-y-4 lg:col-span-8">
          {/* Profile */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle
              title="Skin profile"
              sub="Optional, stored only on this device. It tailors ingredient flags and templates."
              action={
                <button type="button" className="btn btn-sm" onClick={() => setProfileOpen(true)}>
                  <UserRound size={15} /> Edit
                </button>
              }
            />
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip">
                <UserRound size={13} /> {profile.name?.trim() || "No name"}
              </span>
              <span className="chip">
                Skin type: <strong>{profile.skinType || "not set"}</strong>
              </span>
              {profile.concerns.length === 0 ? (
                <span className="chip">No focus areas selected</span>
              ) : (
                profile.concerns.map((c) => (
                  <span key={c} className="chip capitalize">
                    {c === "pigmentation" ? "Dark spots" : c === "breakouts" ? "Breakouts" : c}
                  </span>
                ))
              )}
            </div>
            <p className="faint mt-3 text-[0.78rem] leading-relaxed">
              Not sure about your skin type? Skip it. Cheeky works fine without a profile — the flags just get a little more generic.
            </p>
          </section>

          {/* Appearance */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle title="Appearance" sub="Dark is the default because it's easier on the eyes at 11pm when you remember your routine." />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Theme">
              {(
                [
                  { id: "dark" as ThemePref, label: "Dark", sub: "Midnight glass", icon: <Moon size={18} /> },
                  { id: "light" as ThemePref, label: "Light", sub: "Sunlit glass", icon: <Sun size={18} /> },
                  { id: "system" as ThemePref, label: "System", sub: "Follow my device", icon: <Monitor size={18} /> },
                ]
              ).map((t) => {
                const active = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTheme(t.id)}
                    className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-all active:scale-[0.98]"
                    style={{
                      background: active ? "color-mix(in srgb, var(--accent) 14%, transparent)" : "var(--chip)",
                      border: `1px solid ${active ? "color-mix(in srgb, var(--accent) 55%, transparent)" : "var(--chip-border)"}`,
                    }}
                  >
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-xl" style={{ background: "var(--glass-soft)", border: "1px solid var(--chip-border)" }}>
                      {t.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.9rem] font-bold">{t.label}</span>
                      <span className="muted block text-[0.72rem]">{t.sub}</span>
                    </span>
                    {active && <Check size={16} strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Sync */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle
              title={
                <span className="inline-flex items-center gap-2">
                  <Cloud size={20} style={{ color: "var(--violet)" }} /> Optional encrypted sync
                </span>
              }
              sub="For moving your data between devices. Not required for anything else."
              action={
                syncStatus.configured ? (
                  <span className="chip" style={{ background: "color-mix(in srgb, var(--mint) 16%, transparent)", borderColor: "color-mix(in srgb, var(--mint) 34%, transparent)" }}>
                    <span className="h-2 w-2 rounded-full" style={{ background: "var(--mint-deep)" }} /> Sync on
                  </span>
                ) : (
                  <span className="chip">
                    <CloudOff size={13} /> Off
                  </span>
                )
              }
            />

            {!syncStatus.configured ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[
                    { n: "1", t: "Invent a sync key", d: "A long passphrase. Not your email, not a password you use anywhere else. It never leaves this device." },
                    { n: "2", t: "We encrypt everything", d: "Your snapshot is locked with AES-GCM on your device before upload. The server stores unreadable scrambled bytes." },
                    { n: "3", t: "Type the same key elsewhere", d: "On another device, enter the same key and hit Sync. Both sides merge by newest record, deletions included." },
                  ].map((s) => (
                    <div key={s.n} className="glass-flat p-3.5">
                      <span className="grid h-7 w-7 place-items-center rounded-full text-[0.78rem] font-bold" style={{ background: "var(--ink)", color: "var(--bg)" }}>{s.n}</span>
                      <p className="mt-2 text-[0.84rem] font-bold leading-snug">{s.t}</p>
                      <p className="muted mt-1 text-[0.78rem] leading-relaxed">{s.d}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="label" htmlFor="sync-key-input">Your sync key</label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <KeyRound size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
                      <input
                        id="sync-key-input"
                        className="input !pl-10 !pr-11"
                        type={showKey ? "text" : "password"}
                        autoComplete="new-password"
                        spellCheck={false}
                        placeholder="e.g. velvet-orbit-42"
                        value={keyInput}
                        onChange={(e) => {
                          setKeyInput(e.target.value);
                          setKeyError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            enableSync();
                          }
                        }}
                        aria-describedby="sync-key-help"
                      />
                      <button
                        type="button"
                        className="sync-eye"
                        onClick={() => setShowKey((v) => !v)}
                        aria-label={showKey ? "Hide sync key" : "Show sync key"}
                      >
                        {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    <button type="button" className="btn btn-primary" onClick={enableSync}>
                      <Lock size={16} /> Use this key
                    </button>
                  </div>
                  {keyInput.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex flex-1 gap-1">
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            className="h-1.5 flex-1 rounded-full transition-colors"
                            style={{ background: i < strength.score ? (strength.score === 3 ? "var(--mint-deep)" : strength.score === 2 ? "var(--warn)" : "var(--danger)") : "var(--track)" }}
                          />
                        ))}
                      </div>
                      <span className="text-[0.72rem] font-semibold" style={{ color: strength.score === 3 ? "var(--mint-deep)" : strength.score === 2 ? "var(--warn)" : "var(--danger)" }}>
                        {strength.label}
                      </span>
                    </div>
                  )}
                  {keyError && (
                    <div className="mt-2">
                      <InlineError>{keyError}</InlineError>
                    </div>
                  )}
                  <label className="btn btn-sm mt-3 cursor-pointer select-none" title="Keep the sync key in this browser's local storage so you don't have to re-enter it after a reload">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={rememberKey}
                      onChange={(e) => setRememberKey(e.target.checked)}
                    />
                    <span className="switch" data-on={rememberKey} aria-hidden><span /></span>
                    Remember key on this device
                  </label>
                  <p id="sync-key-help" className="faint mt-2 text-[0.78rem] leading-relaxed">
                    By default the key lives in memory for this session only and clears on reload — you re-enter it when you want to sync. Turn on <strong>Remember key on this device</strong> to keep it in this browser&apos;s local storage. It is never sent to our server. <strong>There is no “forgot key” recovery</strong> because we never have it. Lose the key, lose the synced copy (your local data is untouched). Use 4+ random words, or a password manager.
                  </p>
                </div>

                <div className="mt-4">
                  <Notice tone="info">
                    <strong>What the server can see:</strong> an opaque 40-character storage ID derived from your key, the encrypted blob, its size and rough timestamps. Not your photos, name, products, routine or notes. <Link href="/privacy" className="inline-link font-bold underline decoration-dotted underline-offset-2">Read the full privacy note</Link>.
                  </Notice>
                </div>
              </>
            ) : (
              <>
                <div className="glass-flat flex flex-wrap items-center gap-3 p-3.5">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--mint) 18%, transparent)", color: "var(--mint-deep)" }}>
                    <ShieldCheck size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.9rem] font-bold">Sync key is active on this device</p>
                    <p className="muted text-[0.78rem] leading-snug">
                      Device fingerprint <span className="font-mono font-semibold" style={{ color: "var(--ink)" }}>{syncStatus.fingerprint || "…"}</span> — compare this on your other device to confirm the same key was typed.
                      {syncStatus.remembered ? " Key remembered in this browser." : " Key kept in memory for this session only — re-enter it after a reload."}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-primary" onClick={doSync} disabled={syncStatus.busy}>
                    {syncStatus.busy ? <RefreshCw size={16} className="animate-spin" /> : <Cloud size={16} />}
                    {syncStatus.busy ? "Syncing…" : "Sync now"}
                  </button>
                  <label className="btn cursor-pointer select-none" title="Keep the sync key in this browser's local storage so you don't have to re-enter it after a reload">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={syncStatus.remembered}
                      onChange={(e) => setSyncRemember(e.target.checked)}
                    />
                    <span className="switch" data-on={syncStatus.remembered} aria-hidden><span /></span>
                    Remember key on this device
                  </label>
                  <label className="btn cursor-pointer select-none" title="Automatically push changes a couple of seconds after you make them">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={syncStatus.auto}
                      onChange={(e) => setSyncAuto(e.target.checked)}
                    />
                    <span className="switch" data-on={syncStatus.auto} aria-hidden><span /></span>
                    Auto-sync after changes
                  </label>
                  <button
                    type="button"
                    className={`btn btn-ghost btn-danger ml-auto ${confirmForget ? "!bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] !font-bold" : ""}`}
                    onClick={forgetKey}
                  >
                    <Trash2 size={15} /> {confirmForget ? "Tap again to remove key" : "Forget key"}
                  </button>
                </div>

                {(syncStatus.message || syncStatus.lastSync) && (
                  <div
                    className="mt-3 flex items-start gap-2.5 rounded-2xl px-3.5 py-3 text-[0.84rem] leading-relaxed"
                    style={{
                      background: syncStatus.error ? "color-mix(in srgb, var(--danger) 10%, transparent)" : "color-mix(in srgb, var(--mint) 10%, transparent)",
                      border: `1px solid ${syncStatus.error ? "color-mix(in srgb, var(--danger) 28%, transparent)" : "color-mix(in srgb, var(--mint) 26%, transparent)"}`,
                    }}
                  >
                    {syncStatus.error ? <CloudOff size={16} className="mt-0.5 flex-none" style={{ color: "var(--danger)" }} /> : <Check size={16} className="mt-0.5 flex-none" style={{ color: "var(--mint-deep)" }} />}
                    <div>
                      {syncStatus.message && <p>{syncStatus.message}</p>}
                      {syncStatus.lastSync && <p className="faint mt-0.5 text-[0.72rem]">Last successful sync: {formatTime(syncStatus.lastSync)}</p>}
                    </div>
                  </div>
                )}

                <p className="faint mt-3 text-[0.78rem] leading-relaxed">
                  Everyone with this key shares the same encrypted snapshot, so only use it with your own devices. Synced snapshots are capped around 4 MB — plenty for text and small data, but a big library of full-size photos may hit the limit. Keep exporting JSON backups for those. Deletions sync via tombstones; a device that was offline for a long time still merges cleanly by newest record. If two devices push at once, the writes are atomic: one wins and the other re-merges and retries, so nothing is silently overwritten.
                </p>
                <div className="mt-3">
                  <Notice tone="tip">
                    Working offline on another device? Go to <Link href="/progress" className="font-bold underline decoration-dotted underline-offset-2">Progress → Take it with you</Link> to export a full JSON backup (photos included) and import it there — no server involved.
                  </Notice>
                </div>
              </>
            )}
          </section>

          {/* Danger zone */}
          <section className="glass card-pad" data-reveal style={{ borderColor: resetStep > 0 ? "color-mix(in srgb, var(--danger) 45%, transparent)" : undefined }}>
            <SectionTitle
              title={<span className="inline-flex items-center gap-2"><Trash2 size={19} style={{ color: "var(--danger)" }} /> Erase local data</span>}
              sub="Deletes your photos, products, routine, logs, moods and profile from this browser. Irreversible — export a backup first if you might want it back."
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={`btn btn-danger ${resetStep > 0 ? "!bg-[color-mix(in_srgb,var(--danger)_16%,transparent)]" : "btn-ghost"}`}
                onClick={doReset}
                disabled={resetBusy}
              >
                <Trash2 size={16} />
                {resetBusy ? "Erasing…" : resetStep === 0 ? "Erase all local data" : "Tap again to erase everything"}
              </button>
              {resetStep > 0 && (
                <button type="button" className="btn btn-ghost" onClick={() => setResetStep(0)} disabled={resetBusy}>
                  Cancel
                </button>
              )}
            </div>
            <p className="faint mt-2 text-[0.72rem] leading-relaxed">
              The sync key stays in this tab (and in this browser only if you chose “Remember key on this device”) unless you press “Forget key” above; the encrypted snapshot on the server is not deleted by this button.
            </p>
          </section>
        </div>

        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <aside className="space-y-4 lg:col-span-4">
          {/* Storage */}
          <section className="glass-tint p-5" data-reveal>
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
                <HardDrive size={19} style={{ color: "var(--accent)" }} />
              </span>
              <div>
                <p className="kicker">On this device</p>
                <h2 className="font-display text-[1.2rem] font-semibold leading-tight">Storage</h2>
              </div>
            </div>
            {storageError ? (
              <p className="muted mt-3 text-[0.84rem] leading-relaxed">{storageError}</p>
            ) : storage ? (
              <>
                <div className="mt-3.5 flex items-baseline justify-between gap-2">
                  <span className="font-display tnum text-[1.6rem] font-semibold leading-none">{formatBytes(storage.usage)}</span>
                  <span className="muted text-[0.78rem]">of ~{formatBytes(storage.quota)} available</span>
                </div>
                <div className="mt-2 meter">
                  <span style={{ width: `${Math.max(2, usagePct)}%`, background: usagePct > 85 ? "var(--danger)" : "var(--accent)" }} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[0.78rem]">
                  <span className="muted">Check-ins</span><span className="tnum text-right font-semibold">{photos.length}</span>
                  <span className="muted">Shelf products</span><span className="tnum text-right font-semibold">{products.length}</span>
                  <span className="muted">Routine steps</span><span className="tnum text-right font-semibold">{steps.length}</span>
                  <span className="muted">Mood / log days</span><span className="tnum text-right font-semibold">{Object.keys(feelings).length + Object.keys(logs).length}</span>
                </div>
                <div className="mt-3.5 flex items-center gap-2 rounded-2xl px-3 py-2.5" style={{ background: "var(--chip)" }}>
                  <span className="grid h-5 w-5 flex-none place-items-center rounded-full" style={{ background: storage.persisted ? "color-mix(in srgb, var(--mint) 30%, transparent)" : "var(--track)", color: storage.persisted ? "var(--mint-deep)" : "var(--faint)" }}>
                    {storage.persisted ? <Check size={12} strokeWidth={3.2} /> : <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--faint)" }} />}
                  </span>
                  <p className="flex-1 text-[0.78rem] leading-snug">
                    {storage.persisted ? "Persistent storage granted — your browser won't auto-evict this data." : "Best-effort storage. The browser may clear data if space runs very low."}
                  </p>
                </div>
                {!storage.persisted && (
                  <button type="button" className="btn btn-sm mt-2.5 w-full" onClick={doPersist} disabled={persistBusy}>
                    <Database size={15} /> {persistBusy ? "Asking your browser…" : "Ask for persistent storage"}
                  </button>
                )}
              </>
            ) : (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-2 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            )}
            <div className="mt-3 flex items-center justify-between gap-2 border-t pt-3 text-[0.78rem]" style={{ borderColor: "var(--line)" }}>
              <span className="muted">{localItemCount} local item{localItemCount === 1 ? "" : "s"} · IndexedDB</span>
              <span className="inline-flex items-center gap-1 font-semibold"><ShieldCheck size={13} style={{ color: "var(--mint-deep)" }} /> No upload</span>
            </div>
          </section>

          {/* Backup */}
          <section className="glass card-pad" data-reveal>
            <SectionTitle title="Backup & restore" sub="Your data shouldn't be trapped. Ever." />
            <div className="space-y-2">
              <button type="button" className="link-row w-full text-left" onClick={doBackup} disabled={backupBusy}>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--accent) 18%, transparent)", color: "var(--accent-deep)" }}>
                  {backupBusy ? <RefreshCw size={18} className="animate-spin" /> : <Download size={18} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-bold">{backupBusy ? "Packing your photos…" : "Download full backup (JSON)"}</span>
                  <span className="muted block text-[0.78rem] leading-snug">Everything, photos included. Works with or without sync.</span>
                </span>
              </button>
              <button type="button" className="link-row w-full text-left" onClick={() => importRef.current?.click()}>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--mint) 18%, transparent)", color: "var(--mint-deep)" }}>
                  <Upload size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9rem] font-bold">Import a backup (merge)</span>
                  <span className="muted block text-[0.78rem] leading-snug">Adds records from the file; newest wins. Your current data stays.</span>
                </span>
              </button>
              <input ref={importRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Choose a Cheeky backup file to import" onChange={(e) => onImportFile(e.target.files?.[0])} />
            </div>
            {importError && (
              <div className="mt-3">
                <InlineError>{importError}</InlineError>
              </div>
            )}
            <Link href="/progress" className="btn btn-ghost btn-sm mt-3">
              Reports (PDF / CSV) <ArrowRight size={14} />
            </Link>
          </section>

          {/* Reminders shortcut */}
          <section className="glass card-pad" data-reveal>
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, var(--lemon) 22%, transparent)", color: "var(--warn)" }}>
                <BellRing size={19} />
              </span>
              <div>
                <h2 className="font-display text-[1.05rem] font-semibold leading-tight">Reminders & calendar file</h2>
                <p className="muted mt-1 text-[0.8rem] leading-relaxed">
                  Nothing pings you from a server here. Grab a recurring .ics for your calendar, or turn on gentle in-tab nudges.
                </p>
                <Link href="/routine" className="btn btn-sm mt-2.5">
                  Reminder options <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </section>

          {/* Privacy */}
          <section className="glass-tint p-5" data-reveal>
            <div className="flex items-center gap-2.5">
              <Sparkles size={19} style={{ color: "var(--accent)" }} />
              <h2 className="font-display text-[1.2rem] font-semibold">The short version</h2>
            </div>
            <ul className="mt-3 space-y-2.5 text-[0.84rem] leading-relaxed">
              <li className="flex gap-2.5"><Check size={15} className="mt-1 flex-none" style={{ color: "var(--mint-deep)" }} /> <span>No account, no email, no ads, no analytics scripts, no third-party trackers.</span></li>
              <li className="flex gap-2.5"><Check size={15} className="mt-1 flex-none" style={{ color: "var(--mint-deep)" }} /> <span>Photos are analysed on-device and saved in your browser&apos;s IndexedDB.</span></li>
              <li className="flex gap-2.5"><Check size={15} className="mt-1 flex-none" style={{ color: "var(--mint-deep)" }} /> <span>Barcode and product-name lookups hit Open Beauty Facts via our tiny relay — only those digits or words leave your device.</span></li>
              <li className="flex gap-2.5"><Check size={15} className="mt-1 flex-none" style={{ color: "var(--mint-deep)" }} /> <span>Sync is opt-in, end-to-end encrypted with a key only you know.</span></li>
            </ul>
            <Link href="/privacy" className="btn btn-sm mt-3.5">
              Read the privacy promise <ArrowRight size={14} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
