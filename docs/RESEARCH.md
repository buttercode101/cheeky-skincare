# Research: AI skincare apps, scanners & routine trackers

**Research date:** 31 Dec 2026  
**Purpose:** Understand the category before designing **Cheeky** — a 100% free-forever, no-forced-login skincare companion.  
**Method:** Live study of Lovi.care with REA (browser scenario capture, evidence `ev_7652e0622f3c0d259538834ea24f8fe3eefe522d1e902ea64cd86328768746d8`), official websites (rendered to text), Google Play listings and in-listing reviews (scraped 31 Dec 2026), the iTunes Search API, and a design-trend review of recent.design. Figures below are what those sources showed on that date.

---

## 1. Executive summary

The category has split into three product types that almost never live in one app:

1. **Face-scan coaches** — Lovi, Skin Bliss, Skan, Glow, OnSkin. They sell an AI "skin analysis" and a personalised product plan, usually after a quiz and behind a weekly/annual subscription.
2. **Ingredient scanners** — Yuka, Think Dirty, INCI Beauty, INKEEDecoder, SkinSort, OnSkin. They grade a product from its INCI list. The best ones (Yuka, INKEEDecoder) feel independent and encyclopaedic; the weakest lock basic explanations behind "Pro".
3. **Routine & progress trackers** — FeelinMySkin, SkinSort, SkinTheory, Skin Bliss's diary, Skincare Routine (Mentor Apps). They win on habit, not on AI: reminders, a quick check-off, before/after photos, and pattern-spotting.

**The gap Cheeky fills:** nobody combines *photo progress tracking + honest ingredient checking + a daily routine tracker + real exports* in one place that is **completely free, needs no account, works offline, and doesn't nag you to subscribe.** Lovi is the closest all-in-one, and its own Play Store reviews show the subscription machinery getting in the way of the product (paid users locked out of results, quiz copy that feels like a purchase funnel, no way to build a routine from products you already own). Meanwhile the strongest free tools specialise in one job: Yuka scans but doesn't track your skin; INKEEDecoder explains ingredients but has no routine; FeelinMySkin tracks routines but is not a polished scanner.

**Design opportunity:** the category looks either clinical (white/teal "medical authority") or generic wellness pastel. A confident **liquid-glass** interface — deep aurora colour, frosted layered surfaces, tactile peel/press micro-interactions, a first-class dark mode and a cheeky, human voice — is instantly differentiated and matches what recent.design shows as the current high-water mark (Apple "Liquid Glass" icons, peelable buttons, eclipse theme toggles, playful onboarding).

---

## 2. Apps studied at a glance

