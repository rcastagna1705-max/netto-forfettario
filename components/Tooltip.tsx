"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Pulsante "?" che mostra una spiegazione breve.
 * Si apre con clic, tocco, passaggio del mouse o focus da tastiera; Esc lo chiude.
 */
export function Tooltip({ etichetta, children }: { etichetta: string; children: React.ReactNode }) {
  const [aperto, setAperto] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!aperto) return;
    const chiudi = (e: KeyboardEvent) => e.key === "Escape" && setAperto(false);
    const fuori = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAperto(false);
    };
    document.addEventListener("keydown", chiudi);
    document.addEventListener("pointerdown", fuori);
    return () => {
      document.removeEventListener("keydown", chiudi);
      document.removeEventListener("pointerdown", fuori);
    };
  }, [aperto]);

  return (
    <span ref={ref} className="relative inline-flex align-middle" onMouseLeave={() => setAperto(false)}>
      <button
        type="button"
        aria-label={`Spiegazione: ${etichetta}`}
        aria-expanded={aperto}
        aria-describedby={aperto ? id : undefined}
        onClick={() => setAperto(true)}
        onMouseEnter={() => setAperto(true)}
        onFocus={() => setAperto(true)}
        onBlur={() => setAperto(false)}
        className="ml-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-600 text-sm font-bold text-slate-800 hover:bg-slate-100"
      >
        ?
      </button>
      {aperto && (
        <span
          id={id}
          role="tooltip"
          className="absolute left-1/2 top-9 z-20 w-72 max-w-[80vw] -translate-x-1/2 rounded-lg bg-slate-900 p-3 text-base font-normal leading-snug text-white shadow-lg"
        >
          {children}
        </span>
      )}
    </span>
  );
}
