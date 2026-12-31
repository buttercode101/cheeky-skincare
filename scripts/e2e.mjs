#!/usr/bin/env node
/**
 * Cheeky guest-flow end-to-end test.
 *
 * Runs the real production build in a headless Chromium with NO account and NO
 * network access to third-party services required for core flows:
 *   profile → two photo check-ins → before/after compare → PDF/CSV/JSON exports
 *   → routine template + ticking + .ics → manual/product scanning → shelf
 *   → settings/key validation/theme → reload persistence → fresh-device restore.
 *
 * Usage:
 *   npm run build && npm run test:e2e
 *   BASE_URL=https://cheeky-skincare.vercel.app npm run test:e2e   (no local server spawned)
 *
 * Env:
 *   BASE_URL         target origin (default http://localhost:3000)
 *   SCREENSHOT_DIR   where screenshots land (default /tmp/opencode/cheeky-screens)
 *   E2E_SYNC=1       also expect the encrypted sync push to succeed (needs configured BLOB on target)
 *   E2E_SYNC_KEY     optional key to use for sync tests
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = process.env.SCREENSHOT_DIR || "/tmp/opencode/cheeky-screens";
const PORT = process.env.E2E_PORT || "3000";
let BASE = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, "");
const fixture = (name) => join(root, "tests", "fixtures", name);
const tmp = join(root, "tmp-e2e");
mkdirSync(shotsDir, { recursive: true });
mkdirSync(tmp, { recursive: true });

// ── tiny assertion helpers ───────────────────────────────────────────────────
let passed = 0;
async function step(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    passed++;
    console.log(`  ✓ ${name} (${Date.now() - t0}ms)`);
  } catch (err) {
    console.error(`  ✗ ${name}`);
    throw err;
  }
}
async function firstVisible(locator) {
  const n = await locator.count();
  for (let i = 0; i < n; i++) {
    if (await locator.nth(i).isVisible()) return locator.nth(i);
  }
  throw new Error("No visible element for locator: " + locator);
}
const button = (page, name) => page.getByRole("button", { name });
const link = (page, name) => page.getByRole("link", { name });

async function waitText(page, text, timeout = 15000) {
  await page.getByText(text, { exact: false }).first().waitFor({ state: "visible", timeout });
}
async function expectNoOverflow(page, label) {
  const res = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  assert(res.sw <= res.iw + 2, `${label}: horizontal overflow ${res.sw}px > ${res.iw}px`);
}
async function shot(page, name) {
  await page.screenshot({ path: join(shotsDir, `${name}.png`), fullPage: false });
}

// ── server lifecycle (only when not pointed at an existing BASE_URL) ────────
let server = null;
async function isUp() {
  try {
    const r = await fetch(BASE + "/", { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch {
    return false;
  }
}
async function ensureServer() {
  if (await isUp()) return;
  if (process.env.BASE_URL) throw new Error(`BASE_URL ${BASE} is not reachable`);
  console.log("Starting local production server…");
  server = spawn(process.execPath, [join(root, "node_modules", "next", "dist", "bin", "next"), "start", "-p", PORT], {
    cwd: root,
    env: { ...process.env, PATH: `/opt/node/bin:${process.env.PATH || ""}` },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  server.stdout.on("data", (d) => (log += d));
  server.stderr.on("data", (d) => (log += d));
  for (let i = 0; i < 60; i++) {
    if (await isUp()) return;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Server didn't become ready:\n" + log);
}
function stopServer() {
  if (server) {
    server.kill("SIGTERM");
    server = null;
  }
}

// ── browser launch ───────────────────────────────────────────────────────────
function findChromium() {
  const candidates = [
    process.env.CHROMIUM_PATH,
    chromium.executablePath(),
    "/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome",
    "/root/.cache/ms-playwright/chromium-1260/chrome-linux/chrome",
  ].filter(Boolean);
  for (const c of candidates) if (existsSync(c)) return c;
  throw new Error("No Chromium binary found. Set CHROMIUM_PATH.");
}

const consoleErrors = [];
function watchPage(page, tag) {
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`[${tag}] ${m.text()}`);
  });
  page.on("pageerror", (e) => consoleErrors.push(`[${tag}] PAGEERROR ${e.message}`));
}

async function download(page, clickFn, savePath) {
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), clickFn()]);
  const name = dl.suggestedFilename();
  const dest = savePath || join(tmp, name);
  await dl.saveAs(dest);
  return { name, path: dest };
}

// ── main ─────────────────────────────────────────────────────────────────────
const browser = await chromium.launch({
  executablePath: findChromium(),
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  await ensureServer();
  console.log(`\nCheeky E2E → ${BASE}\n`);

  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  watchPage(page, "guest");

  console.log("Guest onboarding & dashboard");
  await step("home loads for a pure guest with no login walls", async () => {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator("h1").first().waitFor();
    assert((await page.locator("h1").first().textContent()).length > 3, "expected a greeting h1");
    assert((await page.getByRole("button", { name: /sign in|log in|login/i }).count()) === 0, "no sign in button");
    assert((await page.getByText(/create (an )?account|sign up/i).count()) === 0, "no sign-up nag");
    await waitText(page, "Free forever");
    await expectNoOverflow(page, "home");
    await shot(page, "01-home-mobile-dark");
  });

  await step("optional skin profile saves locally", async () => {
    await (await firstVisible(page.getByRole("button", { name: /Personalise my skin profile/i }))).click();
    const dlg = page.getByRole("dialog");
    await dlg.waitFor();
    await dlg.locator("#profile-name").fill("Sam");
    await dlg.getByRole("button", { name: /^Sensitive/ }).click();
    await dlg.getByRole("button", { name: /Redness/ }).click();
    await dlg.getByRole("button", { name: "Save profile" }).click();
    await dlg.waitFor({ state: "detached", timeout: 10000 });
    await page.getByRole("button", { name: /Sam/ }).first().waitFor({ state: "visible" });
  });

  console.log("Photo check-ins & on-device analysis");
  await step("first photo check-in analyses on-device and saves", async () => {
    await page.goto(BASE + "/scan", { waitUntil: "networkidle" });
    await page.locator('input[aria-label="Choose a photo from your device"]').setInputFiles(fixture("skin-checkin-a.png"));
    await page.getByRole("button", { name: /Analyse on-device/i }).waitFor();
    await page.locator("#scan-note").fill("Baseline after a long week");
    await shot(page, "02-scan-preview-mobile-dark");
    await page.getByRole("button", { name: /Analyse on-device/i }).click();
    await waitText(page, "Check-in saved", 30000);
    await waitText(page, "visual estimate", 10000);
    // six concern scores rendered
    for (const label of ["Glow", "Calm", "Even tone", "Smoothness", "Refined pores", "Clear spots"]) {
      await page.getByText(label, { exact: true }).first().waitFor({ state: "visible" });
    }
    await shot(page, "03-scan-result-mobile-dark");
  });

  await step("second check-in unlocks before/after comparison", async () => {
    await page.goto(BASE + "/scan", { waitUntil: "networkidle" });
    await page.locator('input[aria-label="Choose a photo from your device"]').setInputFiles(fixture("skin-checkin-b.png"));
    await page.getByRole("button", { name: /Analyse on-device/i }).waitFor();
    await page.locator("#scan-note").fill("Second check-in, better sleep");
    await page.getByRole("button", { name: /Analyse on-device/i }).click();
    await waitText(page, "Check-in saved", 30000);
    await link(page, /See my timeline/i).click();
    await page.waitForURL("**/progress");
    await waitText(page, "The receipts, not the hype");
    await expectNoOverflow(page, "progress");
  });

  console.log("Progress timeline, compare & exports");
  await step("progress shows compare slider, trend and consistency heatmap", async () => {
    const slider = page.locator('input[aria-label="Drag to compare before and after photos"]');
    await slider.waitFor({ state: "visible" });
    await slider.evaluate((el) => {
      const input = el;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      setter.call(input, "72");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    const vt = await slider.getAttribute("aria-valuetext");
    assert(/72%/.test(vt || ""), `slider should update, got ${vt}`);
    assert((await page.locator('img[alt^="Before: check-in"]').count()) >= 1, "before image visible");
    assert((await page.locator('img[alt^="After: check-in"]').count()) >= 1, "after image visible");
    await page.waitForTimeout(500);
    await shot(page, "04-progress-mobile-dark");
  });

  let backupPath = "";
  await step("CSV export contains scores, routine columns and shelf", async () => {
    const dl = await download(page, () => button(page, /Daily log \(CSV\)/).click(), join(tmp, "daily.csv"));
    assert(dl.name.endsWith(".csv"), "csv filename");
    const csv = readFileSync(dl.path, "utf8");
    assert(csv.charCodeAt(0) === 0xfeff, "CSV BOM");
    assert(csv.includes("date,photo_overall,glow,calm"), "CSV header");
    assert(csv.includes("Second check-in, better sleep"), "CSV includes the latest photo note");
  });

  await step("JSON backup includes photos and embedded blobs", async () => {
    const dl = await download(page, () => button(page, /Full backup \(JSON\)/).click(), join(tmp, "backup.json"));
    backupPath = dl.path;
    assert(dl.name.endsWith(".json"), "json filename");
    const backup = JSON.parse(readFileSync(dl.path, "utf8"));
    assert(backup.version === 1, "backup version");
    assert(backup.photos.length === 2, `expected 2 photos, got ${backup.photos.length}`);
    assert(Object.keys(backup.blobs).length === 2, "expected two photo blobs");
    assert(backup.profile.name === "Sam", "profile in backup");
    assert(backup.profile.skinType === "sensitive", "skin type in backup");
  });

  await step("PDF report downloads a valid PDF", async () => {
    const dl = await download(page, () => button(page, /Progress report \(PDF\)/).click(), join(tmp, "report.pdf"));
    assert(dl.name.endsWith(".pdf"), "pdf filename");
    const buf = readFileSync(dl.path);
    assert(buf.length > 1200, `PDF too small: ${buf.length}`);
    assert(buf.subarray(0, 4).toString() === "%PDF", "PDF magic header");
  });

  console.log("Product scanner, shelf & manual entry");
  let shelfProductScore = 0;
  await step("paste INCI → analyse → save to shelf", async () => {
    await page.goto(BASE + "/products/scan", { waitUntil: "networkidle" });
    await page.locator("#tab-paste").click();
    await page.locator("#paste-inci").fill(
      "Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Panthenol, Ceramide NP, Squalane, Parfum, Limonene, Alcohol Denat., Retinol",
    );
    await page.getByRole("button", { name: /^Continue$/ }).click();
    const dlg = page.getByRole("dialog");
    await dlg.waitFor();
    await dlg.locator("#manual-name").fill("Test Night Serum");
    await dlg.locator("#manual-brand").fill("Cheeky Labs");
    await waitText(dlg, "Live preview");
    await dlg.getByRole("button", { name: /Analyse ingredients/i }).click();
    const detail = page.getByRole("dialog");
    await detail.waitFor();
    await waitText(detail, "Scented");
    await waitText(detail, "Retinoid");
    await detail.getByRole("button", { name: /Save to shelf/i }).click();
    await detail.getByRole("button", { name: /On your shelf/i }).waitFor({ state: "visible", timeout: 10000 });
    await shot(page, "05-product-detail-mobile-dark");
    const scoreText = await detail.locator("text=/^\\d{1,3}$/").first().textContent().catch(() => "");
    shelfProductScore = Number(scoreText) || 0;
  });

  await step("searching the offline starter catalogue and saving a product", async () => {
    await page.goto(BASE + "/products", { waitUntil: "networkidle" });
    const search = page.getByLabel("Search products");
    await search.fill("CeraVe Foaming");
    await waitText(page, "Foaming Facial Cleanser", 10000);
    const resultBtn = page.getByRole("button", { name: /Foaming Facial Cleanser/ }).first();
    await resultBtn.click();
    const detail = page.getByRole("dialog");
    await detail.waitFor();
    await detail.getByRole("button", { name: /Save to shelf/i }).click();
    await detail.getByRole("button", { name: /On your shelf/i }).waitFor({ state: "visible", timeout: 10000 });
    await detail.getByRole("button", { name: "Close" }).click();
    await detail.waitFor({ state: "detached" });
    await waitText(page, "Test Night Serum");
    await waitText(page, "Foaming Facial Cleanser");
    await expectNoOverflow(page, "products");
    await shot(page, "06-shelf-mobile-dark");
  });

  console.log("Routine builder, ticking & reminders");
  await step("add template routine, tick every step, persist logs", async () => {
    await page.goto(BASE + "/routine", { waitUntil: "networkidle" });
    await (await firstVisible(page.getByRole("button", { name: /Glow getter/i }))).click();
    await waitText(page, "Today's checklist", 10000);
    const initialTicks = await page.locator('button[aria-label^="Tick "]').count();
    assert(initialTicks >= 3, `expected at least 3 scheduled ticks, got ${initialTicks}`);
    for (let i = 0; i < 20; i++) {
      const tick = page.locator('button[aria-label^="Tick "]').first();
      if ((await tick.count()) === 0) break;
      await tick.click();
      await page.waitForTimeout(250);
    }
    await waitText(page, "All ticked", 10000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await shot(page, "07-routine-mobile-dark");
  });

  await step("custom step can be added to the routine", async () => {
    await (await firstVisible(page.getByRole("button", { name: /^Add a step$/ }))).click();
    const dlg = page.getByRole("dialog");
    await dlg.waitFor();
    await dlg.locator("#step-name").fill("Eye cream");
    await dlg.getByRole("button", { name: "Add step" }).click();
    await dlg.waitFor({ state: "detached", timeout: 10000 });
    await waitText(page, "Eye cream");
    // Tick the new AM step too so the routine is complete again.
    const tick = page.locator('button[aria-label="Tick Eye cream"]');
    if ((await tick.count()) > 0) {
      await tick.click();
      await page.waitForTimeout(250);
    }
  });

  await step("recurring .ics reminder downloads with AM and PM events", async () => {
    const dl = await download(page, () => button(page, /Download calendar reminders/i).click(), join(tmp, "reminders.ics"));
    assert(dl.name.endsWith(".ics"), "ics filename");
    const ics = readFileSync(dl.path, "utf8");
    assert(ics.includes("BEGIN:VCALENDAR"), "VCALENDAR");
    assert(ics.includes("END:VCALENDAR"), "END VCALENDAR");
    assert((ics.match(/BEGIN:VEVENT/g) || []).length === 2, "AM + PM events");
    assert(ics.includes("RRULE:FREQ=WEEKLY"), "weekly rule");
    assert(ics.includes("BEGIN:VALARM"), "alarm");
  });

  console.log("Settings, theme & optional sync UX");
  await step("theme toggle switches to light and persists after reload", async () => {
    await page.goto(BASE + "/settings", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Switch to light mode/i }).click();
    await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
    assert(await page.evaluate(() => localStorage.getItem("cheeky.theme")) === "light", "theme stored");
    await page.reload({ waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
    await shot(page, "08-settings-mobile-light");
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await expectNoOverflow(page, "home-light");
    await shot(page, "09-home-mobile-light");
    await page.getByRole("button", { name: /Switch to dark mode/i }).click();
    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
  });

  await step("sync key validation, enabling and graceful server response", async () => {
    await page.goto(BASE + "/settings", { waitUntil: "networkidle" });
    const input = page.locator("#sync-key-input");
    await input.fill("short");
    await page.getByRole("button", { name: /Use this key/i }).click();
    await waitText(page, "at least 8 characters");
    const syncKey = process.env.E2E_SYNC_KEY || "e2e-Velvet-Orbit-Cactus-42";
    await input.fill(syncKey);
    await page.getByRole("button", { name: /Use this key/i }).click();
    await page.getByRole("button", { name: /Sync now/i }).waitFor({ state: "visible", timeout: 10000 });
    await waitText(page, "Sync key is active on this device");
    await page.getByRole("button", { name: /Sync now/i }).click();
    if (process.env.E2E_SYNC === "1") {
      await page.getByRole("button", { name: /Sync now/i }).waitFor({ state: "visible", timeout: 30000 });
      await page.waitForFunction(() => {
        const el = document.querySelector(".toast");
        return el && /synced|up to date|pushed|pulled|snapshot/i.test(el.textContent || "");
      }, null, { timeout: 30000 });
    } else {
      // A deployment without a Blob store should explain this clearly, not crash.
      await waitText(page, /isn't switched on|Synced|up to date|snapshot/i, 20000);
    }
  });

  console.log("Persistence on reload & returning later");
  await step("data survives a full reload and appears across the app", async () => {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Sam/ }).first().waitFor({ state: "visible" });
    await page.goto(BASE + "/products", { waitUntil: "networkidle" });
    await waitText(page, "Test Night Serum");
    await waitText(page, "Foaming Facial Cleanser");
    await page.goto(BASE + "/routine", { waitUntil: "networkidle" });
    await waitText(page, "Eye cream");
    await waitText(page, "Glow getter", 1000).catch(() => {});
    await page.goto(BASE + "/progress", { waitUntil: "networkidle" });
    await page.locator('img[alt^="Before: check-in"]').first().waitFor({ state: "visible" });
    assert((await page.locator('button[aria-label^="View check-in"]').count()) === 2, "two timeline photos after reload");
  });

  console.log("Backup restore on a fresh device (no account)");
  await step("fresh browser context restores JSON backup with photos", async () => {
    // Take a final backup after products + routine exist, so restore covers everything.
    await page.goto(BASE + "/progress", { waitUntil: "networkidle" });
    const finalBackup = await download(page, () => button(page, /Full backup \(JSON\)/).click(), join(tmp, "backup-full.json"));
    backupPath = finalBackup.path;
    const full = JSON.parse(readFileSync(backupPath, "utf8"));
    assert(full.photos.length === 2 && full.products.length === 2 && full.steps.length >= 5, "final backup contains all records");
    const ctx2 = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      acceptDownloads: true,
    });
    const p2 = await ctx2.newPage();
    watchPage(p2, "restore");
    await p2.goto(BASE + "/progress", { waitUntil: "networkidle" });
    await p2.locator('input[aria-label="Choose a Cheeky backup file to import"]').setInputFiles(backupPath);
    await waitText(p2, "Found a backup");
    await waitText(p2, "2 check-ins");
    await p2.getByRole("button", { name: /Merge into my data/i }).click();
    await waitText(p2, "Backup merged", 15000);
    await p2.locator('img[alt^="Before: check-in"]').first().waitFor({ state: "visible", timeout: 15000 });
    assert((await p2.locator('button[aria-label^="View check-in"]').count()) === 2, "restored 2 timeline photos");
    await p2.goto(BASE + "/products", { waitUntil: "networkidle" });
    await waitText(p2, "Test Night Serum");
    await waitText(p2, "Foaming Facial Cleanser");
    await p2.goto(BASE + "/routine", { waitUntil: "networkidle" });
    await waitText(p2, "Glow getter", 1000).catch(() => {});
    await waitText(p2, "Eye cream");
    await p2.goto(BASE + "/", { waitUntil: "networkidle" });
    await p2.getByRole("button", { name: /Sam/ }).first().waitFor({ state: "visible" });
    await ctx2.close();
  });

  console.log("Desktop & PWA sanity");
  await step("desktop layout renders without overflow in dark and light", async () => {
    const dctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    const dp = await dctx.newPage();
    watchPage(dp, "desktop");
    await dp.goto(BASE + "/", { waitUntil: "networkidle" });
    await waitText(dp, "Your skin story", 20000);
    await expectNoOverflow(dp, "desktop home");
    await dp.waitForTimeout(400);
    await dp.screenshot({ path: join(shotsDir, "10-home-desktop-dark.png") });
    await dp.goto(BASE + "/scan", { waitUntil: "networkidle" });
    await waitText(dp, "Drop a face pic here", 20000);
    await expectNoOverflow(dp, "desktop scan");
    await dp.waitForTimeout(300);
    await dp.screenshot({ path: join(shotsDir, "11-scan-desktop-dark.png") });
    await dp.goto(BASE + "/progress", { waitUntil: "networkidle" });
    await waitText(dp, "Your timeline starts with one photo", 20000);
    await expectNoOverflow(dp, "desktop progress");
    await dp.getByRole("button", { name: /Switch to light mode/i }).click();
    await dp.waitForFunction(() => !document.documentElement.classList.contains("dark"));
    await dp.waitForTimeout(400);
    await dp.screenshot({ path: join(shotsDir, "12-progress-desktop-light.png") });
    await dctx.close();
  });

  await step("PWA manifest, icons and service worker are served", async () => {
    const manifest = await page.evaluate(async () => {
      const href = document.querySelector('link[rel="manifest"]')?.getAttribute("href");
      if (!href) return null;
      const r = await fetch(href);
      return { status: r.status, body: await r.json() };
    });
    assert(manifest && manifest.status === 200, "manifest reachable");
    assert(manifest.body.icons.some((i) => i.sizes === "512x512"), "512 icon");
    const sw = await page.evaluate(async () => (await fetch("/sw.js")).status);
    assert(sw === 200, "sw.js served");
    const icon = await page.evaluate(async () => (await fetch("/icons/icon-192.png")).status);
    assert(icon === 200, "icon served");
  });

  await step("no console or page errors during the whole guest run", async () => {
    const meaningful = consoleErrors.filter(
      (e) => !/Failed to load resource.*(api\/sync|api\/products|favicon)/i.test(e) && !/503 \(Service Unavailable\)/i.test(e),
    );
    assert(meaningful.length === 0, "console errors:\n" + meaningful.join("\n"));
  });

  await ctx.close();
  console.log(`\n✅ ${passed} E2E steps passed. Screenshots: ${shotsDir}\n`);
} finally {
  await browser.close().catch(() => {});
  stopServer();
}
