import { dominantColor } from "./color";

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
