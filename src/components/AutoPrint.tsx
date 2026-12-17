"use client";

import { useEffect } from "react";

/** Abre el diálogo de impresión cuando las tipografías ya cargaron. */
export function AutoPrint() {
  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setTimeout(() => window.print(), 300);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