| App | Type | Model on 31 Dec 2026 | Rating (source) | Scale | What to borrow | What to reject |
|---|---|---|---|---|---|---|
| **Lovi.care** (primary reference) | Face scan + product scan + routine + AI chat | Free download, IAP **R92.99–R1,049.99 per item** (Play listing, ZA pricing) | 4.48 Play (728) · 4.63 App Store (4,217) | 50K+ Play installs | SkinID summary, 11 visible concerns, timeline of face photos, product fit score with reasons, chat as "24/7 cosmetologist" | Weekly/annual paywall, quiz-funnel upsells, "premium" gate on your own results, no routine from products you own |
| **Skin Bliss** | Face scan + routine builder + ingredient clash check + diary | Free with optional "Pro"; Play listing flagged IAP | 4.37 Play (11,026) · 4.67 App Store (957) | 3M+ users claimed | Routine builder by number of steps, ingredient-clash warnings ("space these out"), product match score with reasons, photo timeline | Pro-gated routine tiers ("Complete / Power / High-Performance"), heavy feature sprawl |
| **Skan** | Face scan + product scan + routine | Free with IAP | 4.79 App Store (9,882) | — | Selfie → visible concerns → product matches flow; strong brand confidence | Subscription-first funnel |
| **OnSkin** | Ingredient & product scanner with AI chat | Free with IAP (AIBY) | 4.69 App Store (33,547) | 8M+ users claimed | Plain-language ingredient explanations; huge product coverage; scan-first home | Paywalled depth, aggressive subscription onboarding typical of AIBY apps |
| **SkinSort** | Ingredient scanner + routine tracker + progress | Free with IAP | 4.71 Play (4,319) · 4.74 App Store (6,942) | 100K+ Play installs | Personalised product score, shelves, "track your routine & log skin progress", side-by-side compare, independent voice | Account prompts, dense UI in places |
| **FeelinMySkin** | Routine planner + journal + INCI checker | Free with IAP | 4.71 Play (6,077) · 4.65 App Store (302) | 100K+ Play installs | Habit loop: AM/PM checkboxes, reminders, journal + before/after photos, scan your own products → auto-build a routine | Dated visual design, feature-heavy navigation |
| **SkinTheory** | Acne/skin tracker with hypothesis testing | Free with IAP | 4.10 Play (166) · 4.54 App Store (56) | 10K+ Play installs | "Make a hunch, track it, let your own data show what works" — correlations without medical claims | Narrow acne-only scope |
| **Think Dirty** | Ingredient scanner (clean beauty) | Free + **$39.99/yr** or **$99 lifetime** (site, 35% promo) | 4.33 Play (Play) · 4.81 App Store (57,259) | 8M+ users claimed | Barcode-first speed, 850K+ product database, expiry tracking, "dirty ingredient" tracking | Ingredient search, preferences, categories locked behind Premium; yearly upsell on home page |
| **Yuka** | Food + cosmetic scanner | Free, independent, no ads (per site); no account required | 4.71 Play (192,437) · 4.82 App Store (104,279) | 90M+ users | Colour-coded score, "best alternative" suggestions, total independence, zero-friction scan, 2M beauty products | Opaque scoring detail for some categories; limited routine/progress features |
| **INCI Beauty / INKEEDecoder** | INCI decoder (app / web) | Free with IAP (app) · web free, account optional | 4.80 Play (35,071) | 5M+ Play installs | Ingredient-by-ingredient explainers, hazardous/irritant flags, INCI decode from a pasted list, sources cited | Dense encyclopaedia UX; not a tracker |
| **SkinVision** | Medical skin-cancer check (mole monitoring) | Paid subscription (medical-grade positioning) | — | — | Focus on longitudinal photo comparison of the same spot | Medical claims and regulated-device framing — out of scope for a free lifestyle tool |
| **Curology** | Telehealth prescription skincare | Subscription (trial box → recurring) | — | — | Before/after proof, simple "one personalised formula" story | Product-selling funnel, "consultation required" |
| **Perfect Corp (YouCam / AI Skin Analysis)** | B2B beauty-AI platform | Enterprise / sales-led | — | — | 14+ skin dimensions, side-by-side simulation, region masks, Fitzpatrick awareness | Enterprise SDK pricing; not consumer-accessible |

Also noted in discovery but not scored in depth: **Glow – AI Skin Scanner** (4.83, 2,220 App Store ratings), **BasicBeauty**, **Charm**, **Musely**, **Scanoma**. Their existence confirms the pattern: most are either trackers *or* scan funnels, nearly all are subscription-funded.

---

## 3. Deep dives

### 3.1 Lovi.care — primary reference

**Positioning.** "Science-backed AI-Cosmetologist you can trust." A comprehensive skin-health companion: face scanner, cosmetics scanner, AI assistant, routine programs and product picks. Lovi states it is not a diagnostic tool and not a medical device (Play description).

