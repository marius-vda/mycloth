export interface Box { x: number; y: number; w: number; h: number; area: number; label: number }

/**
 * Find separate objects in a mask (1 = item, 0 = background) by flood-filling
 * connected regions. Regions smaller than `minArea` pixels (crumbs, shadows) are
 * dropped. `labels` is filled with each pixel's region number. Boxes come back in reading order: top to bottom, left to right.
 */
export function findPieces(mask: Uint8Array, w: number, h: number, minArea: number, labels = new Int32Array(w * h)): Box[] {
  const seen = labels;
  let next = 0;
  const boxes: Box[] = [];
  const stack: number[] = [];
  for (let start = 0; start < w * h; start++) {
    if (!mask[start] || seen[start]) continue;
    const label = ++next;
    let minX = w, minY = h, maxX = 0, maxY = 0, area = 0;
    stack.push(start);
    seen[start] = label;
    while (stack.length) {
      const i = stack.pop()!;
      const x = i % w, y = (i - x) / w;
      area++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
        if (j >= 0 && mask[j] && !seen[j]) {
          seen[j] = label;
          stack.push(j);
        }
      }
    }
    if (area >= minArea) boxes.push({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1, area, label });
  }
  // Rows first (items whose tops are within ~15% of the height count as one row), then left to right.
  const row = (b: Box) => Math.round(b.y / (h * 0.15));
  return boxes.sort((a, b) => row(a) - row(b) || a.x - b.x);
}

/** Grow the mask by `r` pixels so a garment with a thin gap (a strap, a lace) stays one piece. */
export function dilate(mask: Uint8Array, w: number, h: number, r = 1): Uint8Array {
  const out = new Uint8Array(mask);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < h) out[ny * w + nx] = 1;
        }
    }
  return out;
}
