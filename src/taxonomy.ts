export interface Category {
  id: string;
  label: string;
  subtypes: string[];
}

/** Broad clothing taxonomy. Subtypes are optional refinements. */
export const CATEGORIES: Category[] = [
  { id: "tops", label: "Tops", subtypes: ["T-shirt", "Shirt", "Blouse", "Polo", "Tank top", "Sweater", "Hoodie", "Cardigan", "Sweatshirt"] },
  { id: "bottoms", label: "Bottoms", subtypes: ["Jeans", "Trousers", "Chinos", "Shorts", "Skirt", "Leggings", "Joggers"] },
  { id: "dresses", label: "Dresses & jumpsuits", subtypes: ["Dress", "Jumpsuit", "Romper"] },
  { id: "outerwear", label: "Outerwear", subtypes: ["Jacket", "Coat", "Blazer", "Parka", "Vest", "Raincoat"] },
  { id: "suits", label: "Suits", subtypes: ["Suit", "Suit jacket", "Suit trousers"] },
  { id: "shoes", label: "Shoes", subtypes: ["Sneakers", "Boots", "Loafers", "Heels", "Sandals", "Flats", "Dress shoes", "Slippers"] },
  { id: "socks", label: "Socks & tights", subtypes: ["Socks", "Tights", "Stockings"] },
  { id: "underwear", label: "Underwear", subtypes: ["Briefs", "Boxers", "Bra", "Undershirt"] },
  { id: "sleepwear", label: "Sleep & lounge", subtypes: ["Pyjamas", "Robe", "Loungewear"] },
  { id: "swimwear", label: "Swimwear", subtypes: ["Swimsuit", "Bikini", "Swim shorts"] },
  { id: "sportswear", label: "Sportswear", subtypes: ["Sports top", "Sports bottoms", "Sports bra"] },
  { id: "jewelry", label: "Jewelry", subtypes: ["Ring", "Necklace", "Earrings", "Bracelet", "Anklet", "Brooch", "Piercing"] },
  { id: "watches", label: "Watches", subtypes: ["Watch", "Smartwatch"] },
  { id: "hats", label: "Hats", subtypes: ["Cap", "Beanie", "Bucket hat", "Fedora", "Sun hat"] },
  { id: "bags", label: "Bags", subtypes: ["Backpack", "Tote", "Handbag", "Crossbody", "Clutch", "Wallet"] },
  { id: "belts", label: "Belts", subtypes: ["Belt", "Suspenders"] },
  { id: "scarves", label: "Scarves", subtypes: ["Scarf", "Shawl", "Bandana"] },
  { id: "gloves", label: "Gloves", subtypes: ["Gloves", "Mittens"] },
  { id: "eyewear", label: "Eyewear", subtypes: ["Sunglasses", "Glasses"] },
  { id: "ties", label: "Ties", subtypes: ["Tie", "Bow tie", "Pocket square"] },
  { id: "hair", label: "Hair accessories", subtypes: ["Hair clip", "Headband", "Scrunchie"] },
  { id: "other", label: "Other", subtypes: [] },
];

export const categoryLabel = (id: string) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? id;

/** Named colours with a reference RGB used for automatic colour detection. */
export const COLORS: { name: string; hex: string }[] = [
  { name: "Black", hex: "#1a1a1a" },
  { name: "White", hex: "#f4f4f4" },
  { name: "Grey", hex: "#8c8c8c" },
  { name: "Beige", hex: "#d8c6a5" },
  { name: "Brown", hex: "#7a4e2d" },
  { name: "Red", hex: "#c62828" },
  { name: "Pink", hex: "#ec8fb4" },
  { name: "Orange", hex: "#ef7d22" },
  { name: "Yellow", hex: "#f2cf3a" },
  { name: "Green", hex: "#3d8b4a" },
  { name: "Olive", hex: "#6b6b2e" },
  { name: "Blue", hex: "#2f5fb3" },
  { name: "Navy", hex: "#1f2a4d" },
  { name: "Light blue", hex: "#9cc3e6" },
  { name: "Purple", hex: "#7b4ea3" },
  { name: "Gold", hex: "#c9a43b" },
  { name: "Silver", hex: "#c0c4c8" },
  { name: "Multi", hex: "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)" },
];

export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;

export interface Slot {
  id: string;
  label: string;
  categories: string[];
  /** If set, only items with one of these sub-types (or no sub-type) fit. */
  subtypes?: string[];
  multi: boolean;
  /** Where it sits on the outfit board, in % of board width/height. */
  box: { x: number; y: number; w: number; h: number };
}