**Core flows observed (site + listing).**
1. **Download → onboarding quiz** about goals and skin → **face scan** ("Face scan in progress… Your SkinID is ready") covering 11+ concerns: post-acne spots, wrinkles, inflammatory acne, whiteheads, redness, pigmentation, scars, visible pores, moles, nevi, freckles. Result: skin type (e.g., "Oily"), a "focus" area (e.g., pigmentation), and a tailored product set (cleanser → treatment → moisturiser → SPF).
2. **Face scan breakdown** — annotated result images ("mild pigmentation on the forehead", "early sign of pigmentation on the cheeks").
3. **Progress timeline** — same face photo across months (April / July / October) with a month scrubber.
4. **Product scanner / ingredient safety** — check any cosmetic; ingredient cards for retinol, squalane, niacinamide with plain-language definitions and "Non-Carcinogenic / Non-Allergen / Safe to use" style tags; "better-fit alternatives" with "Expert choice / Value for money / Best rating" labels and prices.
5. **Routine programs** and product recommendations with a "fit %" ("92% fit").
6. **AI assistant** ("24/7 Cosmetologist in your pocket") — conversational guidance referencing your SkinID and routine, e.g., "92% fit: The Ordinary Retinol Serum 0.5% in Squalane".
7. **Trust layer** — named medical board (cosmetic chemists, dermatologists), FAQ on independence and ingredient-safety references (ECHA, FDA, TGA, CIR), Trustpilot review embeds.
8. **Monetisation** — app store IAP range R92.99–R1,049.99 per item (weekly / annual style tiers). Play listing shows "In-app purchases".

**Retention mechanics.** A named artefact ("Your SkinID"), a 11-concern progress narrative, a monthly photo timeline, a daily assistant, and product-fit scores that feel personal. The progress timeline directly addresses the #1 reason people quit skincare: they can't see whether anything is working.

**Friction and weaknesses (evidence).** Google Play reviews embedded in the listing (Play Store, read 31 Dec 2026) include:
- *Paid, then locked out:* "purchase the 1 year subscription, did the initial scan… when I went back onto the app to get the list again, it prompts me to pay either weekly or purchase the year (which I have). I can't even view the recommended products. I click restore and it tells me I've already purchased the lovi premium."
- *Quiz copy feels like a purchase funnel:* "The initial questions are phrased in a way that suggests it's adding products which you're purchasing on a subscription. You DO NOT receive products — you're just paying for a very questionable AI scan."
- *No routine from products you own:* "they do suggest a routine with the free trial but there doesn't appear to be an option to set your own routine with products you already own."
- *Restore-purchase confusion* is a recurring theme in the review fragments.

Other weaknesses: opaque AI accuracy claims ("science-backed" without per-result confidence); no offline mode (all analysis is server-side); no data export; dependence on US/European product catalogues and pricing; the "medical board" trust signals sit alongside a hard-sell subscription, which creates cognitive dissonance.

**Patterns worth adapting.** SkinID-style "your skin snapshot" (but honest, on-device, with confidence bands); annotated concern list; photo timeline/scrubber; product fit score *with reasons*; ingredient cards in plain English; assistant tone that references your actual data.

**Patterns to deliberately avoid.** Gating your own results after payment; subscription copy in onboarding; "premium" restore dark patterns; paywalled routine builder; claims that imply diagnosis.

---

### 3.2 Skin Bliss — the "skincare operating system" with a Pro ladder

**Flow.** Tell it about your skin once → every product scan returns a match score and reasons → routine builder assembles steps matched to your profile → daily routine player with timers → skin diary → AI photo comparison → timeline.

**Notable features.** Face scanner → skin profile; routine templates; **routine evaluator** spotting over-use/clashes; routine player with mirror mode; skin diary tracking symptoms and triggers; **ingredient clash check** ("Worth spacing out: Glycolic Acid 7% — Too close — Retinol serum"); expiry reminders; side-by-side product compare.

**Model & weaknesses.** Free with Pro subscription; the site is explicit: "Essential is free; Complete, Power and High-Performance come with Skin Bliss Pro." That means the most useful thing — a routine sized to your real life — is sliced into tiers. The app carries a lot of surface area (scanner, diary, community, compare, player…), which shows up as UI density and onboarding length. Play rating 4.37 across 11K ratings is good, not beloved; App Store 4.67 across 957 ratings.

