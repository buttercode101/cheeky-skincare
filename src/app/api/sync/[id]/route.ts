import { NextRequest, NextResponse } from "next/server";
import { MAX_SYNC_BODY_BYTES, putSnapshot, type SyncBlobStore } from "@/lib/sync-store";
import { vercelSyncStore } from "@/lib/sync-vercel-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Encrypted sync relay.
 *
 * The server only ever stores an opaque AES-GCM payload keyed by a SHA-256
 * "sync id" derived from the user's passphrase. No account, no email, no
 * plaintext, no listing endpoint. Backed by a private Vercel Blob store.
 *
 * Writes are atomic compare-and-swap: create uses allowOverwrite:false and
 * replace uses ETag ifMatch, so two simultaneous writers can never silently
 * clobber each other — the loser gets a 409 and re-merges.
 */

const ID_RE = /^[a-f0-9]{40}$/;

function configured(): boolean {
  return !!(process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL));
}

function blobAuth(): { token: string } | { storeId: string } {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) return { token };
  return { storeId: process.env.BLOB_STORE_ID || "" };
}

function store(): SyncBlobStore {
  return vercelSyncStore(blobAuth());
}

function unavailable() {
  return NextResponse.json(
    { ok: false, error: "Encrypted sync isn't switched on for this deployment yet. Your data is still safe on this device — use Export backup to move it." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

function validPayload(payload: any): boolean {
  return (
    payload &&
    typeof payload === "object" &&
    payload.v === 1 &&
    payload.alg === "AES-GCM" &&
    typeof payload.id === "string" &&
    ID_RE.test(payload.id) &&
    typeof payload.iv === "string" &&
    payload.iv.length >= 12 &&
    payload.iv.length <= 32 &&
    typeof payload.data === "string" &&
    payload.data.length > 10 &&
    typeof payload.updatedAt === "number" &&
    Number.isFinite(payload.updatedAt)
  );
}

export async function GET(_request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  if (!configured()) return unavailable();
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) {
    return NextResponse.json({ ok: false, error: "Invalid sync id." }, { status: 400 });
  }
  try {
    const snap = await store().read(id);
    if (!snap) {
      return NextResponse.json({ ok: false, error: "No snapshot yet." }, { status: 404, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ ok: true, payload: snap.payload }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("sync get failed:", (err as Error)?.message || err);
    return NextResponse.json({ ok: false, error: "The sync relay hiccuped. Try again in a moment." }, { status: 502 });
  }
}

export async function PUT(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  if (!configured()) return unavailable();
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) {
    return NextResponse.json({ ok: false, error: "Invalid sync id." }, { status: 400 });
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_SYNC_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "That snapshot is too large for the sync relay. Export a backup instead, or remove some photos." },
      { status: 413 },
    );
  }
  let body: any;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).length > MAX_SYNC_BODY_BYTES) {
      return NextResponse.json({ ok: false, error: "Snapshot too large." }, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }
  const payload = body?.payload;
  if (!validPayload(payload) || payload.id !== id) {
    return NextResponse.json({ ok: false, error: "Invalid sync payload." }, { status: 400 });
  }
  try {
    const result = await putSnapshot(store(), id, payload, body.baseUpdatedAt);
    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            result.status === 413
              ? "That snapshot is too large for the sync relay. Export a backup instead, or remove some photos."
              : result.error,
        },
        { status: result.status, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json({ ok: true, updatedAt: result.updatedAt }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("sync put failed:", (err as Error)?.message || err);
    return NextResponse.json({ ok: false, error: "The sync relay hiccuped. Your data is still safe on this device — try again." }, { status: 502 });
  }
}
