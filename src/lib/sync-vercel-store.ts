import {
  BlobPreconditionFailedError,
  get as blobGet,
  put as blobPut,
} from "@vercel/blob";
import { SyncConflictError, type SyncBlobStore, type SyncSnapshot } from "./sync-store";

/** Vercel Blob implementation of the atomic sync snapshot store. */

export interface VercelBlobAuth {
  token?: string;
  storeId?: string;
}

function pathFor(id: string): string {
  return `sync/${id}.json`;
}

function isNotFound(err: unknown): boolean {
  const msg = (err as Error)?.message || String(err);
  return /not found|404|does not exist|BlobNotFound/i.test(msg);
}

function isConditionalFailure(err: unknown): boolean {
  if (err instanceof BlobPreconditionFailedError) return true;
  const msg = (err as Error)?.message || String(err);
  return /precondition|etag mismatch|already exists|overwrite|412|409/i.test(msg);
}

export function vercelSyncStore(auth: VercelBlobAuth): SyncBlobStore {
  async function read(id: string): Promise<SyncSnapshot | null> {
    try {
      const res = await blobGet(pathFor(id), {
        access: "private",
        useCache: false,
        ...auth,
      });
      if (!res || res.statusCode !== 200 || !res.stream) return null;
      const chunks: Uint8Array[] = [];
      for await (const chunk of res.stream as any) {
        chunks.push(chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk));
      }
      const text = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
      if (!text) return null;
      return { payload: JSON.parse(text), etag: res.blob.etag };
    } catch (err) {
      if (isNotFound(err)) return null;
      throw err;
    }
  }

  return {
    read,
    async create(id, body) {
      try {
        // allowOverwrite:false is the atomic "create only if absent" primitive.
        const res = await blobPut(pathFor(id), body, {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: false,
          contentType: "application/json",
          cacheControlMaxAge: 60,
          ...auth,
        });
        return { etag: res.etag };
      } catch (err) {
        if (isConditionalFailure(err)) throw new SyncConflictError("Snapshot already exists.");
        // Defensive: if the service reports a create collision under a generic
        // error, confirm by reading before deciding it was a real failure.
        const current = await read(id).catch(() => null);
        if (current) throw new SyncConflictError("Snapshot already exists.");
        throw err;
      }
    },
    async replace(id, body, ifMatch) {
      try {
        // allowOverwrite + ifMatch is a single atomic compare-and-swap on ETag.
        const res = await blobPut(pathFor(id), body, {
          access: "private",
          addRandomSuffix: false,
          allowOverwrite: true,
          ifMatch,
          contentType: "application/json",
          cacheControlMaxAge: 60,
          ...auth,
        });
        return { etag: res.etag };
      } catch (err) {
        if (isConditionalFailure(err)) throw new SyncConflictError("ETag mismatch.");
        throw err;
      }
    },
  };
}
