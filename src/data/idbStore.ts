import { openDB, type IDBPDatabase } from "idb";
import type { Item, Outfit, Profile } from "../types";
import type { Store } from "./store";

const DEFAULT_PROFILE: Profile = { name: "", bio: "" };

export function createIdbStore(dbName = "mycloth"): Store {
  let dbPromise: Promise<IDBPDatabase> | undefined;
  const db = () =>
    (dbPromise ??= openDB(dbName, 1, {
      upgrade(d) {
        d.createObjectStore("items", { keyPath: "id" });
        d.createObjectStore("outfits", { keyPath: "id" });
        d.createObjectStore("meta");
      },
    }));

  return {
    async listItems() {
      const all = (await (await db()).getAll("items")) as Item[];
      return all.sort((a, b) => b.createdAt - a.createdAt);
    },
    async putItem(item) {
      await (await db()).put("items", item);
    },
    async deleteItem(id) {
      const d = await db();
      const tx = d.transaction(["items", "outfits"], "readwrite");
      await tx.objectStore("items").delete(id);
      // Remove the item from every outfit that used it.
      const outfits = (await tx.objectStore("outfits").getAll()) as Outfit[];
      for (const o of outfits) {
        if (o.items.some((x) => x.itemId === id)) {
          await tx.objectStore("outfits").put({ ...o, items: o.items.filter((x) => x.itemId !== id) });
        }
      }
      await tx.done;
    },
    async listOutfits() {
      const all = (await (await db()).getAll("outfits")) as Outfit[];
      return all.sort((a, b) => b.updatedAt - a.updatedAt);
    },
    async putOutfit(outfit) {
      await (await db()).put("outfits", outfit);
    },
    async deleteOutfit(id) {
      await (await db()).delete("outfits", id);
    },
    async getProfile() {
      return ((await (await db()).get("meta", "profile")) as Profile) ?? DEFAULT_PROFILE;
    },
    async putProfile(profile) {
      await (await db()).put("meta", profile, "profile");
    },
  };
}
