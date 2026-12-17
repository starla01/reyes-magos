import Link from "next/link";
import { Suspense } from "react";
import { FreeLetterForm } from "@/components/FreeLetterForm";
import { PrizeBanner } from "@/components/PrizeBanner";
import { Scene } from "@/components/Scene";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { getPublicEvent } from "@/lib/public-event";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <Scene>
          <section className="mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-6xl flex-col items-center px-5 pb-[52vh] pt-16 text-center md:pb-[50vh] md:pt-20">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-200/80">
              <Suspense fallback="Día de Reyes">
                <EventDate />
              </Suspense>
            </p>
            <h1 className="mt-5 text-5xl font-semibold leading-[1] tracking-tight sm:text-7xl">
              Tu cartita a los
              <br />
              <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-orange-300 bg-clip-text text-transparent">Reyes Magos</span>
            </h1>
            <p className="mt-6 text-lg text-white/75">Gratis, con folio para la rifa de una consola 🎮</p>
            <Link href="#registro" className="mt-8 rounded-full bg-amber-300 px-7 py-3 font-medium text-[#1b1236] transition hover:bg-amber-200">
              Quiero mi cartita
            </Link>
          </section>
        </Scene>

        <section id="registro" className="bg-night">
          <div className="mx-auto max-w-md px-5 py-20">
            <h2 className="text-center text-3xl font-semibold tracking-tight">Pide tu cartita</h2>
            <p className="mt-2 text-center text-white/60">Recógela en el local con tu código.</p>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <FreeLetterForm />
            </div>
            <div className="mt-8 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] p-5 text-center">
              <p className="text-sm text-white/70">✨ ¿La quieres personalizada con el nombre de tu peque? Carta, certificado y sobre, también con folio para la rifa.</p>
              <Link href="/armar" className="mt-3 inline-block rounded-full bg-amber-300 px-5 py-2.5 text-sm font-medium text-[#1b1236] hover:bg-amber-200">
                Armar set personalizado
                <Suspense fallback={null}>
                  <Price />
                </Suspense>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <PrizeBanner />
    </>
  );
}

async function EventDate() {
  const e = await getPublicEvent();
  return <>{e?.eventDateLabel ?? "Día de Reyes"}</>;
}

async function Price() {
  const e = await getPublicEvent();
  return <>{e ? ` · $${e.personalizedPrice}` : ""}</>;
}
