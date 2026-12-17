"use client";

import { useEffect } from "react";

/** Abre el diálogo de impresión cuando las tipografías ya cargaron. `title` sirve de nombre al guardar como PDF. */
export function AutoPrint({ title }: { title?: string }) {
  useEffect(() => {
    let cancelled = false;
    if (title) document.title = title;
    document.fonts.ready.then(() => {
      if (!cancelled) setTimeout(() => window.print(), 300);
    });
    return () => {
      cancelled = true;
    };
  }, [title]);
  return null;
}
