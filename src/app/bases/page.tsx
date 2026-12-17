import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { getPublicEvent } from "@/lib/public-event";

export const metadata: Metadata = { title: "Bases de la rifa gratuita · Reyes Magos 2027" };

export default function BasesPage() {
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-5 py-16 sm:py-24">
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-white/45">
            <span className="h-px w-8 bg-amber-300/70" />
            Documento oficial
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">Bases de la rifa.</h1>
          <Suspense fallback={<p className="mt-10 font-mono text-white/40">Cargando…</p>}>
            <Rules />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function Rules() {
  const e = await getPublicEvent();
  if (!e) return <p className="mt-10 text-white/60">Aún no hay bases publicadas.</p>;
  return (
    <>
      <dl className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line font-mono text-sm sm:grid-cols-3">
        <div className="bg-night p-4"><dt className="text-white/40">Premio</dt><dd className="mt-1">{e.prizeName}</dd></div>
        <div className="bg-night p-4"><dt className="text-white/40">Evento</dt><dd className="mt-1">{e.eventDateLabel}</dd></div>
        <div className="bg-night p-4"><dt className="text-white/40">Sorteo</dt><dd className="mt-1">{e.raffleDrawLabel ?? "Por anunciar"}</dd></div>
      </dl>
      <article className="mt-10 whitespace-pre-line rounded-lg border border-line p-6 leading-relaxed text-white/75 sm:p-8">
        {e.raffleRules}
      </article>
    </>
  );
}
