"use client";

export function PrintButton({ label = "Imprimir / Guardar PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-md border border-line px-5 py-3 text-white/80 hover:border-white/40">
      {label}
    </button>
  );
}
