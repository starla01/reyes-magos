"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const KEY = "rm_prize_banner";

/** Banner flotante con el premio de la rifa gratuita. Se puede minimizar y recuerda la elección. */
export function PrizeBanner() {
  const [state, setState] = useState<"hidden" | "open" | "min">("hidden");

  useEffect(() => {
    const saved = localStorage.getItem(KEY) === "min" ? "min" : "open";
    const t = setTimeout(() => setState(saved), 900);
    return () => clearTimeout(t);
  }, []);

  const set = (s: "open" | "min") => {
    setState(s);
    localStorage.setItem(KEY, s);
  };

  if (state === "hidden") return null;

  if (state === "min") {
    return (
      <button
        type="button"
        onClick={() => set("open")}
        className="prize-in fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-amber-300/40 bg-[#1b1236]/90 py-1.5 pl-1.5 pr-4 text-sm font-medium text-amber-200 shadow-lg shadow-black/40 backdrop-blur hover:border-amber-300 print:hidden"
        aria-label="Ver el premio de la rifa"
      >
        <Image src="/premio-rifa.webp" alt="" width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
        Premio de la rifa
      </button>
    );
  }

  return (
    <aside
      aria-label="Premio de la rifa gratuita"
      className="prize-in fixed inset-x-3 bottom-3 z-40 overflow-hidden rounded-2xl border border-amber-300/30 bg-[#1b1236]/95 text-white shadow-2xl shadow-black/50 backdrop-blur sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-60 print:hidden"
    >
      <button
        type="button"
        onClick={() => set("min")}
        className="absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center rounded-full bg-black/50 text-white/80 hover:bg-black/70 hover:text-white"
        aria-label="Minimizar"
      >
        ×
      </button>
      <div className="flex items-center gap-3 p-2.5 sm:block sm:p-0">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:aspect-[16/10] sm:h-auto sm:w-full sm:rounded-none">
          <Image src="/premio-rifa.webp" alt="Consola de videojuegos portátil, premio de la rifa" fill sizes="(min-width: 640px) 240px, 80px" className="object-cover object-[50%_45%]" />
          <span className="absolute left-2 top-2 hidden rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#1b1236] sm:block">
            Premio
          </span>
        </div>
        <div className="min-w-0 pr-6 sm:p-3.5 sm:pr-3.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-amber-200/80">Rifa gratuita</p>
          <p className="mt-1 text-base font-semibold leading-tight sm:text-base">Gana una consola de videojuegos portátil</p>
          <p className="mt-1 hidden text-xs text-white/55 sm:block">Tu cartita trae el folio. No hay que comprar nada.</p>
          <div className="mt-2 flex gap-3 text-sm sm:mt-3">
            <a href="#registro" onClick={() => set("min")} className="font-medium text-amber-300 hover:text-amber-200">
              Quiero participar →
            </a>
            <a href="/bases" className="text-white/50 hover:text-white/80">Bases</a>
          </div>
        </div>
      </div>
    </aside>
  );
}
