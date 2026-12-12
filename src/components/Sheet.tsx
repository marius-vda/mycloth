import type { ReactNode } from "react";

/** A bottom sheet that covers the screen on phones. */
export function Sheet({ title, onClose, children, actions }: { title: string; onClose: () => void; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <header className="sheet-head">
          <button className="link" onClick={onClose}>Close</button>
          <h2>{title}</h2>
          <div className="sheet-actions">{actions}</div>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}
