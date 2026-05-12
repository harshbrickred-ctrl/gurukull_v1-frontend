"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

export function EventImageGallery({ imageUrls, title }: { imageUrls: string[]; title: string }) {
  const [lightbox, setLightbox] = useState<number | null>(null);

  const close = useCallback(() => setLightbox(null), []);
  const next = useCallback(() => {
    setLightbox((i) => (i == null ? null : (i + 1) % imageUrls.length));
  }, [imageUrls.length]);
  const prev = useCallback(() => {
    setLightbox((i) =>
      i == null ? null : (i - 1 + imageUrls.length) % imageUrls.length,
    );
  }, [imageUrls.length]);

  useEffect(() => {
    if (lightbox == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, close, next, prev]);

  if (imageUrls.length === 0) {
    return (
      <p className="text-sm text-slate-600">No photos were attached for this event (demo).</p>
    );
  }

  return (
    <>
      <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {imageUrls.map((src, idx) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => setLightbox(idx)}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100 shadow-sm outline-none ring-cyan-500/0 transition hover:border-cyan-400/40 focus-visible:ring-2 focus-visible:ring-cyan-500/45"
            >
              <Image
                src={src}
                alt={`${title} — photo ${idx + 1}`}
                fill
                className="object-cover transition duration-300 group-hover:scale-[1.04]"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <span className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-slate-900/50 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                <span className="rounded-md bg-white/90 px-2 py-1 text-[10px] font-semibold text-slate-800">
                  Enlarge
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {lightbox != null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
        >
          <button
            type="button"
            onClick={close}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={prev}
            className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 px-3 py-8 text-sm font-semibold text-white hover:bg-white/20 md:block"
            aria-label="Previous photo"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 px-3 py-8 text-sm font-semibold text-white hover:bg-white/20 md:block"
            aria-label="Next photo"
          >
            ›
          </button>
          <div className="relative h-[min(85vh,56rem)] w-full max-w-5xl">
            <Image
              src={imageUrls[lightbox]}
              alt={`${title} — photo ${lightbox + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>
          <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-white/80">
            {lightbox + 1} / {imageUrls.length} · Esc to close · ← →
          </p>
        </div>
      ) : null}
    </>
  );
}
