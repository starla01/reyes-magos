import type { ReactNode } from "react";

/**
 * Hoja tamaño carta. Todo el contenido se mide en unidades de contenedor (cqw),
 * así la misma hoja se ve igual en la vista previa del teléfono y al imprimir.
 */
export function Sheet({ children, landscape = false, label }: { children: ReactNode; landscape?: boolean; label?: string }) {
  return (
    <section
      aria-label={label}
      className={`print-sheet relative mx-auto w-full overflow-hidden bg-white text-[#1b1f3a] shadow-xl shadow-black/30 ${landscape ? "print-landscape aspect-[11/8.5]" : "aspect-[8.5/11]"}`}
      style={{ containerType: "inline-size" }}
    >
      {children}
    </section>
  );
}
