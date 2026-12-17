import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import QRCode from "qrcode";
import { Suspense } from "react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { normalizeCode, partialName } from "@/lib/codes";
import { prisma } from "@/lib/db";

export default function CartitaPage({ params }: PageProps<"/cartita/[code]">) {
  return (
    <>
      <SiteNav />
      <main className="grid-lines flex-1 border-b border-line">
        <Suspense fallback={<div className="mx-auto max-w-xl px-5 py-24 font-mono text-white/40">Cargando…</div>}>
          <Receipt params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function Receipt({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const code = normalizeCode((await params).code);
  const letter = await prisma.letterEntry.findUnique({
    where: { pickupCode: code },
    include: { participant: { select: { fullName: true } }, event: { select: { personalizedPrice: true } } },
  });
  if (!letter) notFound();
  const personalized = letter.type === "PERSONALIZED";
  const price = letter.event.personalizedPrice;

  // El QR contiene solo el código: el lector del mostrador lo "teclea" en la búsqueda.
  const qrSvg = await QRCode.toString(letter.pickupCode, { type: "svg", margin: 1, color: { dark: "#000000", light: "#ffffff" } });
  const qrDataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(qrSvg)}`;
  const delivered = letter.status === "DELIVERED";

  return (
    <div className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.3em] text-white/45">
        <span className="h-px w-8 bg-amber-300/70" />
        {delivered ? "Cartita entregada" : personalized ? `Personalizada para ${letter.childName}` : "Cartita gratuita"}
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
        {delivered ? (personalized ? "¡Lista!" : "¡Ya tienes tu folio!") : "Pasa a caja con este código."}
      </h1>
      {letter.participant && <p className="mt-3 text-white/50">A nombre de {partialName(letter.participant.fullName)}</p>}

      <div className="mt-10 overflow-hidden rounded-xl border border-line bg-night print:border-black">
        <div className="flex items-center justify-between border-b border-line px-5 py-3 font-mono text-xs text-white/45">
          <span>CÓDIGO DE REGISTRO</span>
          <span className={delivered ? "text-emerald-400" : "text-amber-300"}>
            ● {delivered ? "ENTREGADA" : personalized ? `A PAGAR $${price}` : "GRATIS"}
          </span>
        </div>
        <div className="flex flex-col items-center gap-6 px-5 py-10 sm:flex-row sm:justify-between sm:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG generado en el servidor */}
          <img src={qrDataUrl} alt={`QR del código ${letter.pickupCode}`} className="h-44 w-44 rounded-md bg-white p-2" />
          <div className="text-center sm:text-right">
            <p className="font-mono text-5xl font-medium tracking-[0.15em] text-white">{letter.pickupCode}</p>
            {delivered && letter.folioCode && (
              <p className="mt-4 font-mono text-lg text-amber-300">FOLIO {letter.folioCode}</p>
            )}
          </div>
        </div>
      </div>

      <ol className="mt-10 flex flex-col gap-4 text-white/65">
        <li className="flex gap-4"><span className="font-mono text-amber-300">01</span>Muestra este código o QR en caja.</li>
        {personalized ? (
          <li className="flex gap-4"><span className="font-mono text-amber-300">02</span>Paga ${price} y te imprimimos la carta, el certificado y el sobre.</li>
        ) : (
          <li className="flex gap-4"><span className="font-mono text-amber-300">02</span>Recibe tu carta impresa con su folio para la rifa gratuita.</li>
        )}
      </ol>

      <div className="mt-10 print:hidden">
        <a href={`/cartita/${letter.pickupCode}/pdf`} className="inline-block rounded-md bg-white px-6 py-3 font-medium text-black hover:bg-white/85">
          Descargar PDF
        </a>
        <p className="mt-3 text-sm text-white/45">
          Trae el PDF impreso o en tu celular. Incluye tu QR y una vista previa de {personalized ? "tu set" : "tu cartita"}.{" "}
          <Link href="/bases" className="underline hover:text-white/70">Bases de la rifa</Link>
        </p>
        {!personalized && !delivered && (
          <p className="mt-4 text-sm text-white/60">
            ¿Prefieres el set personalizado con el nombre de tu peque (${price})?{" "}
            <Link href="/armar" className="font-medium text-amber-300 underline hover:text-amber-200">Ármalo aquí</Link>
          </p>
        )}
      </div>
    </div>
  );
}
