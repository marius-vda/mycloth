import { CATEGORIES } from "../taxonomy";

export const PATTERNS = ["Solid", "Striped", "Checked", "Floral", "Dotted", "Graphic", "Camo", "Animal print"];

export interface Tags {
  category: string;
  subtype?: string;
  pattern?: string;
}

// Every sub-type is a label the model can choose; we map the winner back to its category.
const LABELS = CATEGORIES.flatMap((c) => c.subtypes.map((s) => ({ category: c.id, subtype: s })));

type Classifier = (image: unknown, labels: string[], opts: { hypothesis_template: string }) => Promise<{ label: string; score: number }[]>;
let classifier: Promise<Classifier> | undefined;

/**
 * Recognise what's in a photo with a free AI model (CLIP) that runs on the phone
 * itself. The model (~90 MB) downloads from Hugging Face the first time and is
 * cached. No account, API key or cost. Rejects after `timeoutMs`.
 */
export async function autoTag(image: Blob, timeoutMs = 60000): Promise<Tags> {
  const work = (async () => {
    const { pipeline, RawImage } = await import("@huggingface/transformers");
    classifier ??= pipeline("zero-shot-image-classification", "Xenova/clip-vit-base-patch32", { dtype: "q8" }) as unknown as Promise<Classifier>;
    const clf = await classifier;
    // The model doesn't understand transparency: put the cut-out on white first.
    const img = await RawImage.fromBlob(await onWhite(image));
    const kinds = await clf(img, LABELS.map((l) => l.subtype.toLowerCase()), { hypothesis_template: "a photo of a {}" });
    const best = LABELS.find((l) => l.subtype.toLowerCase() === kinds[0].label)!;
    const pats = await clf(img, PATTERNS.map((p) => p.toLowerCase()), { hypothesis_template: "a {} piece of clothing" });
    const pattern = PATTERNS.find((p) => p.toLowerCase() === pats[0].label);
    return { category: best.category, subtype: best.subtype, pattern };
  })();
  const timeout = new Promise<never>((_, rej) => setTimeout(() => rej(new Error("Auto-tagging took too long")), timeoutMs));
  return Promise.race([work, timeout]);
}

async function onWhite(image: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(image);
  const c = document.createElement("canvas");
  c.width = bmp.width;
  c.height = bmp.height;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0);
  return new Promise((res) => c.toBlob((b) => res(b!), "image/jpeg", 0.9));
}
