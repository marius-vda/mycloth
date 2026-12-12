import { useEffect, useState } from "react";
import type { Store } from "../data/store";
import { setPin, topFour } from "../lib/filter";
import type { Item, Outfit, Profile } from "../types";
import { OutfitCard } from "./OutfitCard";
import { Sheet } from "./Sheet";

export function ProfilePage({ profile, outfits, items, store, onSaved }: { profile: Profile; outfits: Outfit[]; items: Map<string, Item>; store: Store; onSaved: () => void }) {
  const [p, setP] = useState(profile);
  const [choosingPos, setChoosingPos] = useState<number>();
  useEffect(() => setP(profile), [profile]);

  const pin = async (id: string, pos: number | undefined) => {
    const next = setPin(outfits, id, pos);
    // Save only outfits whose pin changed.
    for (const o of next) if (o.pin !== outfits.find((x) => x.id === o.id)?.pin) await store.putOutfit(o);
    setChoosingPos(undefined);
    onSaved();
  };

  const top = topFour(outfits);
  const initials = (p.name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="page">
      <div className="profile-head">
        <div className="avatar">{initials}</div>
        <div className="profile-fields">
          <input className="name-input" value={p.name} placeholder="Your name" onChange={(e) => setP({ ...p, name: e.target.value })} onBlur={() => store.putProfile(p).then(onSaved)} />
          <input value={p.bio} placeholder="A line about your style" onChange={(e) => setP({ ...p, bio: e.target.value })} onBlur={() => store.putProfile(p).then(onSaved)} />
          <span className="muted">{items.size} items · {outfits.length} outfits</span>
        </div>
      </div>

      <h2 className="section">Top 4 outfits</h2>
      <div className="grid two">
        {top.map((o, pos) =>
          o ? (
            <div key={pos} className="top-slot">
              <OutfitCard outfit={o} items={items} onClick={() => setChoosingPos(pos)} />
            </div>
          ) : (
            <button key={pos} className="top-empty" onClick={() => setChoosingPos(pos)}>+ Pin an outfit</button>
          ),
        )}
      </div>

      {choosingPos !== undefined && (
        <Sheet title={`Top 4, spot ${choosingPos + 1}`} onClose={() => setChoosingPos(undefined)}>
          {top[choosingPos] && <button className="danger" onClick={() => pin(top[choosingPos]!.id, undefined)}>Unpin "{top[choosingPos]!.name || "Untitled"}"</button>}
          {outfits.length === 0 ? (
            <p className="muted">Make an outfit first in the Outfits tab.</p>
          ) : (
            <div className="grid two">
              {outfits.filter((o) => o.pin !== choosingPos).map((o) => <OutfitCard key={o.id} outfit={o} items={items} onClick={() => pin(o.id, choosingPos)} />)}
            </div>
          )}
        </Sheet>
      )}
    </div>
  );
}
