import { useEffect, useRef, useState } from "react";
import { blobToCanvas, canvasToBlob, trimCutout } from "../lib/image";
import { Sheet } from "./Sheet";

type Tool = "lasso" | "erase" | "restore";
type Pt = { x: number; y: number };

const TOOLS: { id: Tool; label: string; hint: string }[] = [
  { id: "lasso", label: "Circle it", hint: "Draw around the item with your finger. Everything outside is removed." },
  { id: "erase", label: "Erase", hint: "Paint over leftover background to remove it." },
  { id: "restore", label: "Restore", hint: "Paint over parts of the item that were cut off by mistake." },
];

/**
 * Fix a cut-out by hand. The original photo is kept underneath and a mask decides
 * what shows, so "Restore" can always bring back pixels the AI removed.
 */
export function TouchUp({ photo, cutout, onDone, onClose }: { photo: Blob; cutout?: Blob; onDone: (b: Blob) => void; onClose: () => void }) {
  const view = useRef<HTMLCanvasElement>(null);
  const photoC = useRef<HTMLCanvasElement>(undefined);
  const mask = useRef<HTMLCanvasElement>(undefined);
  const undo = useRef<ImageData[]>([]);
  const path = useRef<Pt[]>([]);
  const [tool, setTool] = useState<Tool>(cutout ? "erase" : "lasso");
  const [size, setSize] = useState(28);
  const [ready, setReady] = useState(false);
  const [canUndo, setCanUndo] = useState(false);

  const draw = (lasso?: Pt[]) => {
    const v = view.current, p = photoC.current, m = mask.current;
    if (!v || !p || !m) return;
    v.width = p.width;
    v.height = p.height;
    const ctx = v.getContext("2d")!;
    // Faint full photo underneath, then the kept part at full strength on top.
    ctx.globalAlpha = 0.18;
    ctx.drawImage(p, 0, 0);
    ctx.globalAlpha = 1;
    const tmp = document.createElement("canvas");
    tmp.width = p.width;
    tmp.height = p.height;
    const t = tmp.getContext("2d")!;
    t.drawImage(m, 0, 0);
    t.globalCompositeOperation = "source-in";
    t.drawImage(p, 0, 0);
    ctx.drawImage(tmp, 0, 0);
    if (lasso && lasso.length > 1) {
      ctx.strokeStyle = "#ff2d75";
      ctx.lineWidth = Math.max(3, p.width / 200);
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      lasso.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
      ctx.stroke();
    }
  };

  useEffect(() => {
    (async () => {
      const p = await blobToCanvas(photo);
      const m = document.createElement("canvas");
      m.width = p.width;
      m.height = p.height;
      const mctx = m.getContext("2d")!;
      if (cutout) {
        // The cut-out may have been cropped, so rebuild the mask from the AI result at photo size.
        const c = await blobToCanvas(cutout);
        if (c.width === p.width && c.height === p.height) mctx.drawImage(c, 0, 0);
        else mctx.fillRect(0, 0, m.width, m.height);
      } else mctx.fillRect(0, 0, m.width, m.height);
      photoC.current = p;
      mask.current = m;
      setReady(true);
      draw();
    })();
  }, [photo, cutout]);

  const toImg = (e: React.PointerEvent): Pt => {
    const r = view.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * view.current!.width, y: ((e.clientY - r.top) / r.height) * view.current!.height };
  };
  const brushRadius = () => (size / view.current!.getBoundingClientRect().width) * view.current!.width / 2;

  const paint = (from: Pt, to: Pt) => {
    const ctx = mask.current!.getContext("2d")!;
    ctx.globalCompositeOperation = tool === "erase" ? "destination-out" : "source-over";
    ctx.strokeStyle = "#000";
    ctx.lineCap = "round";
    ctx.lineWidth = brushRadius() * 2;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  };

  const down = (e: React.PointerEvent) => {
    if (!ready) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    const m = mask.current!;
    undo.current = [...undo.current.slice(-9), m.getContext("2d")!.getImageData(0, 0, m.width, m.height)];
    setCanUndo(true);
    const pt = toImg(e);
    path.current = [pt];
    if (tool !== "lasso") {
      paint(pt, pt);
      draw();
    }
  };
  const move = (e: React.PointerEvent) => {
    if (!path.current.length) return;
    const pt = toImg(e);
    const prev = path.current[path.current.length - 1];
    path.current.push(pt);
    if (tool === "lasso") draw(path.current);
    else {
      paint(prev, pt);
      draw();
    }
  };
  const up = () => {
    const pts = path.current;
    path.current = [];
    if (tool === "lasso" && pts.length > 5) {
      // Keep only what is inside the drawn loop.
      const ctx = mask.current!.getContext("2d")!;
      ctx.globalCompositeOperation = "destination-in";
      ctx.beginPath();
      pts.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      setTool("erase");
    }
    draw();
  };

  const doUndo = () => {
    const last = undo.current.pop();
    if (last) mask.current!.getContext("2d")!.putImageData(last, 0, 0);
    setCanUndo(undo.current.length > 0);
    draw();
  };

  const reset = () => {
    const m = mask.current!;
    undo.current.push(m.getContext("2d")!.getImageData(0, 0, m.width, m.height));
    setCanUndo(true);
    const ctx = m.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, m.width, m.height);
    setTool("lasso");
    draw();
  };

  const done = async () => {
    const p = photoC.current!, m = mask.current!;
    const out = document.createElement("canvas");
    out.width = p.width;
    out.height = p.height;
    const ctx = out.getContext("2d")!;
    ctx.drawImage(m, 0, 0);
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(p, 0, 0);
    onDone(await trimCutout(await canvasToBlob(out)));
  };

  return (
    <Sheet title="Touch up" onClose={onClose} actions={<button className="primary" disabled={!ready} onClick={done}>Done</button>}>
      <div className="touch-wrap checker">
        <canvas
          ref={view}
          className="touch-canvas"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        />
      </div>
      <div className="chips">
        {TOOLS.map((t) => (
          <button key={t.id} className={`chip ${tool === t.id ? "on" : ""}`} onClick={() => setTool(t.id)}>{t.label}</button>
        ))}
        <button className="chip" disabled={!canUndo} onClick={doUndo}>Undo</button>
      </div>
      <p className="muted small">{TOOLS.find((t) => t.id === tool)!.hint}</p>
      {tool !== "lasso" && (
        <label className="toggle">Brush <input type="range" min={8} max={80} value={size} onChange={(e) => setSize(+e.target.value)} /></label>
      )}
      <button className="link" onClick={reset}>Start over from the full photo</button>
    </Sheet>
  );
}
