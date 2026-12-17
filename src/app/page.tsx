import Link from "next/link";
import { Suspense } from "react";
import { FreeLetterForm } from "@/components/FreeLetterForm";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { Sky } from "@/components/Sky";
import { getPublicEvent } from "@/lib/public-event";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <Sky>
          <section className="mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-6xl flex-col justify-center px-5 pb-40 pt-16">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/50">
              Bazar de Juguetes · <Suspense fallback="Día de Reyes">
                <EventDate />
              </Suspense>
            </p>
            <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
              Una cartita.
              <br />
              Un folio.
              <br />
              <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-amber-500 bg-clip-text text-transparent">
                Una consola.
              </span>
            </h1>
            <p className="mt-8 max-w-xl text-lg text-white/60">
              Registra tu cartita gratuita, recógela en el local de ventas y su folio participa en la rifa de una
              consola de videojuegos. Sin compra necesaria.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="#registro" className="rounded-md bg-white px-5 py-3 font-medium text-black transition hover:bg-white/85">
                Obtener mi cartita gratis
              </Link>
              <Link href="/bases" className="rounded-md border border-line px-5 py-3 text-white/80 transition hover:border-white/40 hover:text-white">
                Ver bases de la rifa
              </Link>
            </div>
          </section>
        </Sky>

        <section id="como-funciona" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <SectionLabel>Cómo funciona</SectionLabel>
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Tres pasos. Cero costo.</h2>
            <ol className="mt-14 grid border-l border-t border-line md:grid-cols-3">
              {[
                ["01", "Regístrate", "Deja tu nombre y teléfono. Recibes un código y un QR al instante."],
                ["02", "Recoge en el local", "Muestra tu código en el local de ventas y te entregamos tu cartita impresa."],
                ["03", "Participa", "Tu cartita trae un folio único RM-2027. Consérvalo para el día de la rifa."],
              ].map(([n, t, d]) => (
                <li key={n} className="border-b border-r border-line p-8">
                  <span className="font-mono text-sm text-amber-300">{n}</span>
                  <h3 className="mt-6 text-xl font-medium">{t}</h3>
                  <p className="mt-2 text-white/55">{d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="grid-lines border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <SectionLabel>Dos cartitas</SectionLabel>
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">Elige la tuya.</h2>
            <div className="mt-14 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
              <Plan
                tag="Gratis"
                title="Cartita con folio"
                price="$0"
                features={["Diseño clásico para escribir a mano", "Folio único para la rifa", "Una por teléfono", "Se registra aquí en línea"]}
                cta={<Link href="#registro" className="text-amber-300 hover:text-amber-200">Registrarme →</Link>}
                highlight
              />
              <Plan
                tag="En el local"
                title="Cartita personalizada"
                price={<Suspense fallback="—"><Price /></Suspense>}
                features={[
                  "Diseño especial a color",
                  "Con el nombre de tu hijo o hija",
                  "Respuesta de Melchor, Gaspar y Baltasar",
                  "La armamos contigo antes de imprimir",
                ]}
                cta={<span className="text-white/50">Pídela en el mostrador</span>}
              />
            </div>
          </div>
        </section>

        <section id="registro" className="relative overflow-hidden border-t border-line">
          <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[480px] w-[880px] -translate-x-1/2 rounded-full bg-amber-300/[0.06] blur-3xl" />
          <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 md:grid-cols-[1fr_440px]">
            <div>
              <SectionLabel>Registro</SectionLabel>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">Tu cartita gratuita.</h2>
              <p className="mt-6 max-w-md text-white/55">
                Solo necesitamos los datos de un adulto. No pedimos datos de los niños. Con tu código recoges la cartita
                en el local de ventas.
              </p>
              <dl className="mt-10 grid max-w-md grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line font-mono text-sm">
                <div className="bg-night p-4"><dt className="text-white/40">Costo</dt><dd className="mt-1 text-white">$0 MXN</dd></div>
                <div className="bg-night p-4"><dt className="text-white/40">Límite</dt><dd className="mt-1 text-white">1 por teléfono</dd></div>
              </dl>
            </div>
            <div className="rounded-xl border border-line bg-white/[0.02] p-6 sm:p-8">
              <FreeLetterForm />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-white/45">
      <span className="h-px w-8 bg-amber-300/70" />
      {children}
    </p>
  );
}

function Plan(props: { tag: string; title: string; price: React.ReactNode; features: string[]; cta: React.ReactNode; highlight?: boolean }) {
  return (
    <div className="flex flex-col bg-night p-8">
      <div className="flex items-center justify-between">
        <span className={`rounded-full border px-2.5 py-0.5 font-mono text-xs ${props.highlight ? "border-amber-300/50 text-amber-300" : "border-line text-white/50"}`}>
          {props.tag}
        </span>
        <span className="font-mono text-2xl">{props.price}</span>
      </div>
      <h3 className="mt-8 text-2xl font-medium">{props.title}</h3>
      <ul className="mt-6 flex flex-1 flex-col gap-3 text-white/60">
        {props.features.map((f) => (
          <li key={f} className="flex gap-3">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white/50" />
            {f}
          </li>
        ))}
      </ul>
      <div className="mt-8 border-t border-line pt-5 text-sm">{props.cta}</div>
    </div>
  );
}

async function EventDate() {
  const e = await getPublicEvent();
  return <>{e?.eventDateLabel ?? "Día de Reyes"}</>;
}

async function Price() {
  const e = await getPublicEvent();
  return <>{e ? `$${e.personalizedPrice}` : "—"}</>;
}
