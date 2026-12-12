import type { Season } from "../types";

const COLD = ["Coat", "Parka", "Sweater", "Hoodie", "Cardigan", "Sweatshirt", "Boots", "Beanie", "Gloves", "Mittens", "Scarf", "Shawl", "Tights"];
const WARM = ["Shorts", "Tank top", "Sandals", "Swimsuit", "Bikini", "Swim shorts", "Sun hat", "Sunglasses", "Romper"];

/** A sensible season guess from what the item is. Empty = all year. */
export function guessSeasons(category: string, subtype?: string): Season[] {
  if (category === "gloves" || category === "scarves" || (subtype && COLD.includes(subtype))) return ["autumn", "winter"];
  if (category === "swimwear" || (subtype && WARM.includes(subtype))) return ["spring", "summer"];
  return [];
}