**Borrow:** clash/spacing warnings; routine sized to "how many steps you'll actually do"; match-score-with-reasons; mirror/player style focus mode.  
**Avoid:** gating routine depth; feature sprawl before the core loop is excellent.

---

### 3.3 OnSkin, Skan, Glow — the AI-scan funnel archetype

**OnSkin** (AIBY; 4.69 / 33.5K App Store ratings; 8M users claimed) is a beauty product scanner with an AI ingredient checker and assistant. **Skan** (4.79 / 9.9K) scans skin, checks products, finds matches, builds a routine. **Glow** (4.83 / 2.2K) — "one selfie → skin analysis → personalised plan". 

**What they do well.** Best-in-class scan-first home screens, fast perceived analysis (animated scan + immediate teaser result), massive product databases, confident copy, streaks and "glow-up" narratives.

**What they do badly.** AIBY-style subscription funnels are a known pattern: load a plan, show a "your personal plan is ready" screen, then a hard paywall before showing anything useful. They also frequently require an account before analysis, and their "AI dermatologist" language over-promises. Accuracy is impossible to verify from inside the app; results are not reproducible.

**Borrow:** scan-first confidence, instant feedback, plain-language output.  
**Avoid:** fake analysis theatre, hard paywalls after effort, forced accounts.

---

### 3.4 Think Dirty — the cautionary tale of locked knowledge

**Flow.** Barcode scan or search → product page with ingredient list → "dirty ingredient" flags → cleaner alternatives → shop. Expiry tracker for opened products.

**Model.** 14 years old, 8M+ users claimed, 4.81 App Store (57K ratings). But in 2026 the website leads with "$39.99/yr (was $59.99)" and "$99 lifetime" promos, and the Play description marks **personalised ingredient preferences, ingredient search, and curated categories** as Premium. Ingredient *search* — the most basic research act — is behind a paywall.

**Borrow:** barcode-first speed, expiry tracking, ingredient-detail cards.  
**Avoid:** paywalled search/education, discount-pressure banners, "detox" fear framing.

---

### 3.5 Yuka — the gold standard for trust and zero friction

**Flow.** Open → scan barcode → colour-coded score (Excellent / Good / Mediocre / Poor) → ingredient-by-ingredient risk explanation → independent better alternatives. No account. Food + cosmetics.

