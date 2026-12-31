"use client";

import React, { useEffect, useState } from "react";
import { Check, Sparkles, UserRound } from "lucide-react";
import { Sheet, InlineError } from "./ui";
import { useApp } from "./AppProvider";
import { CONCERNS, SKIN_TYPES, type ConcernKey, type SkinType } from "@/lib/types";

const SKIN_LABELS: Record<SkinType, { label: string; blurb: string }> = {
  dry: { label: "Dry", blurb: "Tight, flaky, thirsty" },
  oily: { label: "Oily", blurb: "Shiny by lunchtime" },
  combination: { label: "Combination", blurb: "Oily T-zone, dry cheeks" },
  normal: { label: "Normal", blurb: "Pretty chill, thanks" },
  sensitive: { label: "Sensitive", blurb: "Reacts easily, hates drama" },
  unsure: { label: "Not sure", blurb: "Same, honestly" },
};

export default function ProfileSheet({
  open,
  onClose,
  firstRun = false,
}: {
  open: boolean;
  onClose: () => void;
  firstRun?: boolean;
}) {
  const { profile, updateProfile, toast } = useApp();
  const [name, setName] = useState(profile.name);
  const [skinType, setSkinType] = useState<SkinType | "">(profile.skinType);
  const [concerns, setConcerns] = useState<ConcernKey[]>(profile.concerns);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setSkinType(profile.skinType);
      setConcerns(profile.concerns);
      setError(null);
    }
  }, [open, profile]);

  const toggleConcern = (key: ConcernKey) => {
    setConcerns((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateProfile({ name: name.trim().slice(0, 40), skinType, concerns });
      toast(firstRun ? "Lovely. Your routine and product picks just got smarter." : "Profile saved on this device.", "success");
      onClose();
    } catch {
      setError("We couldn't save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={firstRun ? "Make it yours" : "Your skin profile"}
      subtitle="Everything here is optional and lives only on this device. It helps tailor ingredient flags — we never sell it, share it, or ask you to log in."
    >
      <div className="space-y-5">
        <div>
          <label className="label" htmlFor="profile-name">
            What should we call you?
          </label>
          <div className="relative">
            <UserRound size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: "var(--faint)" }} />
            <input
              id="profile-name"
              className="input pl-10"
              placeholder="First name or a nickname (optional)"
              value={name}
              maxLength={40}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <div>
          <span className="label">How does your skin usually behave?</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SKIN_TYPES.map((t) => {
              const active = skinType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSkinType(active ? "" : t)}
                  aria-pressed={active}
                  className="rounded-2xl px-3.5 py-3 text-left transition-all active:scale-[0.97]"
                  style={{
                    background: active ? "linear-gradient(140deg, color-mix(in srgb, var(--accent) 32%, transparent), color-mix(in srgb, var(--violet) 24%, transparent))" : "var(--chip)",
                    border: `1px solid ${active ? "color-mix(in srgb, var(--accent) 55%, transparent)" : "var(--chip-border)"}`,
                  }}
                >
                  <span className="flex items-center justify-between gap-1 text-[0.88rem] font-semibold">
                    {SKIN_LABELS[t].label}
                    {active && <Check size={14} />}
                  </span>
                  <span className="muted mt-0.5 block text-[0.7rem] leading-snug">{SKIN_LABELS[t].blurb}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="label">What are you working on? (pick any)</span>
          <div className="flex flex-wrap gap-2">
            {CONCERNS.map((c) => {
              const active = concerns.includes(c.key);
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => toggleConcern(c.key)}
                  aria-pressed={active}
                  className="chip transition-all active:scale-95"
                  style={
                    active
                      ? { background: "var(--ink)", color: "var(--bg)", borderColor: "transparent" }
                      : undefined
                  }
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                  {c.key === "pigmentation" ? "Dark spots" : c.key === "breakouts" ? "Breakouts" : c.key === "redness" ? "Redness" : c.key === "texture" ? "Texture" : c.key === "pores" ? "Pores" : "Glow"}
                  {active && <Check size={12} strokeWidth={3} />}
                </button>
              );
            })}
          </div>
          <p className="faint mt-2 text-[0.75rem] leading-relaxed">
            These guide product warnings (think: fragrance flags for sensitive skin) and help us nudge the right steps. You can change them anytime.
          </p>
        </div>

        {error && <InlineError>{error}</InlineError>}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="faint inline-flex items-center gap-1.5 text-[0.72rem]">
            <Sparkles size={13} /> No account. No email. No nonsense.
          </span>
          <div className="flex gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              {firstRun || !profile.updatedAt ? "Skip for now" : "Cancel"}
            </button>
            <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save profile"}
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
