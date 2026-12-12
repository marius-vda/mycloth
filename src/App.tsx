import { useCallback, useEffect, useMemo, useState } from "react";
import { AddItems } from "./components/AddItems";
import { Closet } from "./components/Closet";
import { EditItem } from "./components/EditItem";
import { OutfitEditor } from "./components/OutfitEditor";
import { Outfits } from "./components/Outfits";
import { ProfilePage } from "./components/ProfilePage";
import { createIdbStore } from "./data/idbStore";
import type { Item, Outfit, Profile } from "./types";

const store = createIdbStore();
type Tab = "closet" | "outfits" | "profile";

export default function App() {
  const [tab, setTab] = useState<Tab>("closet");
  const [items, setItems] = useState<Item[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [profile, setProfile] = useState<Profile>({ name: "", bio: "" });
  const [adding, setAdding] = useState<File[]>();
  const [editingItem, setEditingItem] = useState<Item>();
  const [editingOutfit, setEditingOutfit] = useState<Outfit | "new">();

  const reload = useCallback(async () => {
    const [i, o, p] = await Promise.all([store.listItems(), store.listOutfits(), store.getProfile()]);
    setItems(i);
    setOutfits(o);
    setProfile(p);
  }, []);
  useEffect(() => {
    reload();
    navigator.storage?.persist?.(); // ask the browser not to clear our data
  }, [reload]);

  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const brands = useMemo(() => [...new Set(items.map((i) => i.brand).filter(Boolean))].sort(), [items]);

  return (
    <div className="app">
      <main>
        {tab === "closet" && <Closet items={items} onAdd={setAdding} onOpen={setEditingItem} />}
        {tab === "outfits" && <Outfits outfits={outfits} items={byId} onNew={() => setEditingOutfit("new")} onOpen={setEditingOutfit} />}
        {tab === "profile" && <ProfilePage profile={profile} outfits={outfits} items={byId} store={store} onSaved={reload} />}
      </main>

      <nav className="tabs">
        {(["closet", "outfits", "profile"] as Tab[]).map((t) => (
          <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </nav>

      {adding && <AddItems files={adding} store={store} brands={brands} onSaved={reload} onClose={() => setAdding(undefined)} />}
      {editingItem && <EditItem item={editingItem} store={store} brands={brands} onSaved={reload} onClose={() => setEditingItem(undefined)} />}
      {editingOutfit && (
        <OutfitEditor
          outfit={editingOutfit === "new" ? undefined : editingOutfit}
          outfits={outfits}
          items={items}
          store={store}
          onSaved={reload}
          onClose={() => setEditingOutfit(undefined)}
        />
      )}
    </div>
  );
}
