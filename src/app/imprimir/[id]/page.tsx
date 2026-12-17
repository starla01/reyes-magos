import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import QRCode from "qrcode";
import { Suspense } from "react";
import { AutoPrint } from "@/components/AutoPrint";
import { PrintButton } from "@/components/PrintButton";
import { FreeLetter, PersonalizedSet } from "@/components/print/PrintSet";
import { prisma } from "@/lib/db";
import { sealCode } from "@/lib/seal";
import { getStaff } from "@/lib/session";
import { customizationSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Imprimir cartita", robots: { index: false } };

/** Impresión real desde caja (solo staff). Solo cartitas ya entregadas o cobradas. */
export default function ImprimirPage({ params, searchParams }: PageProps<"/imprimir/[id]">) {
  return (
    <main className="min-h-screen bg-neutral-800 py-8 print:min-h-0 print:bg-white print:p-0">
      <Suspense fallback={<p className="text-center text-white/60">Preparando impresión…</p>}>
        <PrintContent params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PrintContent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const staff = await getStaff();
  if (!staff) redirect("/staff");
  const { id } = await params;
  const auto = (await searchParams).auto === "1";
  const letter = await prisma.letterEntry.findUnique({ where: { id }, include: { event: true } });
  if (!letter) notFound();

  if (letter.status !== "DELIVERED") {
    return <p className="mx-auto max-w-md text-center text-white/80">Esta cartita todavía no se entrega o cobra en caja ({letter.status}).</p>;
  }

  const qrSvg = letter.folioCode ? await QRCode.toString(letter.folioCode, { type: "svg", margin: 0 }) : null;
  const seal = { code: sealCode(letter), year: letter.event.eventDate.getUTCFullYear() };
  let content;
  if (letter.type === "FREE") {
    content = <FreeLetter eventDate={letter.event.eventDate} folioCode={letter.folioCode} qrSvg={qrSvg} seal={seal} />;
  } else {
    const data = customizationSchema.safeParse(letter.customization);
    if (!data.success) return <p className="text-center text-white/80">Faltan datos del wizard.</p>;
    content = <PersonalizedSet data={data.data} eventDate={letter.event.eventDate} orderNumber={letter.orderNumber} folioCode={letter.folioCode} qrSvg={qrSvg} seal={seal} />;
  }

  return (
    <>
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between gap-3 px-4 text-white">
        <p className="font-mono text-sm text-white/70">
          {letter.folioCode}{letter.orderNumber ? ` · ${letter.orderNumber}` : ""} · {letter.type === "FREE" ? "Gratuita" : `Personalizada (${letter.childName})`}
          {` · sello ${seal.code}`}
          {letter.reprintCount > 0 ? ` · reimpresión ${letter.reprintCount}` : ""}
        </p>
        <PrintButton />
      </div>
      <div className="print-area print-authorized mx-auto flex max-w-3xl flex-col gap-8 px-4">{content}</div>
      {auto && <AutoPrint />}
    </>
  );
}
