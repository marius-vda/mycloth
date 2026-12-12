import type { Item, Outfit, Profile } from "../types";

/**
 * Everything the app reads or writes goes through this interface.
 * Today it is backed by IndexedDB on the device (idbStore.ts); at the social
 * milestone a Supabase implementation can be added without touching the UI.
 */
export interface Store {
  listItems(): Promise<Item[]>;
  putItem(item: Item): Promise<void>;
  deleteItem(id: string): Promise<void>;
  listOutfits(): Promise<Outfit[]>;
  putOutfit(outfit: Outfit): Promise<void>;
  deleteOutfit(id: string): Promise<void>;
  getProfile(): Promise<Profile>;
  putProfile(profile: Profile): Promise<void>;
}

export const newId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
