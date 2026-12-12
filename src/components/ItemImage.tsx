import { useEffect, useState } from "react";

/** Shows an image Blob stored in IndexedDB. */
export function BlobImg({ blob, alt = "", className }: { blob?: Blob; alt?: string; className?: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return url ? <img src={url} alt={alt} className={className} draggable={false} /> : <div className={className} />;
}
