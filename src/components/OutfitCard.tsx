import type { Item, Outfit } from "../types";
import { Look } from "./Look";

/** An outfit drawn on its standard board, with its name. */
export function OutfitCard({ outfit, items, onClick }: { outfit: Outfit; items: Map<string, Item>; onClick?: () => void }) {
  return (
    <button className="outfit-card" onClick={onClick}>
      <Look items={outfit.items} byId={items} />
      <span className="tile-label">{outfit.pin !== undefined ? "★ " : ""}{outfit.name || "Untitled"}</span>
    </button>
  );
}
