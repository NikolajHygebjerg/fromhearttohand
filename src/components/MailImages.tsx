"use client";

import { useEffect, useState } from "react";

export function MailImages({ images }: { images: string[] }) {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(null);
    }
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <div className="mail-images">
        {images.map((src) => (
          <button key={src} type="button" className="mail-thumb" onClick={() => setOpen(src)} aria-label="Åbn billede">
            <img src={src} alt="" />
          </button>
        ))}
      </div>
      {open && (
        <div className="lightbox" role="presentation" onClick={() => setOpen(null)}>
          <div
            className="lightbox-frame"
            role="dialog"
            aria-modal="true"
            aria-label="Billede"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="lightbox-bar">
              <button type="button" className="btn btn-ghost" onClick={() => setOpen(null)}>
                Luk
              </button>
            </div>
            <iframe title="Billede" src={open} />
          </div>
        </div>
      )}
    </>
  );
}
