import { useEffect, useRef, useState } from "react";
import type { Store } from "../data/store";
import { newId } from "../data/store";
import { autoTag } from "../lib/autotag";
import { guessColor, removeBg, resizePhoto, splitItems, trimCutout } from "../lib/image";
import { guessSeasons } from "../lib/seasons";
import { DEFAULT_TIP, SHOOTING_TIPS } from "../taxonomy";
import type { Item } from "../types";
import { BlobImg } from "./ItemImage";
import { ItemFields, type ItemDraft } from "./ItemForm";
import { Sheet } from "./Sheet";
import { TouchUp } from "./TouchUp";

const LAST_KEY = "mycloth:lastDraft";

type BgState = "working" | "done" | "failed";

/** One thing to add: a raw file still to process, or a ready photo (+ cut-out). */
interface Entry {
  file?: File;
  photo?: Blob;
  cutout?: Blob;
  bg: BgState;
  /** Set when this entry is one of several items found in a single photo. */
  fromGroup?: number;
}

/**
 * Adds items one after another. Each photo is cut out; if it shows several
 * items (laid out with a little space between them) each becomes its own entry.
 * A free on-device AI fills in category, type, pattern and season; you only fix
 * mistakes. You can save before the cut-out is ready, it is swapped in later.
 */
export function AddItems({ files, store, brands, onSaved, onClose }: {
  files: File[];
  store: Store;
  brands: string[];
  onSaved: () => void;
  onClose: () => void;
}) {
  const [queue, setQueue] = useState<Entry[]>(() => files.map((file) => ({ file, bg: "working" })));
  const [index, setIndex] = useState(0);
  const [useOriginal, setUseOriginal] = useState(false);
  const [edited, setEdited] = useState<Blob>();
  const [touching, setTouching] = useState(false);
  const [tagging, setTagging] = useState(false);
  const [draft, setDraft] = useState<ItemDraft>(() => {
    const last = JSON.parse(localStorage.getItem(LAST_KEY) ?? "{}");
    return { category: last.category ?? "tops", seasons: [], color: "", brand: "" };
  });
  // Fields you changed by hand are never overwritten by a guess.
  const touched = useRef(new Set<string>());
  const pending = useRef<Promise<Blob> | undefined>(undefined);

  const entry = queue[index];
  const setEntry = (i: number, e: Partial<Entry>) => setQueue((q) => q.map((x, j) => (j === i ? { ...x, ...e } : x)));
  const guess = (patch: Partial<ItemDraft>) =>
    setDraft((d) => {
      const next = { ...d };
      for (const [k, v] of Object.entries(patch)) if (!touched.current.has(k)) (next as Record<string, unknown>)[k] = v;
      return next;
    });

  // Step 1: turn a raw file into a photo + cut-out, splitting group photos.
  useEffect(() => {
    if (!entry?.file) return;
    let cancelled = false;
    const i = index;
    (async () => {
      const photo = await resizePhoto(entry.file!);
      if (cancelled) return;
      setEntry(i, { photo });
      const job = removeBg(photo);
      pending.current = job;
      try {
        const cutout = await job;
        const pieces = await splitItems(photo, cutout);
        if (cancelled) return;
        if (pieces.length > 1) {
          const group = Date.now();
          setQueue((q) => [...q.slice(0, i), ...pieces.map((p) => ({ ...p, bg: "done" as const, fromGroup: group })), ...q.slice(i + 1)]);
        } else setEntry(i, { file: undefined, photo, cutout, bg: "done" });
      } catch (err) {
        console.warn("Background removal failed, keeping the original photo", err);
        if (!cancelled) setEntry(i, { file: undefined, photo, bg: "failed" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [index, entry?.file]);

  // Step 2: once the image is ready, guess colour and tags.
  const ready = entry && !entry.file ? (entry.cutout ?? entry.photo) : undefined;
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    guessColor(ready).then((color) => !cancelled && color && guess({ color }));
    setTagging(true);
    autoTag(ready)
      .then((t) => !cancelled && guess({ category: t.category, subtype: t.subtype, pattern: t.pattern, seasons: guessSeasons(t.category, t.subtype) }))
      .catch((err) => console.warn("Auto-tagging failed", err))
      .finally(() => !cancelled && setTagging(false));
    return () => {
      cancelled = true;
    };
  }, [ready]);

  const photo = entry?.photo;
  const cutout = entry?.cutout;

  const save = async () => {
    if (!photo) return;
    const item: Item = {
      id: newId(),
      ...draft,
      color: draft.color || "Multi",
      brand: draft.brand.trim(),
      image: edited ?? (useOriginal ? photo : cutout ? await trimCutout(cutout) : photo),
      original: photo,
      createdAt: Date.now(),
    };
    await store.putItem(item);
    // Saved before the cut-out was ready: swap it in when it arrives.
    if (!edited && !useOriginal && entry.bg === "working" && pending.current) {
      pending.current.then(trimCutout).then((out) => store.putItem({ ...item, image: out }).then(onSaved), () => {});
    }
    localStorage.setItem(LAST_KEY, JSON.stringify({ category: draft.category }));
    onSaved();
    if (index + 1 < queue.length) {
      setIndex(index + 1);
      setUseOriginal(false);
      setEdited(undefined);
      touched.current = new Set();
      setDraft((d) => ({ ...d, subtype: undefined, pattern: undefined, color: "", brand: "", seasons: [] }));
    } else onClose();
  };

  const skip = () => {
    if (index + 1 < queue.length) {
      setIndex(index + 1);
      setEdited(undefined);
      touched.current = new Set();
    } else onClose();
  };

  const shown = edited ?? (useOriginal ? photo : cutout ?? photo);
  const last = index + 1 >= queue.length;
  const groupSize = entry?.fromGroup ? queue.filter((q) => q.fromGroup === entry.fromGroup).length : 0;

  return (
    <Sheet
      title={queue.length > 1 ? `Item ${index + 1} of ${queue.length}` : "Add item"}
      onClose={onClose}
      actions={<button className="primary" disabled={!photo} onClick={save}>{last ? "Save" : "Save & next"}</button>}
    >
      <div className={`preview ${edited || (cutout && !useOriginal) ? "checker" : ""}`}>
        {shown ? <BlobImg blob={shown} /> : <div className="spinner" />}
      </div>
      <div className="bg-status">
        {entry?.bg === "working" && photo && <span className="muted">Cutting out… (the first time downloads the AI, you can save anytime)</span>}
        {entry?.bg === "failed" && !edited && <span className="muted">Couldn't remove the background, the original photo will be used.</span>}
        {groupSize > 1 && <span className="muted">Found {groupSize} items in your photo. </span>}
        {tagging && <span className="muted">Recognising the item… </span>}
        {entry?.bg === "done" && !edited && !groupSize && (
          <label className="toggle">
            <input type="checkbox" checked={useOriginal} onChange={(e) => setUseOriginal(e.target.checked)} /> Use original photo
          </label>
        )}
        {edited && <span className="muted">Touched up by hand.</span>}
      </div>
      {photo && entry.bg !== "working" && (
        <div className="row">
          <button className="secondary grow" onClick={() => setTouching(true)}>✏️ Touch up</button>
          {queue.length > 1 && <button className="secondary" onClick={skip}>Skip</button>}
        </div>
      )}
      <p className="tip">📸 Tip: {SHOOTING_TIPS[draft.category] ?? DEFAULT_TIP} Several items at once? Lay them out with a hand's width between them.</p>
      <ItemFields
        draft={draft}
        brands={brands}
        onChange={(d) => {
          for (const k of Object.keys(d) as (keyof ItemDraft)[]) if (JSON.stringify(d[k]) !== JSON.stringify(draft[k])) touched.current.add(k);
          if (d.category !== draft.category) touched.current.add("subtype");
          setDraft(d);
        }}
      />
      {touching && photo && (
        <TouchUp
          photo={photo}
          cutout={useOriginal ? undefined : cutout}
          onClose={() => setTouching(false)}
          onDone={(b) => {
            setEdited(b);
            setTouching(false);
          }}
        />
      )}
    </Sheet>
  );
}
