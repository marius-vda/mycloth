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

/** Outfit builder slots: each slot accepts some categories. */
export const SLOTS: { id: string; label: string; categories: string[]; multi: boolean }[] = [
  { id: "head", label: "Head", categories: ["hats", "eyewear", "hair"], multi: true },
  { id: "outer", label: "Outerwear", categories: ["outerwear", "suits"], multi: false },
  { id: "top", label: "Top", categories: ["tops", "dresses", "sportswear", "suits"], multi: true },
  { id: "bottom", label: "Bottom", categories: ["bottoms", "sportswear", "suits", "swimwear"], multi: false },
  { id: "shoes", label: "Shoes & socks", categories: ["shoes", "socks"], multi: true },
  { id: "extras", label: "Accessories", categories: ["jewelry", "watches", "bags", "belts", "scarves", "gloves", "ties", "underwear", "sleepwear", "other"], multi: true },
];