/**
 * Outfit spots, laid out like a flat-lay of a person: head at the top, layers in
 * the middle, shoes at the bottom and each accessory roughly where it is worn.
 */
export const SLOTS: Slot[] = [
  { id: "hat", label: "Hat", categories: ["hats", "hair"], multi: false, box: { x: 37, y: 0, w: 26, h: 11 } },
  { id: "earrings", label: "Earrings", categories: ["jewelry"], subtypes: ["Earrings", "Piercing"], multi: false, box: { x: 18, y: 2, w: 16, h: 10 } },
  { id: "glasses", label: "Glasses", categories: ["eyewear"], multi: false, box: { x: 66, y: 2, w: 18, h: 10 } },
  { id: "necklace", label: "Necklace", categories: ["jewelry"], subtypes: ["Necklace", "Brooch"], multi: true, box: { x: 39, y: 11.5, w: 22, h: 8 } },
  { id: "scarf", label: "Scarf / tie", categories: ["scarves", "ties"], multi: false, box: { x: 78, y: 13, w: 21, h: 17 } },
  { id: "outer", label: "Outerwear", categories: ["outerwear", "suits"], multi: false, box: { x: 1, y: 14, w: 34, h: 36 } },
  { id: "top", label: "Top / dress", categories: ["tops", "dresses", "sportswear", "suits", "swimwear", "underwear", "sleepwear"], multi: true, box: { x: 35, y: 20, w: 42, h: 32 } },
  { id: "watch", label: "Watch", categories: ["watches"], multi: false, box: { x: 80, y: 32, w: 18, h: 10 } },
  { id: "ring", label: "Rings", categories: ["jewelry"], subtypes: ["Ring"], multi: true, box: { x: 80, y: 43, w: 18, h: 8 } },
  { id: "bracelet", label: "Bracelets", categories: ["jewelry"], subtypes: ["Bracelet", "Anklet"], multi: true, box: { x: 1, y: 51, w: 17, h: 9 } },
  { id: "belt", label: "Belt", categories: ["belts"], multi: false, box: { x: 37, y: 52.5, w: 38, h: 5 } },
  { id: "gloves", label: "Gloves", categories: ["gloves"], multi: false, box: { x: 1, y: 61, w: 17, h: 12 } },
  { id: "bottom", label: "Bottom", categories: ["bottoms", "sportswear", "suits", "swimwear", "underwear", "sleepwear"], multi: false, box: { x: 35, y: 58, w: 42, h: 27 } },
  { id: "bag", label: "Bag", categories: ["bags"], multi: false, box: { x: 79, y: 54, w: 20, h: 20 } },
  { id: "socks", label: "Socks", categories: ["socks"], multi: false, box: { x: 18, y: 87, w: 16, h: 13 } },
  { id: "shoes", label: "Shoes", categories: ["shoes"], multi: false, box: { x: 36, y: 86, w: 40, h: 14 } },
  { id: "extra", label: "Other", categories: ["jewelry", "other", "ties", "hair", "underwear", "sleepwear"], multi: true, box: { x: 79, y: 77, w: 20, h: 23 } },
];

/** Older outfits used broader spots; map them to the new ones. */
const LEGACY_SLOTS: Record<string, string> = { head: "hat", extras: "extra" };
export const slotById = (id: string) => SLOTS.find((s) => s.id === (LEGACY_SLOTS[id] ?? id)) ?? SLOTS[SLOTS.length - 1];

export const fitsSlot = (slot: Slot, item: { category: string; subtype?: string }) =>
  slot.categories.includes(item.category) &&
  (!slot.subtypes || item.category !== "jewelry" || !item.subtype || slot.subtypes.includes(item.subtype));

/** How to photograph each kind of item so every item looks the same in the app. */
export const SHOOTING_TIPS: Record<string, string> = {
  tops: "Lay it flat, front up, sleeves spread out to the sides.",
  outerwear: "Lay it flat and closed, sleeves spread out to the sides.",
  suits: "Lay it flat, front up, sleeves spread out to the sides.",
  sportswear: "Lay it flat, front up, sleeves or legs straight.",
  dresses: "Lay it flat, front up, straps and sleeves out to the sides.",
  bottoms: "Lay them flat, front up, legs straight and side by side.",
  swimwear: "Lay it flat, front up.",
  shoes: "Shoot one shoe from the side, toe pointing left.",
  socks: "Lay them flat side by side, toes pointing left.",
};
export const DEFAULT_TIP = "Lay it flat on a plain surface that contrasts with the item, shot from straight above.";
