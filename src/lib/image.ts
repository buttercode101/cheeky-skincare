/** Client-side image helpers: compress, thumbnail, data URLs. */

export interface CompressedImage {
  blob: Blob;
  width: number;
  height: number;
}

async function decode(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      /* fall through */
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("We couldn't read that image. A JPEG or PNG works best."));
      img.src = url;
    });
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
}

/**
 * Resize + JPEG-compress a photo for local storage. 1280px on the long edge
 * keeps enough detail for before/after comparison while staying around
 * 120–350 KB on a phone camera shot.
 */
export async function compressImage(input: Blob, maxDim = 1280, quality = 0.82): Promise<CompressedImage> {
  if (!input.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test((input as File).name || "")) {
    throw new Error("That doesn't look like an image. Try a JPEG or PNG.");
  }
  const bmp = await decode(input);
  const w0 = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const h0 = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  if (!w0 || !h0) throw new Error("That image looks empty. Try another one.");
  const scale = Math.min(1, maxDim / Math.max(w0, h0));
  const w = Math.max(1, Math.round(w0 * scale));
  const h = Math.max(1, Math.round(h0 * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp as CanvasImageSource, 0, 0, w, h);
  if ("close" in bmp && typeof (bmp as ImageBitmap).close === "function") (bmp as ImageBitmap).close();
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Image compression failed."))), "image/jpeg", quality);
  });
  return { blob, width: w, height: h };
}

/** Square thumbnail stored inline on the photo record for fast lists. */
export async function makeThumbnail(input: Blob, size = 224, quality = 0.72): Promise<string> {
  const bmp = await decode(input);
  const w0 = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const h0 = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const side = Math.min(w0, h0);
  const sx = (w0 - side) / 2;
  const sy = Math.max(0, (h0 - side) / 2 - h0 * 0.04);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp as CanvasImageSource, sx, sy, side, side, 0, 0, size, size);
  if ("close" in bmp && typeof (bmp as ImageBitmap).close === "function") (bmp as ImageBitmap).close();
  return canvas.toDataURL("image/jpeg", quality);
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(",");
  const mime = /data:([^;]+)/.exec(head)?.[1] || "application/octet-stream";
  if (head.includes(";base64")) {
    const bin = atob(body);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(body)], { type: mime });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
