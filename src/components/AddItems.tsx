import { useEffect, useRef, useState } from "react";
import type { Store } from "../data/store";
import { newId } from "../data/store";
import { guessColor, removeBg, resizePhoto, trimCutout } from "../lib/image";
import { DEFAULT_TIP, SHOOTING_TIPS } from "../taxonomy";
import { TouchUp } from "./TouchUp";
import type { Item } from "../types";
import { BlobImg } from "./ItemImage";
import { ItemFields, type ItemDraft } from "./ItemForm";
import { Sheet } from "./Sheet";

const LAST_KEY = "mycloth:lastDraft";

type BgState = "working" | "done" | "failed";

/**
 * Adds one or more photos in a row. Background removal runs while you tag the
 * item; you can save before it finishes and the cut-out is filled in later.
 */
export function AddItems({ files, store, brands, onSaved, onClose }: {
  files: File[];
  store: Store;
  brands: string[];
  onSaved: () => void;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [photo, setPhoto] = useState<Blob>();
  const [cutout, setCutout] = useState<Blob>();
  const [bg, setBg] = useState<BgState>("working");
  const [useOriginal, setUseOriginal] = useState(false);
  const [edited, setEdited] = useState<Blob>();
  const [touching, setTouching] = useState(false);
  const [draft, setDraft] = useState<ItemDraft>(() => {
    // Start from the last used category and season: you often add similar things in a row.
    const last = JSON.parse(localStorage.getItem(LAST_KEY) ?? "{}");
    return { category: last.category ?? "tops", seasons: last.seasons ?? [], color: "", brand: "" };
  });
  const colorTouched = useRef(false);
  const pending = useRef<Promise<Blob> | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    setPhoto(undefined);
    setCutout(undefined);
    setBg("working");
    setUseOriginal(false);
    setEdited(undefined);
    colorTouched.current = false;
    (async () => {
      const resized = await resizePhoto(files[index]);
      if (cancelled) return;
      setPhoto(resized);
      guessColor(resized).then((c) => !cancelled && !colorTouched.current && c && setDraft((d) => ({ ...d, color: c })));
      const job = removeBg(resized);
      pending.current = job;
      job.then(
        async (out) => {
          if (cancelled) return;
          setCutout(out);
          setBg("done");
          const c = await guessColor(out);
          if (!cancelled && !colorTouched.current && c) setDraft((d) => ({ ...d, color: c }));
        },
        (err) => {
          console.warn("Background removal failed, keeping the original photo", err);
          if (!cancelled) setBg("failed");
        },
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [files, index]);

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
    if (!edited && !useOriginal && !cutout && bg === "working" && pending.current) {
      pending.current.then(trimCutout).then((out) => store.putItem({ ...item, image: out }).then(onSaved), () => {});
    }
    localStorage.setItem(LAST_KEY, JSON.stringify({ category: draft.category, seasons: draft.seasons }));
    onSaved();
    if (index + 1 < files.length) {
      setIndex(index + 1);
      setDraft((d) => ({ ...d, subtype: undefined, color: "", brand: "" }));
    } else onClose();
  };

  const shown = edited ?? (useOriginal ? photo : cutout ?? photo);
  const last = index + 1 >= files.length;

  return (
    <Sheet
      title={files.length > 1 ? `Add item ${index + 1} of ${files.length}` : "Add item"}
      onClose={onClose}
      actions={<button className="primary" disabled={!photo} onClick={save}>{last ? "Save" : "Save & next"}</button>}
    >
      <div className={`preview ${edited || (cutout && !useOriginal) ? "checker" : ""}`}>
        {shown ? <BlobImg blob={shown} /> : <div className="spinner" />}
      </div>
      <div className="bg-status">
        {bg === "working" && photo && <span className="muted">Removing background… (first time downloads the model, you can save anytime)</span>}
        {bg === "failed" && !edited && <span className="muted">Couldn't remove the background, the original photo will be used.</span>}
        {bg === "done" && !edited && (
          <label className="toggle">
            <input type="checkbox" checked={useOriginal} onChange={(e) => setUseOriginal(e.target.checked)} /> Use original photo
          </label>
        )}
        {edited && <span className="muted">Touched up by hand.</span>}
      </div>
      {photo && bg !== "working" && (
        <button className="secondary" onClick={() => setTouching(true)}>✏️ Touch up with your finger</button>
      )}
      <p className="tip">📸 Tip for {draft.category === "other" ? "items" : "this category"}: {SHOOTING_TIPS[draft.category] ?? DEFAULT_TIP}</p>
      <ItemFields
        draft={draft}
        brands={brands}
        onChange={(d) => {
          if (d.color !== draft.color) colorTouched.current = true;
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
