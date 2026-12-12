import { useMemo, useState } from "react";
import { filterItems, type ItemFilter } from "../lib/filter";
import { CATEGORIES, COLORS, SEASONS, categoryLabel } from "../taxonomy";
import type { Item } from "../types";
import { BlobImg } from "./ItemImage";

export function Closet({ items, onAdd, onOpen }: { items: Item[]; onAdd: (files: File[]) => void; onOpen: (item: Item) => void }) {
  const [f, setF] = useState<ItemFilter>({});
  const shown = useMemo(() => filterItems(items, f), [items, f]);
  // Only offer filters for categories and colours you actually own.
  const cats = CATEGORIES.filter((c) => items.some((i) => i.category === c.id));
  const colors = COLORS.filter((c) => items.some((i) => i.color === c.name));

  return (
    <div className="page">
      <header className="page-head">
        <h1>Closet <span className="muted">{items.length}</span></h1>
      </header>

      {items.length > 0 && (
        <div className="filters">
          <input type="search" placeholder="Search brand or type" value={f.text ?? ""} onChange={(e) => setF({ ...f, text: e.target.value })} />
          <div className="chips scroll">
            <button className={`chip ${!f.category ? "on" : ""}`} onClick={() => setF({ ...f, category: undefined })}>All</button>
            {cats.map((c) => (
              <button key={c.id} className={`chip ${f.category === c.id ? "on" : ""}`} onClick={() => setF({ ...f, category: f.category === c.id ? undefined : c.id })}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="chips scroll">
            {SEASONS.map((s) => (
              <button key={s} className={`chip small ${f.season === s ? "on" : ""}`} onClick={() => setF({ ...f, season: f.season === s ? undefined : s })}>
                {s[0].toUpperCase() + s.slice(1)}
              </button>
            ))}
            {colors.map((c) => (
              <button
                key={c.name}
                aria-label={c.name}
                title={c.name}
                className={`swatch small ${f.color === c.name ? "on" : ""}`}
                style={{ background: c.hex }}
                onClick={() => setF({ ...f, color: f.color === c.name ? undefined : c.name })}
              />
            ))}
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty">
          <p>Your closet is empty.</p>
          <p className="muted">Tap + to snap or upload photos. You can pick many at once.</p>
        </div>
      ) : (
        <div className="grid">
          {shown.map((i) => (
            <button key={i.id} className="tile" onClick={() => onOpen(i)}>
              <BlobImg blob={i.image} alt={i.subtype ?? categoryLabel(i.category)} />
              <span className="tile-label">{i.brand || i.subtype || categoryLabel(i.category)}</span>
            </button>
          ))}
          {shown.length === 0 && <p className="muted">Nothing matches these filters.</p>}
        </div>
      )}

      <label className="fab" aria-label="Add items">
        +
        <input
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (files.length) onAdd(files);
          }}
        />
      </label>
    </div>
  );
}
