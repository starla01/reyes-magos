import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import QRCode from "qrcode";
import { Suspense } from "react";
import { AutoPrint } from "@/components/AutoPrint";
import { PrintButton } from "@/components/PrintButton";
import { PickupTicket } from "@/components/print/PickupTicket";
import { normalizeCode, partialName } from "@/lib/codes";
import { prisma } from "@/lib/db";
import { customizationSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Pase para caja", robots: { index: false } };

/** PDF del participante: QR del código + miniatura de lo que va a recibir. Se guarda con "Guardar como PDF". */
export default function TicketPage({ params }: PageProps<"/cartita/[code]/pdf">) {
  return (
    <main className="min-h-screen bg-neutral-800 py-8 print:min-h-0 print:bg-white print:p-0">
      <Suspense fallback={<p className="text-center text-white/60">Preparando PDF…</p>}>
        <Ticket params={params} />
      </Suspense>
    </main>
  );
}

async function Ticket({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const code = normalizeCode((await params).code);
  const letter = await prisma.letterEntry.findUnique({
    where: { pickupCode: code },
    include: { participant: { select: { fullName: true } }, event: { select: { personalizedPrice: true, eventDate: true } } },
  });
  if (!letter) notFound();
  // El QR lleva solo el código de registro: el lector de caja lo "teclea" en la búsqueda.
  const qrSvg = await QRCode.toString(letter.pickupCode, { type: "svg", margin: 0 });
  const custom = customizationSchema.safeParse(letter.customization);

  return (
    <>
      <div className="no-print mx-auto mb-6 flex max-w-3xl items-center justify-between gap-3 px-4 text-white">
        <a href={`/cartita/${letter.pickupCode}`} className="text-sm text-white/60 hover:text-white">← Volver</a>
        <PrintButton label="Guardar PDF" />
      </div>
      <div className="print-area print-authorized mx-auto max-w-3xl px-4">
        <PickupTicket
          t={{
            pickupCode: letter.pickupCode,
            qrSvg,
            type: letter.type,
            status: letter.status,
            tutor: letter.participant ? partialName(letter.participant.fullName) : null,
            childName: letter.childName,
            price: letter.event.personalizedPrice,
            createdAt: letter.createdAt,
            eventDate: letter.event.eventDate,
            folioCode: letter.folioCode,
            customization: custom.success ? custom.data : null,
          }}
        />
      </div>
      <AutoPrint title={`cartita-${letter.pickupCode}`} />
    </>
  );
}