**Why it wins.** A single, legible output (score + colour); total independence ("No brand or manufacturer can influence the scores"; "No ads"); a responsible financing model (paid by the app's own product sales in France, not by ads); zero signup; 90M+ users; 4.71 Play (192K ratings) / 4.82 App Store (104K ratings). Cosmetics scoring flags endocrine disruptors, carcinogens, allergens and irritants.

**Weaknesses.** Scoring methodology is simplified and sometimes contested by scientists; no routine tracking, no photo progress, no skin analysis; recommendations are "alternatives" not "a plan".

**Borrow:** colour-coded verdict, score with a one-line "why", independent alternatives, no account, zero-friction scanning.  
**Avoid:** implying a single score is objective truth; we show our work and our limits.

---

### 3.6 INKEEDecoder (formerly INCIDecoder) & INCI Beauty — ingredient education

**Flow (web).** Search product or paste an INCI list → every ingredient gets a one-line "what it does" plus a longer explainer, with "goodie / icky" tags and sources. **INCI Beauty** app adds barcode scanning and a 0–20 score across 1.3M+ products and 17,000+ substances (silicones, sulfates, endocrine disruptors, allergens, nanoparticles, vegan/organic).

**Strengths.** Deep, readable ingredient explanations; transparency about sources; free web decoder; the "decode INCI" paste-a-list tool is exactly what people do when shopping online. INCI Beauty holds 4.8 Play across 35K ratings — the highest satisfaction in this study — because it does one job completely.

**Weaknesses.** No routine/progress loop; INKEEDecoder shows login/register prompts; explanations can be long; no personalisation to *your* skin.

**Borrow:** paste-an-INCI-list decoding, ingredient cards with function + plain English + who-should-care, "unknown ingredient" honesty.  
**Avoid:** account prompts around basic decoding.

---

### 3.7 SkinSort — closest to "scanner + tracker" (and proof it's wanted)

**Flow.** Scan or search a product → personalised score (skin type + ingredient wins + past favourites) → shelves (own / want to try) → log routine and skin progress → discover alternatives → compare side by side.

**Strengths.** Combines the scanner and tracker jobs; 4.74 App Store / 4.71 Play; explicitly "Privacy first — we never sell your data"; independent. Launched 2024 on iOS; 2026 on Play (100K+ installs).

**Weaknesses.** Account-centric experience; IAP on both stores; dense information architecture; progress tracking is secondary to product discovery.

**Borrow:** shelves, personalised score, side-by-side compare, privacy-forward voice.  
**Avoid:** making the user create an account before they can log a single thing.

---

### 3.8 FeelinMySkin & SkinTheory — the habit trackers

**FeelinMySkin** (4.71 Play / 4.65 App Store) is the most complete *habit* product in the study: AM/PM routine schedules, reminders, checkboxes, before/after progress photos, daily journal of skin/sleep/mood/exercise, INCI analyser, and (new in 2026) "scan the products you own and we turn them into a routine". **SkinTheory** (4.10 Play / 4.54 App Store) is a lovely little scientific method for acne: write a hypothesis (dairy? a new product? your cycle?), do a 21-entry check-in, then see graphs lining pimples up against everything you logged.

**Strengths.** True retention mechanics: low-effort daily log, visible streak, insight from your own data, no medical claims. FeelinMySkin's auto-build-from-your-own-products is the feature Lovi reviewers begged for.

**Weaknesses.** Dated visual design and heavy navigation; IAP upsells; no meaningful skin-image analysis; SkinTheory is narrow.

**Borrow:** check-off + streak + journal + photo timeline + auto-routine from owned products + hypothesis/correlation framing ("your own data").  
**Avoid:** feeding shame when a streak breaks.

---

### 3.9 SkinVision & Curology — the clinical/brand end

**SkinVision** is a regulated skin-cancer detection app (mole monitoring, dermatologist review). Its value is a rigorous longitudinal comparison of the same lesion, plus a clear "see a doctor" escalation. **Curology** is a telehealth subscription that sells a personalised prescription formula with strong before/after evidence and a dead-simple story ("one bottle, made for you").

**Borrow:** SkinVision's same-framing comparison discipline; Curology's clarity of a single next step.  
**Avoid:** medical-device claims, diagnosis language, prescription funnels. Cheeky is a *mirror and a notebook*, not a doctor.

---

### 3.10 Perfect Corp — enterprise beauty AI

Enterprise AI skin analysis (14+ dimensions, simulation, Fitzpatrick typing, region masks) sold to brands, not consumers. It shows how good computer vision can be — and that credible skin analysis needs controlled lighting and calibrated hardware. **Implication for Cheeky:** phone photos under changing bathroom lighting cannot support precise medical-style metrics. We therefore present **relative visual estimates** with confidence and lighting warnings, never "your acne is 37%".

---

## 4. Cross-cutting findings

### 4.1 Pricing & gates (as observed)

| Product | Headline model | Gate that hurts most |
|---|---|---|
| Lovi | Free + IAP R93–R1,050 / item | Results & routine gated; restore bugs |
| Skin Bliss | Free + Pro | Routine depth (Complete/Power/High-Performance) |
| Think Dirty | Free + $39.99/yr or $99 lifetime | Ingredient search & preferences |
| SkinSort | Free + IAP | Account-centric flow, paid depth |
| FeelinMySkin | Free + IAP | Advanced features |
| Yuka | Free, independent, no ads | None for scanning |
| INCI Beauty / INKEEDecoder | Free + IAP / web account | Occasional account nudges |
| Curology | Subscription (trial → recurring) | Product purchase required |

**Lesson:** the market has trained people to expect a paywall right after the effortful part (scan/quiz). The single most differentiating move is to **never put anything behind a wall** and to say so loudly.

### 4.2 Retention drivers vs friction

**Drives retention**
- A daily action that takes <10 seconds (check a step, rate your skin, snap a photo).
- A named personal result (SkinID / skin profile / score) the user owns and can watch change.
- Before/after proof: timelines, dividers, deltas, side-by-side.
- Fitting the routine to the user's real capacity, and easing off when they miss a day (no shame).
- Explaining *why*: score reasons, clash warnings, ingredient meaning.
- Speed & offline availability: bathroom = bad signal.
- Delight: motion, copy, small celebrations.

**Creates friction / churn**
- Signup or quiz before any value is delivered; login walls to "save" progress.
- Paywall after the scan; restore-purchase failures; trial that expires.
- Shame streaks ("you failed"), medicalised lectures, "toxin" fear-mongering.
- Over-precise pseudo-science (percentages to one decimal, "diagnosis").
- Heavy pages, uncompressed uploads, slow server analysis, no offline mode.
- Data lock-in: no export, no delete.

### 4.3 Privacy & trust

- Yuka and SkinSort lead with independence and "we never sell your data"; Lovi leads with a medical board. Both work, but only if the business model doesn't contradict it.
- Most face-scan apps upload photos to servers and don't say precisely where they go. Nobody in the study offers a true **on-device, no-upload** promise for analysis.
- "Delete my data" is rarely a first-class action; account deletion is often hidden.

**Cheeky's stance:** photos and logs live in the browser (IndexedDB) by default; analysis runs on-device; there is no analytics, no ad SDK, no third-party font/script requests at runtime; the optional sync blob is end-to-end encrypted with a key only the user holds. One-tap export and wipe. Plain-language privacy page.

### 4.4 Visual & interaction patterns

- **Clinical-pastel sameness:** most skincare apps use white + mint/teal + rounded photo cards + "scientific" blue gradients. It reads as trustworthy but forgettable, and it reinforces "medical authority".
- **What great looks like now (recent.design, 31 Dec 2026):** the feed is dominated by tactile, material-rich interactions — *Apple Liquid Glass App Icons* (translucent, layered glass with specular highlights), *Peelable Button* (a sticker that curls away to reveal a solid button), a 3D *Dark/Light Mode Toggle* that plays a solar-eclipse sequence before settling, *Balloon Art Tool Onboarding* (playful morphing onboarding), kinetic type, "voice AI input" glass blobs, thermal gradients, iOS live activities and circular complications.
- **Translation for Cheeky:** glassmorphism done properly — aurora colour behind frosted panels, crisp inner highlights, layered depth, a floating glass dock, photo frames with light sheen — plus **tactile micro-interactions** (peel-to-reveal "Still free" sticker, eclipse theme toggle, springy check-offs, confetti on a finished routine, sliding before/after divider). Avoid glass-on-glass soup: max two blur layers in a viewport, readable text contrast (solid ink, never translucent text), blur only on large surfaces for mid-range GPU performance.

---

## 5. Design principles for Cheeky (derived)

1. **Free is the feature.** "Free forever" is visible in the UI (badge, manifesto, no upsell components exist in the codebase). No trials, no tiers, no "pro" branches.
2. **Guest is the default and the destination.** No login modal, no signup step, no "save your progress?" nags. Sync is an optional tool on the Settings screen, described as "Sync across devices (optional, encrypted)".
3. **Show the work.** Every score has reasons; every ingredient has a plain-English note; every AI estimate has a confidence + "lighting may affect this" note.
4. **Ten-second daily loop.** Today screen: see today's routine, tap steps, rate your skin, optionally add a photo. Everything else is depth on demand.
5. **Honest AI.** On-device image heuristics (redness, unevenness/pigmentation, texture/pore visibility, shine/hydration, breakout-like spots) presented as *visual estimates* with deltas, not diagnoses. Product analysis is deterministic INCI parsing against an open, cited knowledge base. Offline-first and private by construction.
6. **No shame.** Missing a day doesn't reset a "failure" counter into guilt — copy stays warm ("Your skin isn't grading you. Come back when you're ready."). Streaks celebrate showing up, not perfection.
7. **Delight is a system, not a confetti cannon.** Micro-interactions on every tap, a few "go a bit crazy" moments (finished routine, 7-day streak, the peelable manifesto sticker, the eclipse theme toggle), restrained motion with reduced-motion support.
8. **Exit rights.** Export PDF/CSV/JSON, import JSON, wipe everything — all first-class.

---

## 6. Architecture implications

| Decision | Why (from research) |
|---|---|
| Local-first PWA (IndexedDB + service worker) | Bathroom signal is bad; competitors fail offline; local storage is the strongest privacy story and needs no account. |
| On-device image analysis (Canvas/JS) | No upload, instant, works offline; honest limits vs. enterprise SDKs like Perfect Corp. |
| INCI parser + curated ingredient knowledge base + Open Beauty Facts lookup via server route | Deterministic, explainable, free and open data; barcode/name search + paste-text fallback. On-device OCR (lazy-loaded Tesseract) and BarcodeDetector/ZXing cover label & barcode scanning. |
| Routine builder with schedules, clashes, streak & heatmap | Directly borrowed from Skin Bliss / FeelinMySkin strengths, without the Pro gate. |
| PDF / CSV / JSON export | Nobody in the study does this well; essential for derm visits and data ownership. |
| Optional sync via passphrase-derived key + E2E-encrypted snapshot on Vercel Blob | Multi-device sync without email/PII, no account required; server is zero-knowledge. |
| Next.js 16 + TypeScript + Tailwind v4 on Vercel | Fast, maintainable, PWA-friendly, free hosting; Vercel Blob only for encrypted sync snapshots. |
| Liquid-glass design system with CSS variables | The visual differentiator; all motion CSS-based for mid-range Android. |

---

## 7. Sources

- Lovi.care — homepage (rendered via REA `capture_browser_scenario`, 31 Dec 2026; evidence `ev_7652e0622f3c0d259538834ea24f8fe3eefe522d1e902ea64cd86328768746d8`); Google Play listing `com.lovi.Lovi` (ratings, installs, IAP range, description, embedded reviews); iTunes Search API (4.63, 4,217 ratings).
- Skin Bliss — getskinbliss.com; Google Play `com.getskinbliss.skinbliss`; App Store listing via iTunes Search.
- OnSkin, Skan, Glow — iTunes Search API listings (ratings, descriptions) and Google Play search results.
- SkinSort — skinsort.com; Google Play `com.skinsort`.
- FeelinMySkin — feelinmyskin.com; Google Play `com.feelinmyskin.app`.
- SkinTheory — Google Play `com.skintheory.skintheory`.
- Think Dirty — thinkdirtyapp.com; Google Play `com.thinkdirty.thinkdirtyapp`.
- Yuka — yuka.io/en; Google Play `io.yuka.android`; App Store via iTunes Search.
- INKEEDecoder — incidecoder.com (redirects to inkeedecoder.com); INCI Beauty — Google Play `com.incibeauty`.
- SkinVision — skinvision.com; Curology — curology.com; Perfect Corp — perfectcorp.com/business/products/skin-analysis.
- Design inspiration — recent.design feed and item pages (Apple Liquid Glass App Icons, Peelable Button, Dark/Light Mode Toggle, Balloon Art Tool Onboarding, 31 Dec 2026).
- Open Beauty Facts API (openbeautyfacts.org) — evaluated for barcode/product lookups.

*Note: ratings, prices and installs change; treat the numbers as a snapshot. Review quotes are paraphrased only where marked; quoted text is verbatim from the public Google Play listing on the research date.*
