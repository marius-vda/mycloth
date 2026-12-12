import type { Item, Outfit } from "../types";
import { OutfitCard } from "./OutfitCard";

export function Outfits({ outfits, items, onNew, onOpen }: { outfits: Outfit[]; items: Map<string, Item>; onNew: () => void; onOpen: (o: Outfit) => void }) {
  return (
    <div className="page">
      <header className="page-head"><h1>Outfits <span className="muted">{outfits.length}</span></h1></header>
      {outfits.length === 0 ? (
        <div className="empty">
          <p>No outfits yet.</p>
          <p className="muted">{items.size === 0 ? "Add a few items to your closet first." : "Tap + to put one together."}</p>
        </div>
      ) : (
        <div className="grid two">
          {outfits.map((o) => <OutfitCard key={o.id} outfit={o} items={items} onClick={() => onOpen(o)} />)}
        </div>
      )}
      <button className="fab" aria-label="New outfit" onClick={onNew}>+</button>
    </div>
  );
}
