import type { Item, Outfit, Season } from "../types";

export interface ItemFilter {
  category?: string;
  color?: string;
  season?: Season;
  /** Free text matched against brand and subtype. */
  text?: string;
}

export function filterItems(items: Item[], f: ItemFilter): Item[] {
  const text = f.text?.trim().toLowerCase();
  return items.filter(
    (i) =>
      (!f.category || i.category === f.category) &&
      (!f.color || i.color === f.color) &&
      (!f.season || i.seasons.length === 0 || i.seasons.includes(f.season)) &&
      (!text || `${i.brand} ${i.subtype ?? ""} ${i.pattern ?? ""}`.toLowerCase().includes(text)),
  );
}

/** Pin an outfit into the Top 4 slot `pos`, or unpin it with pos = undefined. */
export function setPin(outfits: Outfit[], id: string, pos: number | undefined): Outfit[] {
  if (pos !== undefined && (pos < 0 || pos > 3)) throw new Error("Top 4 position must be 0-3");
  return outfits.map((o) => {
    if (o.id === id) return { ...o, pin: pos };
    if (pos !== undefined && o.pin === pos) return { ...o, pin: undefined }; // replaced
    return o;
  });
}

/** The Top 4 as an array of length 4 (empty positions are undefined). */
export function topFour(outfits: Outfit[]): (Outfit | undefined)[] {
  return [0, 1, 2, 3].map((p) => outfits.find((o) => o.pin === p));
}

export function firstFreePin(outfits: Outfit[]): number | undefined {
  const t = topFour(outfits);
  const i = t.findIndex((o) => !o);
  return i === -1 ? undefined : i;
}
