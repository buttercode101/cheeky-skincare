import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Cloud,
  Database,
  Eye,
  FlaskConical,
  HeartHandshake,
  Lock,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { PeelSticker } from "@/components/ui";

export const metadata = {
  title: "Privacy, plainly",
  description:
    "Cheeky's plain-language privacy promise: no account, no trackers, on-device photo analysis, and opt-in end-to-end encrypted sync you control.",
};

const FLOW_ROWS: [string, string, string][] = [
  ["Photo check-in & scores", "No", "IndexedDB in this browser (on-device canvas analysis)"],
  ["Routine, logs, moods, profile", "Only if you enable sync", "IndexedDB; optional encrypted snapshot"],
  ["Barcode lookup", "Digits only", "This site's API relay → Open Beauty Facts"],
  ["Product name search", "Search text only", "This site's API relay → Open Beauty Facts"],
  ["Label OCR / barcode camera", "No", "Decoded in your browser; engine files served from this site"],
  ["PDF / CSV / JSON export", "No", "Generated in your browser and saved to your device"],
  ["Optional encrypted sync", "Encrypted blob only", "Private Vercel Blob storage, keyed by a hash of your sync key"],
];

const CARDS = [
  {
    icon: <Camera size={20} />,
    title: "Your face photos",
    tone: "var(--accent)",
    points: [
      "Resized on-device (max 1280px) and compressed to JPEG before saving.",
      "Analysed entirely in your browser on a local canvas. Never uploaded to an AI service, never scanned for identity or face recognition.",
      "Stored in this browser's IndexedDB, along with a small thumbnail used for the timeline.",
      "Deleted whenever you tap delete — or all at once from Settings. If you enable encrypted sync, they're included in the encrypted snapshot.",
    ],
  },
  {
    icon: <Cloud size={20} />,
    title: "Optional encrypted sync",
    tone: "var(--violet)",
    points: [
      "Completely opt-in. Nothing touches a server unless you create a sync key and press Sync now (or turn on auto-sync).",
      "Your key never leaves your device. A 40-character storage ID is derived from it with SHA-256; the data is encrypted with AES-GCM using a key derived via PBKDF2-SHA256 (210,000 iterations).",
      "The server (Vercel Blob) stores an opaque blob: it can see the storage ID, encrypted bytes, byte size and timing. It cannot read your photos, profile, notes, products or routine.",
      "Everyone with the same sync key shares the same snapshot. Use a long, unique passphrase — there is no password reset because nobody at Cheeky ever holds your key.",
    ],
  },
  {
    icon: <FlaskConical size={20} />,
    title: "Product lookups",
    tone: "var(--mint-deep)",
    points: [
      "Scanning a barcode sends only the digits to this site's API route, which asks Open Beauty Facts (an open, community-maintained database). No photo or account info is involved.",
      "Searching by product name sends only that search text to the same open database.",
      "Label OCR (Tesseract.js) and barcode decoding run in your browser. The OCR engine assets are served from this site; your label photo is not uploaded.",
      "Saved products and score calculations stay in your browser unless you enable sync.",
    ],
  },
  {
    icon: <Database size={20} />,
    title: "No accounts, no trackers, no ads",
    tone: "var(--peach)",
    points: [
      "There is no sign-up, no login wall, no email capture and no “continue with Google” button anywhere.",
      "No analytics SDKs, no advertising pixels, no session recording, no fingerprinting. We don't even set a cookie.",
      "Theme and optional sync key live in localStorage because that's the only practical way to remember them on your device.",
      "Fonts are self-hosted by Next.js at build time; the app keeps working offline for core features once loaded.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="pb-8">
      <div className="page-head">
        <p className="kicker">Privacy, plainly</p>
        <h1 className="page-title mt-1.5">
          Your skin. Your data. <span className="gradient-text">Your browser.</span>
        </h1>
        <p className="page-sub">
          Cheeky is built so that the most private version of the product is also the default one. Here&apos;s exactly what lives where, in words that haven&apos;t been near a lawyer.
        </p>
      </div>

      {/* Manifesto */}
      <section className="glass-tint relative overflow-hidden p-6 sm:p-8" data-reveal>
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full opacity-50" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 16%, transparent), transparent 70%)" }} />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full opacity-40" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--ink) 7%, transparent), transparent 70%)" }} />
        <div className="relative max-w-3xl">
          <span className="chip chip-accent">
            <HeartHandshake size={13} /> The Cheeky promise
          </span>
          <h2 className="font-display mt-4 text-[1.9rem] font-semibold leading-[1.12] sm:text-[2.5rem]">
            Skincare apps should be free, private and a little bit <span className="gradient-text">cheeky.</span>
          </h2>
          <p className="muted mt-4 max-w-2xl text-[0.98rem] leading-relaxed">
            We&apos;re tired of apps that ask for your email before showing a single ingredient, lock your own progress photos behind a &ldquo;premium&rdquo; tier, or sell your insecurities back to you as a serum. So Cheeky has no account, no paywall and no business model that needs your data. It&apos;s a tool that works for you, on your device, for as long as this website exists. Export your data any time and walk away — genuinely, no hard feelings.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <PeelSticker>Still free. Always.</PeelSticker>
            <Link href="/settings" className="btn btn-sm">
              <ShieldCheck size={15} /> Data controls in Settings
            </Link>
            <Link href="/progress" className="btn btn-ghost btn-sm">
              Export my data <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Detail cards */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {CARDS.map((card) => (
          <section key={card.title} className="glass card-pad" data-reveal>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "color-mix(in srgb, " + card.tone + " 16%, transparent)", color: card.tone }}>
                {card.icon}
              </span>
              <h2 className="font-display text-[1.3rem] font-semibold">{card.title}</h2>
            </div>
            <ul className="mt-3.5 space-y-2.5">
              {card.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-[0.84rem] leading-relaxed">
                  <span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: card.tone }} />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Data flow table */}
      <section className="glass card-pad mt-5" data-reveal>
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-2xl" style={{ background: "var(--chip)" }}>
            <Eye size={19} style={{ color: "var(--lemon)" }} />
          </span>
          <div>
            <p className="kicker">The whole architecture</p>
            <h2 className="font-display text-[1.3rem] font-semibold leading-tight">What goes where, in one table</h2>
          </div>
        </div>
        <div className="mt-4 space-y-2 sm:hidden">
          {FLOW_ROWS.map(([action, leaves, ends]) => (
            <div key={action} className="rounded-2xl px-3.5 py-3" style={{ background: "var(--chip)", border: "1px solid var(--line)" }}>
              <p className="text-[0.9rem] font-semibold leading-snug">{action}</p>
              <p className="mt-1.5 flex items-start gap-1.5 text-[0.8rem] leading-snug" style={{ color: leaves === "No" ? "var(--mint-deep)" : "var(--ink-soft)" }}>
                {leaves === "No" ? <WifiOff size={13} className="mt-0.5 flex-none" /> : <Lock size={13} className="mt-0.5 flex-none" />}
                <span>
                  <span className="muted">Leaves your device: </span>
                  {leaves}
                </span>
              </p>
              <p className="muted mt-1.5 text-[0.8rem] leading-relaxed">{ends}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[560px] border-collapse text-left text-[0.84rem]">
            <thead>
              <tr style={{ color: "var(--muted)" }}>
                <th className="pb-2 pr-4 font-semibold">Action</th>
                <th className="pb-2 pr-4 font-semibold">Leaves your device?</th>
                <th className="pb-2 font-semibold">Where it ends up</th>
              </tr>
            </thead>
            <tbody>
              {FLOW_ROWS.map((row) => (
                <tr key={row[0]} style={{ borderTop: "1px solid var(--line)" }}>
                  <td className="py-2.5 pr-4 font-semibold">{row[0]}</td>
                  <td className="py-2.5 pr-4" style={{ color: row[1] === "No" ? "var(--mint-deep)" : "var(--ink-soft)" }}>
                    {row[1] === "No" ? (
                      <span className="inline-flex items-center gap-1.5"><WifiOff size={13} /> {row[1]}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5"><Lock size={13} /> {row[1]}</span>
                    )}
                  </td>
                  <td className="muted py-2.5">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Limits + honest notes */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="glass card-pad" data-reveal>
          <h2 className="font-display flex items-center gap-2 text-[1.2rem] font-semibold">
            <Sparkles size={18} style={{ color: "var(--accent)" }} /> The honest fine print
          </h2>
          <ul className="mt-3 space-y-2.5 text-[0.84rem] leading-relaxed">
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--accent)" }} /> <span><strong>Hosting logs.</strong> Like almost every website, the hosting provider (Vercel) automatically logs basic request data such as IP address, browser type and timestamp for security and reliability. We don&apos;t add analytics or try to connect those logs to your skin data.</span></li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--accent)" }} /> <span><strong>Storage is per-browser.</strong> Clearing site data, using a different browser or private mode means a fresh start. Export a backup or use sync if that matters.</span></li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--accent)" }} /> <span><strong>Open Beauty Facts</strong> is a third-party open database; a lookup request goes from our server to theirs, so they see our server&apos;s request (including the barcode or search term), not your identity or IP.</span></li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--accent)" }} /> <span><strong>Not medicine.</strong> Visual scores and ingredient flags are educational estimates, not a diagnosis or prescription. See a professional for persistent concerns.</span></li>
          </ul>
        </section>
        <section className="glass card-pad" data-reveal>
          <h2 className="font-display flex items-center gap-2 text-[1.2rem] font-semibold">
            <Database size={18} style={{ color: "var(--violet)" }} /> Your controls
          </h2>
          <ul className="mt-3 space-y-2.5 text-[0.84rem] leading-relaxed">
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--violet)" }} /> <span><strong>See it:</strong> every check-in and note is visible in Progress; everything goes out in a plain JSON backup.</span></li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--violet)" }} /> <span><strong>Move it:</strong> download PDF, CSV or JSON from Progress; restore a backup on any device.</span></li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--violet)" }} /> <span><strong>Delete it:</strong> remove photos individually, or erase everything local from Settings. Removing your sync key stops this device using cloud sync.</span></li>
            <li className="flex gap-2.5"><span className="mt-[8px] h-1.5 w-1.5 flex-none rounded-full" style={{ background: "var(--violet)" }} /> <span><strong>Kill it entirely:</strong> clear this site&apos;s data in your browser and it&apos;s gone from your device — no account to close, no “are you sure?” retention emails.</span></li>
          </ul>
          <Link href="/settings" className="btn btn-primary mt-4">
            Open data controls <ArrowRight size={15} />
          </Link>
        </section>
      </div>

      <p className="faint mx-auto mt-6 max-w-2xl text-center text-[0.78rem] leading-relaxed">
        Cheeky is an open-source project. If any of this ever changes, it&apos;ll be in the changelog, in plain sight — not buried in a terms-of-service update nobody reads.
      </p>
    </div>
  );
}
