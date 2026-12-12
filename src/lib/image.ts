import { dominantColor } from "./color";
import { alphaBBox } from "./trim";
import { dilate, findPieces } from "./split";

const MAX_SIDE = 900;

async function loadBitmap(blob: Blob): Promise<ImageBitmap> {
  return createImageBitmap(blob, { imageOrientation: "from-image" });
}

/** Shrink big phone photos so storage stays small and removal is faster. */
export async function resizePhoto(file: Blob): Promise<Blob> {
  const bmp = await loadBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("resize failed"))), "image/jpeg", 0.88),
  );
}

/**
 * Remove the background in the browser. The model (~40 MB) downloads once on
 * first use and is cached by the browser. Rejects after `timeoutMs` so the
 * caller can fall back to the original photo.
 */
export async function removeBg(photo: Blob, timeoutMs = 45000): Promise<Blob> {
  const work = import("@imgly/background-removal").then(({ removeBackground }) =>
    removeBackground(photo, { model: "isnet_quint8", output: { format: "image/png" } }),
  );
  const timeout = new Promise<never>((_, rej) =>
    setTimeout(() => rej(new Error("Background removal took too long")), timeoutMs),
  );
  return Promise.race([work, timeout]);
}

/** Guess the garment colour from an image (works best on a cut-out). */
export async function guessColor(image: Blob): Promise<string | undefined> {
  const bmp = await loadBitmap(image);
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, size, size);
  // For photos without transparency, only look at the centre where the item usually is.
  const data = ctx.getImageData(0, 0, size, size).data;
  const hasAlpha = data.some((v, i) => i % 4 === 3 && v < 200);
  if (hasAlpha) return dominantColor(data);
  return dominantColor(ctx.getImageData(size / 4, size / 4, size / 2, size / 2).data);
}

export const canvasToBlob = (c: HTMLCanvasElement, type = "image/png") =>
  new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("export failed"))), type));

export async function blobToCanvas(blob: Blob): Promise<HTMLCanvasElement> {
  const bmp = await loadBitmap(blob);
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  c.getContext("2d")!.drawImage(bmp, 0, 0);
  return c;
}

/**
 * Standardise a cut-out: crop away empty transparent space and add a small even
 * margin, so every item fills its frame the same way in the closet and outfits.
 * Photos without transparency are returned unchanged.
 */
export async function trimCutout(image: Blob): Promise<Blob> {
  const src = await blobToCanvas(image);
  const { width: w, height: h } = src;
  const data = src.getContext("2d")!.getImageData(0, 0, w, h).data;
  const box = alphaBBox(data, w, h);
  if (!box || (box.w === w && box.h === h)) return image;
  const pad = Math.round(Math.max(box.w, box.h) * 0.04);
  const out = document.createElement("canvas");
  out.width = box.w + pad * 2;
  out.height = box.h + pad * 2;
  out.getContext("2d")!.drawImage(src, box.x, box.y, box.w, box.h, pad, pad, box.w, box.h);
  return canvasToBlob(out);
}

/**
 * Split a cut-out that contains several items into one piece per item.
 * Returns each piece's cut-out plus the matching crop of the original photo
 * (same size, so touch-up still works). One item or none: returns [].
 */
export async function splitItems(photo: Blob, cutout: Blob): Promise<{ photo: Blob; cutout: Blob }[]> {
  const cut = await blobToCanvas(cutout);
  const { width: W, height: H } = cut;
  // Work on a small copy of the mask: fast, and tiny gaps close up.
  const scale = Math.min(1, 160 / Math.max(W, H));
  const w = Math.max(1, Math.round(W * scale)), h = Math.max(1, Math.round(H * scale));
  const small = document.createElement("canvas");
  small.width = w;
  small.height = h;
  const sctx = small.getContext("2d")!;
  sctx.drawImage(cut, 0, 0, w, h);
  const px = sctx.getImageData(0, 0, w, h).data;
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) mask[i] = px[i * 4 + 3] > 100 ? 1 : 0;
  const labels = new Int32Array(w * h);
  const pieces = findPieces(dilate(mask, w, h, 1), w, h, Math.max(12, w * h * 0.0025), labels);
  if (pieces.length < 2) return [];

  const src = await blobToCanvas(photo);
  const out: { photo: Blob; cutout: Blob }[] = [];
  for (const p of pieces) {
    const pad = 3;
    const x = Math.max(0, Math.floor((p.x - pad) / scale)), y = Math.max(0, Math.floor((p.y - pad) / scale));
    const x2 = Math.min(W, Math.ceil((p.x + p.w + pad) / scale)), y2 = Math.min(H, Math.ceil((p.y + p.h + pad) / scale));
    const crop = async (from: HTMLCanvasElement, type: string) => {
      const c = document.createElement("canvas");
      c.width = x2 - x;
      c.height = y2 - y;
      c.getContext("2d")!.drawImage(from, x, y, c.width, c.height, 0, 0, c.width, c.height);
      return canvasToBlob(c, type);
    };
    // Keep only this piece's pixels, so a neighbouring item inside the box is not included.
    const only = document.createElement("canvas");
    only.width = w;
    only.height = h;
    const octx = only.getContext("2d")!;
    const md = octx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) md.data[i * 4 + 3] = labels[i] === p.label ? 255 : 0;
    octx.putImageData(md, 0, 0);
    const isolated = document.createElement("canvas");
    isolated.width = W;
    isolated.height = H;
    const ictx = isolated.getContext("2d")!;
    ictx.drawImage(cut, 0, 0);
    ictx.globalCompositeOperation = "destination-in";
    ictx.drawImage(only, 0, 0, W, H);
    out.push({ photo: await crop(src, "image/jpeg"), cutout: await crop(isolated, "image/png") });
  }
  return out;
}
