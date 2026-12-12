import { COLORS } from "../taxonomy";

const hexToRgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Name of the palette colour closest to an RGB value. */
export function nearestColorName(r: number, g: number, b: number): string {
  let best = COLORS[0].name;
  let bestDist = Infinity;
  for (const c of COLORS) {
    if (!c.hex.startsWith("#")) continue; // "Multi" has no single RGB
    const [cr, cg, cb] = hexToRgb(c.hex);
    // Weighted distance roughly matching how eyes perceive colour.
    const d = 2 * (r - cr) ** 2 + 4 * (g - cg) ** 2 + 3 * (b - cb) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = c.name;
    }
  }
  return best;
}

/**
 * Guess the main colour of the garment from RGBA pixels. Transparent pixels
 * (the removed background) are ignored. Returns undefined if nothing is visible.
 */
export function dominantColor(rgba: Uint8ClampedArray): string | undefined {
  const counts = new Map<string, number>();
  for (let i = 0; i < rgba.length; i += 4 * 3) {
    if (rgba[i + 3] < 200) continue;
    const name = nearestColorName(rgba[i], rgba[i + 1], rgba[i + 2]);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  let best: string | undefined;
  let max = 0;
  for (const [name, n] of counts) if (n > max) [best, max] = [name, n];
  return best;
}
