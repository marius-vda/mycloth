import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { createIdbStore } from "../src/data/idbStore";
import { dominantColor, nearestColorName } from "../src/lib/color";
import { filterItems, firstFreePin, setPin, topFour } from "../src/lib/filter";
import type { Item, Outfit } from "../src/types";

const item = (p: Partial<Item>): Item => ({ id: "x", category: "tops", color: "Black", brand: "", seasons: [], image: new Blob(), createdAt: 0, ...p });
const outfit = (p: Partial<Outfit>): Outfit => ({ id: "o", name: "", items: [], createdAt: 0, updatedAt: 0, ...p });

describe("filterItems", () => {
  const items = [
    item({ id: "1", category: "tops", color: "Black", brand: "Uniqlo", subtype: "T-shirt", seasons: ["summer"] }),
    item({ id: "2", category: "shoes", color: "White", brand: "Nike" }),
    item({ id: "3", category: "jewelry", subtype: "Ring", color: "Gold", seasons: ["winter"] }),
  ];
  const ids = (xs: Item[]) => xs.map((i) => i.id);

  it("filters by category, colour and text", () => {
    expect(ids(filterItems(items, { category: "shoes" }))).toEqual(["2"]);
    expect(ids(filterItems(items, { color: "Gold" }))).toEqual(["3"]);
    expect(ids(filterItems(items, { text: "uniq" }))).toEqual(["1"]);
    expect(ids(filterItems(items, { text: "ring" }))).toEqual(["3"]);
  });

  it("treats items without seasons as all-year", () => {
    expect(ids(filterItems(items, { season: "summer" }))).toEqual(["1", "2"]);
  });
});

describe("Top 4 pins", () => {
  const os = [outfit({ id: "a", pin: 0 }), outfit({ id: "b" }), outfit({ id: "c" })];

  it("replaces whatever held that spot", () => {
    const next = setPin(os, "b", 0);
    expect(next.find((o) => o.id === "a")!.pin).toBeUndefined();
    expect(topFour(next)[0]!.id).toBe("b");
  });

  it("finds the first free spot and rejects bad positions", () => {
    expect(firstFreePin(os)).toBe(1);
    expect(firstFreePin([0, 1, 2, 3].map((p) => outfit({ id: String(p), pin: p })))).toBeUndefined();
    expect(() => setPin(os, "b", 4)).toThrow();
  });
});

describe("colour detection", () => {
  it("maps RGB to the nearest named colour", () => {
    expect(nearestColorName(250, 250, 250)).toBe("White");
    expect(nearestColorName(30, 40, 80)).toBe("Navy");
    expect(nearestColorName(200, 30, 30)).toBe("Red");
  });

  it("ignores transparent pixels", () => {
    const px = new Uint8ClampedArray(4 * 30);
    for (let i = 0; i < 30; i++) px.set(i < 20 ? [255, 255, 255, 0] : [200, 30, 30, 255], i * 4);
    expect(dominantColor(px)).toBe("Red");
  });
});

describe("IndexedDB store", () => {
  it("saves items and outfits, and deleting an item removes it from outfits", async () => {
    const s = createIdbStore("test-" + Math.random());
    await s.putItem(item({ id: "i1" }));
    await s.putItem(item({ id: "i2", createdAt: 5 }));
    await s.putOutfit(outfit({ id: "o1", items: [{ itemId: "i1", slot: "top" }, { itemId: "i2", slot: "top" }] }));
    expect((await s.listItems()).map((i) => i.id)).toEqual(["i2", "i1"]);

    await s.deleteItem("i1");
    expect((await s.listItems()).map((i) => i.id)).toEqual(["i2"]);
    expect((await s.listOutfits())[0].items).toEqual([{ itemId: "i2", slot: "top" }]);

    expect(await s.getProfile()).toEqual({ name: "", bio: "" });
    await s.putProfile({ name: "Marius", bio: "hi" });
    expect((await s.getProfile()).name).toBe("Marius");
  });
});

import { alphaBBox } from "../src/lib/trim";
import { SLOTS, fitsSlot, slotById } from "../src/taxonomy";

describe("standardising cut-outs", () => {
  it("finds the visible area of a transparent image", () => {
    const w = 10, h = 8, px = new Uint8ClampedArray(w * h * 4);
    for (const [x, y] of [[2, 3], [6, 5]]) px[(y * w + x) * 4 + 3] = 255;
    expect(alphaBBox(px, w, h)).toEqual({ x: 2, y: 3, w: 5, h: 3 });
    expect(alphaBBox(new Uint8ClampedArray(16), 2, 2)).toBeUndefined();
  });
});

describe("outfit spots", () => {
  const slot = (id: string) => SLOTS.find((s) => s.id === id)!;
  it("puts each jewelry type in its own spot", () => {
    expect(fitsSlot(slot("ring"), { category: "jewelry", subtype: "Ring" })).toBe(true);
    expect(fitsSlot(slot("ring"), { category: "jewelry", subtype: "Earrings" })).toBe(false);
    expect(fitsSlot(slot("earrings"), { category: "jewelry" })).toBe(true); // no sub-type: fits any jewelry spot
    expect(fitsSlot(slot("watch"), { category: "watches" })).toBe(true);
  });
  it("maps old outfit spots to new ones", () => {
    expect(slotById("head").id).toBe("hat");
    expect(slotById("extras").id).toBe("extra");
    expect(slotById("unknown").id).toBe("extra");
  });
  it("keeps every spot on the board", () => {
    for (const s of SLOTS) {
      expect(s.box.x + s.box.w).toBeLessThanOrEqual(100);
      expect(s.box.y + s.box.h).toBeLessThanOrEqual(100);
    }
  });
});

import { dilate, findPieces } from "../src/lib/split";
import { guessSeasons } from "../src/lib/seasons";

describe("one photo, many items", () => {
  const grid = (rows: string[]) => {
    const w = rows[0].length, h = rows.length;
    return { w, h, mask: Uint8Array.from(rows.join("").split(""), (c) => (c === "#" ? 1 : 0)) };
  };
  it("finds separate items in reading order and drops crumbs", () => {
    const { w, h, mask } = grid([
      "##....###.",
      "##....###.",
      "..........",
      ".#........",
      "....####..",
      "....####..",
    ]);
    const boxes = findPieces(mask, w, h, 3);
    expect(boxes.map((b) => [b.x, b.y, b.w, b.h])).toEqual([[0, 0, 2, 2], [6, 0, 3, 2], [4, 4, 4, 2]]);
  });
  it("joins parts separated by a one-pixel gap after dilating", () => {
    const { w, h, mask } = grid(["##.##", "##.##"]);
    expect(findPieces(mask, w, h, 1)).toHaveLength(2);
    expect(findPieces(dilate(mask, w, h, 1), w, h, 1)).toHaveLength(1);
  });
});

describe("season guess", () => {
  it("knows warm and cold items", () => {
    expect(guessSeasons("outerwear", "Coat")).toEqual(["autumn", "winter"]);
    expect(guessSeasons("bottoms", "Shorts")).toEqual(["spring", "summer"]);
    expect(guessSeasons("tops", "T-shirt")).toEqual([]);
  });
});
