import { useMemo, useState } from "react";
import type { Store } from "../data/store";
import { newId } from "../data/store";
import { firstFreePin, setPin } from "../lib/filter";
import { SLOTS, categoryLabel } from "../taxonomy";
import type { Item, Outfit } from "../types";
import { BlobImg } from "./ItemImage";
import { Sheet } from "./Sheet";

/** Build an outfit slot by slot: head, outerwear, top, bottom, shoes, accessories. */
export function OutfitEditor({ outfit, outfits, items, store, onSaved, onClose }: {
  outfit?: Outfit;
  outfits: Outfit[];
  items: Item[];
  store: Store;
  onSaved: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(outfit?.name ?? "");
  const [chosen, setChosen] = useState(outfit?.items ?? []);
  const [pinned, setPinned] = useState(outfit?.pin !== undefined);
  const [picking, setPicking] = useState<string>();
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  const toggle = (slot: string, itemId: string) => {
    const multi = SLOTS.find((s) => s.id === slot)!.multi;
    const has = chosen.some((x) => x.slot === slot && x.itemId === itemId);
    if (has) setChosen(chosen.filter((x) => !(x.slot === slot && x.itemId === itemId)));
    else {
      const rest = multi ? chosen : chosen.filter((x) => x.slot !== slot);
      setChosen([...rest.filter((x) => x.itemId !== itemId), { slot, itemId }]);
      if (!multi) setPicking(undefined);
    }
  };

  const save = async () => {
    const now = Date.now();
    const base: Outfit = { id: outfit?.id ?? newId(), name: name.trim(), items: chosen, pin: outfit?.pin, createdAt: outfit?.createdAt ?? now, updatedAt: now };
    let all = [...outfits.filter((o) => o.id !== base.id), base];
    if (pinned && base.pin === undefined) {
      const free = firstFreePin(all);
      if (free === undefined) alert("Your Top 4 is full. Unpin one on your profile first; this outfit is saved without a pin.");
      else all = setPin(all, base.id, free);
    }
    if (!pinned) all = setPin(all, base.id, undefined);
    await store.putOutfit(all.find((o) => o.id === base.id)!);
    onSaved();
    onClose();
  };

  const remove = async () => {
    if (!outfit || !confirm("Delete this outfit?")) return;
    await store.deleteOutfit(outfit.id);
    onSaved();
    onClose();
  };

  const slot = SLOTS.find((s) => s.id === picking);
  const options = slot ? items.filter((i) => slot.categories.includes(i.category)) : [];

  return (
    <Sheet title={outfit ? "Edit outfit" : "New outfit"} onClose={onClose} actions={<button className="primary" disabled={chosen.length === 0} onClick={save}>Save</button>}>
      <input value={name} placeholder="Outfit name, e.g. Friday drinks" onChange={(e) => setName(e.target.value)} />

      <div className="slots">
        {SLOTS.map((s) => {
          const inSlot = chosen.filter((x) => x.slot === s.id).map((x) => byId.get(x.itemId)).filter((i): i is Item => !!i);
          return (
            <div key={s.id} className="slot">
              <span className="field-label">{s.label}</span>
              <div className="slot-row">
                {inSlot.map((i) => (
                  <button key={i.id} className="slot-item" onClick={() => toggle(s.id, i.id)} title="Tap to remove">
                    <BlobImg blob={i.image} />
                  </button>
                ))}
                {(s.multi || inSlot.length === 0) && (
                  <button className="slot-add" onClick={() => setPicking(s.id)}>+</button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <label className="toggle">
        <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} /> Pin to my Top 4
      </label>
      {outfit && <button className="danger" onClick={remove}>Delete outfit</button>}

      {slot && (
        <Sheet title={`Pick ${slot.label.toLowerCase()}`} onClose={() => setPicking(undefined)} actions={<button className="primary" onClick={() => setPicking(undefined)}>Done</button>}>
          {options.length === 0 ? (
            <p className="muted">No items for this slot yet. Add some in your closet.</p>
          ) : (
            <div className="grid">
              {options.map((i) => {
                const on = chosen.some((x) => x.slot === slot.id && x.itemId === i.id);
                return (
                  <button key={i.id} className={`tile ${on ? "selected" : ""}`} onClick={() => toggle(slot.id, i.id)}>
                    <BlobImg blob={i.image} />
                    <span className="tile-label">{i.brand || i.subtype || categoryLabel(i.category)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </Sheet>
      )}
    </Sheet>
  );
}
