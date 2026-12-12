import { useState } from "react";
import type { Store } from "../data/store";
import type { Item } from "../types";
import { BlobImg } from "./ItemImage";
import { ItemFields, type ItemDraft } from "./ItemForm";
import { Sheet } from "./Sheet";

export function EditItem({ item, store, brands, onSaved, onClose }: { item: Item; store: Store; brands: string[]; onSaved: () => void; onClose: () => void }) {
  const [draft, setDraft] = useState<ItemDraft>({ category: item.category, subtype: item.subtype, color: item.color, brand: item.brand, seasons: item.seasons });

  const save = async () => {
    await store.putItem({ ...item, ...draft, brand: draft.brand.trim() });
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
      <div className="preview checker"><BlobImg blob={item.image} /></div>
      <ItemFields draft={draft} onChange={setDraft} brands={brands} />
      <button className="danger" onClick={remove}>Delete item</button>
    </Sheet>
  );
}
