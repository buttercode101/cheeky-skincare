# Cheeky · Skincare, clearly free.

**A 100% free-forever, no-forced-login, local-first skincare companion.**  
AI-assisted photo check-ins, honest ingredient scanning, a routine that actually fits your life, and exports that are really yours. No account. No paywall. No "premium glow" held hostage.

> Live app: [cheeky-skincare.vercel.app](https://cheeky-skincare.vercel.app)  
> Research: [docs/RESEARCH.md](docs/RESEARCH.md)

---

## Why this exists

We studied the AI skincare category — Lovi, Skin Bliss, Skan, OnSkin, SkinSort, FeelinMySkin, Think Dirty, Yuka, INKEEDecoder, SkinVision, Curology and others. The same story kept showing up:

- A quiz funnel, a weekly/annual subscription, and a paywall in front of *your own* skin results.
- Great single-purpose tools (Yuka scans; INKEEDecoder explains; FeelinMySkin tracks) that almost never live together.
- Accounts demanded before you can save a single photo.

Lovi is the closest all-in-one — and its own Play Store reviews complain about paid users being locked out, misleading quiz copy and no way to build a routine from products they already own. The full teardown (pricing, ratings, flow friction, retention drivers, sources) is in **[docs/RESEARCH.md](docs/RESEARCH.md)**.

**The gap:** combine photo progress tracking + honest ingredient checking + a daily routine tracker + real exports in one place that is completely free, needs no account, and works offline.

**The wager:** generosity is the growth loop. Free is the brand. Your data stays on your device unless *you* choose to sync it.

---

## Screenshots

| Today (dark) | On-device skin check-in | Progress timeline & compare |
|---|---|---|
| ![Home](docs/screenshots/home-mobile-dark.jpg) | ![Scan result](docs/screenshots/scan-result-mobile-dark.jpg) | ![Progress](docs/screenshots/progress-mobile-dark.jpg) |

| Routine tracker | Shelf & scanner | Light mode |
|---|---|---|
| ![Routine](docs/screenshots/routine-mobile-dark.jpg) | ![Shelf](docs/screenshots/shelf-mobile-dark.jpg) | ![Home light](docs/screenshots/home-mobile-light.jpg) |

| Desktop home |
|---|
| ![Desktop home](docs/screenshots/home-desktop-dark.jpg) |

---

## What it does

| Area | What you get |
|---|---|
| **Today** (`/`) | Greeting + one-screen status: today's checklist snapshot, latest visual estimate, streak, quick actions, peel-to-reveal "Still free" sticker, first-run onboarding that never blocks the app. |
| **Skin check-ins** (`/scan`) | Upload/capture a photo → **on-device visual analysis** (glow, calm/redness, even tone, smoothness, refined pores, clear spots) with a 0–100 score, lighting/confidence warnings, notes and a private-by-default toggle. 7-day trend and before/after compare. |
| **Progress** (`/progress`) | Timeline of every check-in, draggable **before/after slider**, trend chart per concern, **consistency heatmap**, milestones, mood + feeling log. |
| **Exports** (`/progress`) | **PDF** progress report (built locally with jsPDF), **CSV** daily log + product shelf, **JSON** full backup **including photos**. Restore by merging or replacing on any device — no account. |
| **Products** (`/products`) | Your shelf, searchable offline starter catalogue (12 curated products), full ingredient breakdown, safety score with reasons, irritant/active flags, active-family clash notes, "better swaps" suggestions. |
| **Scanner** (`/products/scan`) | Three ways in: **barcode** (native `BarcodeDetector`, lazy `@zxing/browser` fallback), **photo of the label** (self-hosted Tesseract.js OCR, ~22 MB lazily loaded), or **paste/manual INCI**. Lookup via Open Beauty Facts with graceful fallback. |
| **Routine** (`/routine`) | AM/PM routine builder from templates or scratch, link products to steps, tick-off tracker with streaks and consistency %, ingredient clash checks (e.g. retinoid + acid, vitamin C + copper peptides), in-app due states, optional browser notification while open, and a downloadable recurring **.ics** calendar. |
| **Settings** (`/settings`) | Profile, theme (dark / light / system), optional **encrypted sync** via passphrase Sync Key, storage estimate, persistent-storage request, JSON restore, destructive "erase all local data". |
| **Privacy** (`/privacy`) | Plain-English explanation of what stays on-device, what leaves it (and only when you ask), and how the optional sync encryption works. |

### Deliberately not included

- Forced sign-up, email capture, analytics, ad trackers, cookie banners.
- Medical diagnosis or cure claims. Every analysis is labelled a **visual estimate, not a diagnosis**.
- Cloud AI keys or external face-analysis services.

---

## The name, the voice, the look

**Cheeky** puts on a straight face while it calls out the industry's nonsense. The voice is "Really Good" energy: confident, warm, irreverent, never shaming your skin and never lecturing you with fake medical authority.

The interface is **dark-first liquid glass**:
- Aurora mesh background, frosted panels with 1 px inner highlights and large radii.
- Floating glass pill dock with a centre Scan call-to-action.
- Bricolage Grotesque display + Instrument Sans body.
- Playful micro-interactions: springy checkmarks, confetti, peel-to-reveal sticker, eclipse theme toggle, draggable before/after slider, button sheen + tactile ripples, sliding glass dock pill.
- A pure-CSS **3D liquid "skin orb"** centrepiece: layered gradients, orbiting rings, pointer parallax and idle motion — no WebGL, no raster images, no layout shift.
- Motion system: pointer-tracked glass spotlight, gentle 3D card tilt, scroll-reveal choreography (JS-gated so content never hides without JS), count-up scores, drawn trend lines, staggered heatmaps — all transform/opacity based and fully disabled under `prefers-reduced-motion`.
- Full light mode (warm daylight, not a lazy inversion), `prefers-reduced-transparency` / `prefers-contrast` fallbacks, 44 px coarse-pointer targets, 16 px mobile inputs (no iOS zoom), mobile-first from 320 px up.
- Hardened: focus-trapped sheets with focus restore and swipe-to-dismiss, route error boundaries + friendly 404, service-worker cache versioning, security headers (nosniff, HSTS, COOP, frame deny, permissions policy).

---

## Quick start

Requirements: **Node.js 20+** (Node 22/24 recommended) and npm.

```bash
git clone https://github.com/buttercode101/cheeky-skincare.git
cd cheeky-skincare
npm install          # also copies self-hosted OCR assets into public/tesseract
npm run dev          # http://localhost:3000
```

Everything works with **zero environment variables**. Open the app and use it as a guest.

Production build:

```bash
npm run build
npm run start
```

The build and core flows run offline. Product lookup by barcode/label goes to Open Beauty Facts when online; the starter catalogue, manual entry and paste mode work offline.

### Environment variables

All optional. Nothing here is needed for core features.

| Variable | Required | Purpose |
|---|---|---|
| `BLOB_READ_WRITE_TOKEN` | No | Enables the optional encrypted sync relay on Vercel Blob. Without it `/api/sync/[id]` returns `503` and the UI explains that sync isn't switched on — nothing else changes. |
| `BLOB_STORE_ID` + `VERCEL` | No | Alternative to the token: Vercel's runtime OIDC auth for a connected Blob store. Set automatically in Vercel deployments. |
| `OPEN_BEAUTY_FACTS_USER_AGENT` | No | User-Agent sent to Open Beauty Facts product lookups. A sensible default is used when unset. |
| `BASE_URL` | No (tests) | Target origin for `npm run test:e2e`; when unset the E2E script starts its own local production server. |
| `CHROMIUM_PATH` | No (tests) | Override the Chromium binary used by Playwright. |
| `SCREENSHOT_DIR` | No (tests) | Where E2E screenshots are written (default `/tmp/opencode/cheeky-screens`). |

Copy `.env.example` to `.env.local` if you want to test sync locally with a Blob token.

---

## How it works

### Stack

- **Next.js 16 (App Router) + React 19 + TypeScript** — static pages, three tiny dynamic API routes.
- **Tailwind CSS v4** — custom design tokens and glass primitives in `src/app/globals.css`.
- **IndexedDB via `idb`** — primary persistence. Database `cheeky-skincare` with stores `meta`, `photos`, `blobs`, `products`, `steps`, `logs`, `feelings`, `tombstones`.
- **Web Crypto** — PBKDF2-SHA256 (210k iterations) + AES-GCM for optional sync.
- **jsPDF** — PDF report built entirely in the browser (lazy-loaded).
- **Tesseract.js** — self-hosted label OCR from `public/tesseract`, lazy-loaded only when someone chooses label OCR.
- **`@zxing/browser`** — lazy fallback when the browser has no native `BarcodeDetector`.
- **Vercel Blob** — private store holding only opaque encrypted snapshots for optional sync.
- **PWA** — installable manifest, icons, service worker precaching the app shell, offline fallback page. API requests are never cached.

### Project map

```
src/
  app/
    page.tsx                 Today dashboard
    scan/                    Photo check-in + on-device analysis
    progress/                Timeline, compare, trends, heatmap, exports/restore
    products/                Shelf + catalogue search
    products/scan/           Barcode / label OCR / paste scanner
    routine/                 Builder, checklist, streaks, .ics reminders
    settings/                Theme, profile, sync, storage, wipe
    privacy/                 Plain-English privacy page
    api/products/search|lookup   Open Beauty Facts proxy routes
    api/sync/[id]/route.ts       Encrypted snapshot relay (Vercel Blob)
  components/                AppShell, AppProvider, sheets, charts, UI primitives
  lib/
    analysis.ts              Pure-pixel on-device visual estimate
    ingredients.ts           Curated ingredient knowledge base + INCI parser + scoring
    products.ts              Product aggregation, OBF mapping, catalogue
    routine.ts               Ordering, clash checks, streaks, templates, ICS
    image.ts                 Photo compression (1280 px / q0.82) + 256 px thumbnail
    db.ts                    IndexedDB CRUD, export/import, merge, wipe
    sync.ts                  Sync Key derivation, AES-GCM envelopes, merge snapshots
    export.ts                CSV/JSON/PDF builders, backup validation
    types.ts                 Domain types
docs/RESEARCH.md             Category research and design principles
public/tesseract/            Self-hosted OCR worker/core/English model
public/sw.js, manifest...    PWA shell
scripts/e2e.mjs              Full guest-flow end-to-end test (Playwright)
tests/                       Vitest unit tests
```

### Data model & privacy posture

- **Local-first:** profile, photos (full JPEG + 256 px thumbnail in separate `blobs`; list views never load full images), products, routine steps, daily logs, feelings and tombstones live in IndexedDB. Nothing is sent anywhere by default.
- **No cookies, no analytics, no fingerprinting.** Theme and the optional sync key/passphrase live in `localStorage`.
- **Photo handling:** selected images are resized on-device to max 1280 px on the long edge as JPEG quality 0.82, with a 256 px thumbnail. Nothing is uploaded for analysis; analysis runs on the compressed pixels in the browser.
- **Deletion is real:** "Erase all local data" clears every IndexedDB store and local settings. If you enabled sync, you can also delete the remote snapshot from Settings.
- **Optional sync is end-to-end encrypted:** your passphrase never leaves the device. The server stores a ciphertext blob keyed by an opaque id.

---

## On-device visual analysis — how it works & what it isn't

`src/lib/analysis.ts` is a transparent heuristic, not a trained dermatology model:

1. A 192 × 192 centre-ROI copy of the compressed photo is drawn to an offscreen canvas. A skin-likeness mask finds plausible skin pixels (with a safe fallback to whole-frame statistics if too few pixels match).
2. Signal extraction: redness chroma (a* style ratio in RGBA), luminance-based dark-spot density, Laplacian texture energy, pore-scale dark dots, red blob count, specular highlight area.
3. Scores are normalised to **0–100 where higher = better** (calmer, clearer, more even), clamped to 20–98 so nothing looks like a medical certainty. A confidence value drops for dim, blown-out or low-skin-area photos, and the UI shows lighting/confidence warnings.

**Assumptions and trade-offs**

- Scores are **relative and lighting-dependent**. They are useful for tracking direction over time under similar conditions, not for comparing two different people or diagnosing anything.
- Because it is intentionally explainable and dependency-free, it cannot detect fine clinical features (e.g. subtle lesions, dermatoscope-level detail). A hosted CNN would raise accuracy but would break the privacy/no-cost/no-key promise; that trade-off was made deliberately.
- Photos need not be stored to be analysed, but check-ins are stored by default so before/after works; users can turn off keeping the photo on the check-in screen.
- The UI says "visual estimate, not diagnosis" everywhere, shows confidence/lighting, and never gives medical advice or treatment claims.

---

## Ingredient intelligence & product scanning

- **Knowledge base:** ~115 common cosmetic ingredients in `src/lib/ingredients.ts` with plain-English roles, a 1–5 safety/irritation profile, flags (e.g. fragrance, drying alcohol, harsh surfactant, comedogenic) and active families (retinoids, AHAs/BHAs, vitamin C, niacinamide, peptides, etc.).
- **INCI parser:** normalises case/punctuation, handles aliases and fuzzy matching, keeps unknown ingredients visible and *honestly* labelled as unknown rather than guessing. Product score and flags are computed locally, plus profile-aware notes and active-clash warnings.
- **Barcode:** tries native `BarcodeDetector` first; falls back to lazily imported `@zxing/browser`. Camera frames stay on-device — only the decoded digits are sent to our `/api/products/lookup` proxy for Open Beauty Facts.
- **Label OCR:** self-hosted Tesseract.js assets in `public/tesseract` (~22 MB total, ~16 MB loaded on first use). The image never leaves the browser; recognised text pre-fills the manual form for a quick human once-over before analysis.
- **Paste/manual:** always available and fully offline.
- **Coverage trade-off:** the offline starter catalogue is 12 curated products and the local ingredient DB is curated, not exhaustive. Unknown ingredients are reported as unknown rather than scored with fake confidence. Open Beauty Facts coverage varies by country/product, so manual and paste entry remain first-class paths.

---

## Optional encrypted sync (`Sync Key`)

Sync exists **only** for moving data between devices; every core action works without it.

1. You invent a passphrase ("Sync Key"). The key is normalised (trim, lowercase, NFKC) and never leaves the device.
2. `syncId = SHA-256("cheeky-sync-id-v1:" + key)` (first 40 hex chars) is the only identifier the server sees.
3. The AES-256-GCM key is derived from the key with PBKDF2-SHA256 (210,000 iterations, salt derived from the sync id). On the server the file is opaque ciphertext.
4. `/api/sync/[id]` stores the encrypted envelope (ciphertext, IV, timestamp, version) in a **private Vercel Blob** with optimistic concurrency (`409` on stale writes) and a 4.2 MB payload cap (under Vercel's ~4.5 MB request-body limit).
5. On sync, snapshots are decrypted locally and merged record-by-record using `updatedAt` plus tombstones (so deletions propagate); the merged snapshot is re-encrypted and pushed.
6. Settings shows a **device fingerprint preview** (first 8 hex chars of the sync id) so you can confirm two devices share the same key.

**Honest trade-offs**

- Anyone who knows the Sync Key can decrypt the data. Use a long, unique passphrase; there is no password reset because there is no account or email.
- Full-resolution JPEGs are stored as base64 data URLs inside the snapshot, so the 4.2 MB cap fits roughly 8–20 typical compressed photos plus routine/product history. For larger libraries, use the JSON backup (not size-capped) or keep sync for the metadata/routine and trim photos.
- The relay needs a Vercel Blob store. Without one the endpoint returns `503` by design and the UI says so clearly.
- The server learns: an opaque sync id, ciphertext size, and request timing. No email, no account, no IP stored by Cheeky.

---

## Testing

```bash
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint (0 errors)
npm test             # 63 Vitest unit tests across 5 files
npm run build        # production build
npm run test:e2e     # full guest-flow E2E against a production server
```

- **Unit tests** cover the pixel analysis, ingredient/INCI parsing and scoring, routine ordering/clash/streak/ICS generation, export/backup validation and sync encryption/fingerprinting/merge.
- **E2E (`scripts/e2e.mjs`)** drives the real production build in headless Chromium as a **pure guest** and asserts: no login wall on load, optional profile save, two photo check-ins analysed on-device, before/after slider, trend + heatmap, CSV/JSON/PDF downloads valid, paste-INCI scan → shelf, catalogue search → shelf, routine template → tick every step → custom step → `.ics` reminder, theme switch + reload persistence, sync key validation + graceful unconfigured-sync message, data survives reload, **fresh browser context restores a JSON backup (photos included)**, desktop dark/light layouts without horizontal overflow, PWA manifest/service worker/icons served, and zero unexpected console errors. It writes mobile/desktop screenshots for visual review.

If you point it at a deployment with sync enabled: `BASE_URL=https://… E2E_SYNC=1 npm run test:e2e`.

---

## Deploying

The app is a standard Next.js project and deploys to Vercel with zero config.

```bash
npm i -g vercel
vercel --prod
```

**To enable optional sync in production:**

1. Create a private Blob store in the Vercel project (Storage → Blob), or with the CLI: `vercel blob create-store cheeky-sync` and connect it to the project (`vercel storage connect`). Ensure it is **private** — the route uses `access: "private"` with the store credentials.
2. Redeploy so `BLOB_READ_WRITE_TOKEN` (or `BLOB_STORE_ID` + runtime OIDC) is injected into the deployment.
3. Verify: the Settings page should no longer say sync is off; `E2E_SYNC=1 BASE_URL=… npm run test:e2e` exercises a push.

No other env vars are required. Open Beauty Facts needs no key.

---

## Honest limits & assumptions

- **Visual analysis is a heuristic**, not a dermatologist or a clinical-grade model. It is calibrated to be useful for personal trend-tracking under consistent conditions; scores are not comparable across people.
- **OCR is best-effort** on curved, glossy packaging and requires network access on first use (to fetch the self-hosted worker/model bundled in the deployed app). Paste/manual entry always works.
- **Open Beauty Facts** is community data: coverage and accuracy vary, and the API may rate-limit or be unreachable. The app degrades to manual/paste entry with clear messaging.
- **Ai/ML without keys or cost:** all "AI" is local signal processing + curated knowledge; there is no server-side model bill to pass on to users — which is what makes "free forever" credible.
- **Photos are sensitive.** Local storage is protected by the browser/device, but anyone with access to your unlocked device profile can open the app. For shared devices, use "Erase all local data" and prefer JSON backup. Sync is end-to-end encrypted, but a weak Sync Key is crackable — the UI nudges toward long passphrases.
- **Sync payload cap:** ~4.2 MB per snapshot; large photo libraries need the JSON backup instead.
- **PWA push reminders are not implemented:** reminders are in-app due states, optional browser notifications while the app is open, and downloadable recurring `.ics` calendar events. True background push needs a server and is deliberately out of scope.
- **Browser support:** modern evergreen browsers with IndexedDB and Web Crypto. Barcode/label scanning depend on camera and `createImageBitmap`/canvas support; all have manual fallbacks.

---

## License

[MIT](LICENSE) — free to use, fork and learn from. Skincare, clearly free.
