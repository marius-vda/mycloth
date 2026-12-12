export type Season = "spring" | "summer" | "autumn" | "winter";

export interface Item {
  id: string;
  /** Top-level category id from taxonomy.ts, e.g. "tops". */
  category: string;
  /** Optional sub-type id, e.g. "t-shirt" or "ring". */
  subtype?: string;
  color: string;
  pattern?: string;
  brand: string;
  seasons: Season[];
  /** The photo shown in the app (background removed when that worked). */
  image: Blob;
  /** The untouched photo, kept so the cut-out can be touched up later. */
  original?: Blob;
  createdAt: number;
}

export interface Outfit {
  id: string;
  name: string;
  /** Which item sits in which builder slot (see SLOTS in taxonomy.ts). */
  items: { itemId: string; slot: string }[];
  /** Position in the profile's Top 4 (0-3), or undefined if not pinned. */
  pin?: number;
  createdAt: number;
  updatedAt: number;
}

export interface Profile {
  name: string;
  bio: string;
}
