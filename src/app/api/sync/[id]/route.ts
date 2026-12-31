import { NextRequest, NextResponse } from "next/server";
import { get as blobGet, put as blobPut } from "@vercel/blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Encrypted sync relay.
 *
 * The server only ever stores an opaque AES-GCM payload keyed by a SHA-256
 * "sync id" derived from the user's passphrase. No account, no email, no
 * plaintext, no listing endpoint. Backed by a private Vercel Blob store.
 */

const ID_RE = /^[a-f0-9]{40}$/;
const MAX_BODY_BYTES = 4_200_000; // stay under the serverless request body limit

function configured(): boolean {
  return !!(process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL));
}

function blobAuth(): { token: string } | { storeId: string } {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (token) return { token };
  return { storeId: process.env.BLOB_STORE_ID || "" };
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

function pathFor(id: string): string {
  return `sync/${id}.json`;
}

async function readSnapshot(id: string): Promise<any | null> {
  try {
    const res = await blobGet(pathFor(id), {
      access: "private",
      useCache: false,
      ...blobAuth(),
    });
    if (!res || res.statusCode === 304 || !res.stream) return null;
    const chunks: Uint8Array[] = [];
    for await (const chunk of res.stream as any) {
      chunks.push(chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk));
    }
    const text = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
    if (!text) return null;
    return JSON.parse(text);
  } catch (err) {
    const msg = (err as Error)?.message || String(err);
    if (/not found|404|does not exist|BlobNotFound/i.test(msg)) return null;
    throw err;
  }
}

export async function GET(_request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  if (!configured()) return unavailable();
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) {
    return NextResponse.json({ ok: false, error: "Invalid sync id." }, { status: 400 });
  }
  try {
    const payload = await readSnapshot(id);
    if (!payload) {
      return NextResponse.json({ ok: false, error: "No snapshot yet." }, { status: 404, headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ ok: true, payload }, { headers: { "Cache-Control": "no-store" } });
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
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, error: "That snapshot is too large for the sync relay. Export a backup instead, or remove some photos." },
      { status: 413 },
    );
  }
  let body: any;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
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
    const existing = await readSnapshot(id);
    const base = typeof body.baseUpdatedAt === "number" ? body.baseUpdatedAt : 0;
    if (existing && typeof existing.updatedAt === "number" && existing.updatedAt !== base) {
      return NextResponse.json(
        { ok: false, error: "Someone pushed a newer snapshot at the same time. Pull again and retry." },
        { status: 409 },
      );
    }
    // The stored envelope's updatedAt is the server's optimistic-concurrency
    // token, bumped on each accepted write.
    const stored = { ...payload, updatedAt: Math.max(Date.now(), (existing?.updatedAt || 0) + 1) };
    const serialized = JSON.stringify(stored);
    if (Buffer.byteLength(serialized) > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false, error: "Snapshot too large for the sync relay." }, { status: 413 });
    }
    await blobPut(pathFor(id), serialized, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
      ...blobAuth(),
    });
    return NextResponse.json({ ok: true, updatedAt: stored.updatedAt }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("sync put failed:", (err as Error)?.message || err);
    return NextResponse.json({ ok: false, error: "The sync relay hiccuped. Your data is still safe on this device — try again." }, { status: 502 });
  }
}
