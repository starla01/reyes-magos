import Link from "next/link";
import { Suspense } from "react";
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
            <p className="mt-6 text-lg text-white/75">Gratis o personalizada, con folio para la rifa de una consola 🎮</p>
            <Link href="/armar" className="mt-8 rounded-full bg-amber-300 px-7 py-3 font-medium text-[#1b1236] transition hover:bg-amber-200">
              Quiero mi cartita
            </Link>
          </section>
        </Scene>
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
