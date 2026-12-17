import { connection } from "next/server";
import { Suspense } from "react";
import { getCurrentEvent } from "@/lib/letters";

// Fase 1: portada provisional. El formulario de preregistro llega en la Fase 2.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 px-5 py-12">
      <Suspense fallback={<p className="text-amber-400">★ Bazar de Juguetes Reyes Magos</p>}>
        <EventInfo />
      </Suspense>
      <p className="text-sm text-slate-400">Formulario de registro: próximamente (Fase 2).</p>
    </main>
  );
}

async function EventInfo() {
  await connection();
  const event = await getCurrentEvent();
  return (
    <>
      <p className="text-amber-400">★ {event?.name ?? "Bazar de Juguetes Reyes Magos"}</p>
      <h1 className="text-4xl font-bold leading-tight">
        Recoge tu cartita <span className="text-amber-400">gratis</span> y participa por una{" "}
        {event?.prizeName ?? "consola de videojuegos"} 🎮
      </h1>
      <div className="rounded-2xl bg-amber-50 p-5 text-slate-900">
        <p className="font-semibold">Rifa gratuita</p>
        <p>Cada cartita gratuita trae un folio único para la rifa. No necesitas comprar nada.</p>
      </div>
      <div className="rounded-2xl border border-amber-400/40 p-5">
        <p className="font-semibold text-amber-400">♛ Cartita personalizada</p>
        <p>
          Con el nombre de tu hijo y respuesta de los Reyes Magos. Pídela en el local de ventas
          {event ? ` ($${event.personalizedPrice} MXN)` : ""}.
        </p>
      </div>
    </>
  );
}
