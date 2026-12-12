import { SLOTS, slotById } from "../taxonomy";
import type { Item, Outfit } from "../types";
import { BlobImg } from "./ItemImage";

/**
 * Draws an outfit as a standardised flat-lay: every spot (hat, earrings, top,
 * watch, shoes...) has a fixed place, so all outfits are easy to compare.
 * In edit mode empty spots are shown and every spot can be tapped.
 */
export function Look({ items, byId, onTapSlot, edit = false }: {
  items: Outfit["items"];
  byId: Map<string, Item>;
  onTapSlot?: (slotId: string) => void;
  edit?: boolean;
}) {
  const bySlot = new Map<string, Item[]>();
  for (const x of items) {
    const item = byId.get(x.itemId);
    if (!item) continue;
    const id = slotById(x.slot).id;
    bySlot.set(id, [...(bySlot.get(id) ?? []), item]);
  }
  // A dress with nothing in "Bottom" gets the full body length.
  const longTop = !bySlot.has("bottom") && (bySlot.get("top") ?? []).some((i) => i.category === "dresses");

  return (
    <div className={`look ${edit ? "edit" : ""}`}>
      {SLOTS.map((s) => {
        const here = bySlot.get(s.id) ?? [];
        if (!edit && here.length === 0) return null;
        if (s.id === "bottom" && longTop && here.length === 0) return null;
        const box = s.id === "top" && longTop ? { ...s.box, h: 65 } : s.box;
        const style = { left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` };
        const Tag = onTapSlot ? "button" : "div";
        return (
          <Tag key={s.id} className={`spot ${here.length ? "filled" : ""}`} style={style} onClick={onTapSlot ? () => onTapSlot(s.id) : undefined}>
            {here.length ? here.map((i) => <BlobImg key={i.id} blob={i.image} />) : <span className="spot-label">{s.label}</span>}
          </Tag>
        );
      })}
    </div>
  );
}
