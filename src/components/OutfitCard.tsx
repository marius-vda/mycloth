import type { Item, Outfit } from "../types";
import { BlobImg } from "./ItemImage";

/** A small collage of an outfit's items. */
export function OutfitCard({ outfit, items, onClick }: { outfit: Outfit; items: Map<string, Item>; onClick?: () => void }) {
  const pics = outfit.items.map((x) => items.get(x.itemId)).filter((i): i is Item => !!i).slice(0, 4);
  return (
    <button className="outfit-card" onClick={onClick}>
      <div className={`collage n${pics.length}`}>
        {pics.map((i) => <BlobImg key={i.id} blob={i.image} />)}
      </div>
      <span className="tile-label">{outfit.pin !== undefined ? "★ " : ""}{outfit.name || "Untitled"}</span>
    </button>
  );
}
