import { useState } from "react";
import type { Store } from "../data/store";
import type { Item } from "../types";
import { BlobImg } from "./ItemImage";
import { ItemFields, type ItemDraft } from "./ItemForm";
import { Sheet } from "./Sheet";
import { TouchUp } from "./TouchUp";

export function EditItem({ item, store, brands, onSaved, onClose }: { item: Item; store: Store; brands: string[]; onSaved: () => void; onClose: () => void }) {
  const [image, setImage] = useState(item.image);
  const [touching, setTouching] = useState(false);
  const [draft, setDraft] = useState<ItemDraft>({ category: item.category, subtype: item.subtype, color: item.color, pattern: item.pattern, brand: item.brand, seasons: item.seasons });

  const save = async () => {
    await store.putItem({ ...item, ...draft, image, brand: draft.brand.trim() });
    onSaved();
    onClose();
  };
  const remove = async () => {
    if (!confirm("Delete this item? It is also removed from your outfits.")) return;
    await store.deleteItem(item.id);
    onSaved();
    onClose();
  };

  return (
    <Sheet title="Edit item" onClose={onClose} actions={<button className="primary" onClick={save}>Save</button>}>
      <div className="preview checker"><BlobImg blob={image} /></div>
      {item.original && <button className="secondary" onClick={() => setTouching(true)}>✏️ Touch up with your finger</button>}
      <ItemFields draft={draft} onChange={setDraft} brands={brands} />
      <button className="danger" onClick={remove}>Delete item</button>
      {touching && item.original && (
        <TouchUp photo={item.original} onClose={() => setTouching(false)} onDone={(b) => { setImage(b); setTouching(false); }} />
      )}
    </Sheet>
  );
}
