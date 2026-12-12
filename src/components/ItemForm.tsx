import { useEffect, useRef } from "react";
import { PATTERNS } from "../lib/autotag";
import { CATEGORIES, COLORS, SEASONS } from "../taxonomy";
import type { Season } from "../types";

export interface ItemDraft {
  category: string;
  subtype?: string;
  color: string;
  pattern?: string;
  brand: string;
  seasons: Season[];
}

/** Category, sub-type, colour, brand and season pickers. All taps, minimal typing. */
export function ItemFields({ draft, onChange, brands }: { draft: ItemDraft; onChange: (d: ItemDraft) => void; brands: string[] }) {
  const cat = CATEGORIES.find((c) => c.id === draft.category);
  const set = (patch: Partial<ItemDraft>) => onChange({ ...draft, ...patch });
  const catRef = useRef<HTMLDivElement>(null);

  // Keep the selected category visible in the scrolling row.
  useEffect(() => {
    catRef.current?.querySelector(".chip.on")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, []);

  return (
    <div className="fields">
      <label className="field-label">Category</label>
      <div className="chips scroll" ref={catRef}>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`chip ${draft.category === c.id ? "on" : ""}`} onClick={() => set({ category: c.id, subtype: undefined })}>
            {c.label}
          </button>
        ))}
      </div>

      {cat && cat.subtypes.length > 0 && (
        <div className="chips wrap">
          {cat.subtypes.map((s) => (
            <button key={s} className={`chip small ${draft.subtype === s ? "on" : ""}`} onClick={() => set({ subtype: draft.subtype === s ? undefined : s })}>
              {s}
            </button>
          ))}
        </div>
      )}

      <label className="field-label">Colour</label>
      <div className="swatches">
        {COLORS.map((c) => (
          <button
            key={c.name}
            title={c.name}
            aria-label={c.name}
            className={`swatch ${draft.color === c.name ? "on" : ""}`}
            style={{ background: c.hex }}
            onClick={() => set({ color: c.name })}
          />
        ))}
        <span className="swatch-name">{draft.color || "Pick one"}</span>
      </div>

      <label className="field-label">Pattern</label>
      <div className="chips scroll">
        {PATTERNS.map((p) => (
          <button key={p} className={`chip small ${draft.pattern === p ? "on" : ""}`} onClick={() => set({ pattern: draft.pattern === p ? undefined : p })}>{p}</button>
        ))}
      </div>

      <label className="field-label">Brand</label>
      <input list="brands" value={draft.brand} placeholder="Optional" onChange={(e) => set({ brand: e.target.value })} />
      <datalist id="brands">{brands.map((b) => <option key={b} value={b} />)}</datalist>

      <label className="field-label">Season <span className="muted">(none = all year)</span></label>
      <div className="chips wrap">
        {SEASONS.map((s) => (
          <button
            key={s}
            className={`chip small ${draft.seasons.includes(s) ? "on" : ""}`}
            onClick={() => set({ seasons: draft.seasons.includes(s) ? draft.seasons.filter((x) => x !== s) : [...draft.seasons, s] })}
          >
            {s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
