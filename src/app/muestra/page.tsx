import type { Metadata } from "next";
import QRCode from "qrcode";
import { Suspense } from "react";
import { PrintButton } from "@/components/PrintButton";
import { FreeLetter, PersonalizedSet } from "@/components/print/PrintSet";
import { buildMessage } from "@/lib/reyes-messages";
import { getStaff } from "@/lib/session";
import type { Customization } from "@/lib/validation";

export const metadata: Metadata = { title: "Muestra del set de impresión", robots: { index: false } };

// Vista de muestra con datos ficticios para revisar el diseño de todas las hojas.
const EVENT_DATE = new Date("2027-01-06T18:00:00Z");
const SAMPLE_INPUT = { childName: "Sofía", gender: "nina", childAge: 7, city: "Pachuca", mention: "Mateo", baseMessageId: "estrella" } as const;
const SAMPLE: Customization = {
  ...SAMPLE_INPUT,
  childFullName: "Sofía Hernández Ruiz",
  message: buildMessage(SAMPLE_INPUT, EVENT_DATE),
};

export default function MuestraPage({ searchParams }: PageProps<"/muestra">) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-neutral-800" />}>
      <Muestra searchParams={searchParams} />
    </Suspense>
  );
}

async function Muestra({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const tipo = (await searchParams).tipo === "gratis" ? "gratis" : "personalizada";
  const qrSvg = await QRCode.toString("RM-2027-0042", { type: "svg", margin: 0 });
  // Solo el staff con sesión ve (e imprime) la muestra con sello; el público solo ve el diseño.
  const staff = await getStaff();
  const seal = staff ? { code: "MUESTRA", year: 2027 } : null;
  return (
    <main className="min-h-screen bg-neutral-800 py-8 print:min-h-0 print:bg-white print:p-0">
      <div className="no-print mx-auto mb-6 flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 text-white">
        <div className="flex gap-2 text-sm">
          <a href="/muestra" className={`rounded-full px-4 py-2 ${tipo === "personalizada" ? "bg-white text-black" : "border border-white/30"}`}>Personalizada</a>
          <a href="/muestra?tipo=gratis" className={`rounded-full px-4 py-2 ${tipo === "gratis" ? "bg-white text-black" : "border border-white/30"}`}>Gratuita</a>
        </div>
        <PrintButton />
      </div>
      <div className={`print-area ${staff ? "print-authorized" : ""} mx-auto flex max-w-3xl flex-col gap-8 px-4`}>
        {tipo === "personalizada" ? (
          <PersonalizedSet data={SAMPLE} eventDate={EVENT_DATE} orderNumber="PZ-2027-0001" folioCode="RM-2027-0043" qrSvg={qrSvg} seal={seal} />
        ) : (
          <FreeLetter eventDate={EVENT_DATE} folioCode="RM-2027-0042" qrSvg={qrSvg} seal={seal} />
        )}
      </div>
    </main>
  );
}
