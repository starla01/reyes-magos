import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { SiteNav } from "@/components/SiteNav";
import { Wizard } from "@/components/wizard/Wizard";
import { getCurrentEvent } from "@/lib/letters";

export const metadata: Metadata = { title: "Arma tu cartita · Reyes Magos 2027" };

// Wizard de los papás en el local (SPECS 3.11): eligen gratuita o personalizada y ven la vista previa.
export default function ArmarPage() {
  return (
    <>
      <SiteNav />
      <main className="flex-1">
        <Suspense fallback={<p className="p-10 text-center text-white/50">Cargando…</p>}>
          <WizardLoader />
        </Suspense>
      </main>
    </>
  );
}

async function WizardLoader() {
  await connection();
  const event = await getCurrentEvent();
  if (!event) return <p className="p-10 text-center text-white/60">Todavía no hay evento activo.</p>;
  return <Wizard price={event.personalizedPrice} eventDateIso={event.eventDate.toISOString()} />;
}
