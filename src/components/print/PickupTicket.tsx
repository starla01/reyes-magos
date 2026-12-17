import type { ReactNode } from "react";
import { behaviorYear, buildMessage, genericLetter, greeting } from "@/lib/reyes-messages";
import type { Customization } from "@/lib/validation";
import { CertificateCard, EnvelopeSheet } from "./ExtraSheets";
import { printFontVars } from "./fonts";
import { LetterSheet } from "./LetterSheet";
import { P } from "./palette";
import { Sheet } from "./Sheet";

export type TicketInfo = {
  pickupCode: string;
  qrSvg: string;
  type: "FREE" | "PERSONALIZED";
  status: "PENDING_PICKUP" | "DELIVERED" | "VOID";
  tutor: string | null;
  childName: string | null;
  price: number;
  createdAt: Date;
  eventDate: Date;
  folioCode: string | null;
  customization: Customization | null;
};

/**
 * Pase para caja (una hoja carta). Lleva el QR del código de registro y una miniatura de lo que
 * se va a imprimir. No es la carta: las miniaturas van marcadas como vista previa y sin sello.
 */
export function PickupTicket({ t }: { t: TicketInfo }) {
  const personalized = t.type === "PERSONALIZED";
  const year = behaviorYear(t.eventDate);
  const fmt = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeStyle: "short", timeZone: "America/Mexico_City" });

  return (
    <div className={printFontVars}>
      <Sheet label="Pase para caja">
        <div className="absolute inset-0 flex flex-col" style={{ padding: "5cqw 6cqw", color: P.ink }}>
          {/* encabezado */}
          <div className="flex items-end justify-between border-b-[0.3cqw] pb-[1.5cqw]" style={{ borderColor: P.gold }}>
            <div>
              <p style={{ fontFamily: "var(--font-title)", fontSize: "1.5cqw", letterSpacing: "0.3em", color: P.blue }}>PASE PARA CAJA</p>
              <p style={{ fontFamily: "var(--font-script)", fontSize: "5.2cqw", lineHeight: 1.1, color: P.blue }}>Cartita a los Reyes Magos</p>
            </div>
            <p className="text-right" style={{ fontSize: "1.5cqw", color: "#555" }}>Día de Reyes {t.eventDate.getUTCFullYear()}</p>
          </div>

          {/* QR y datos */}
          <div className="mt-[3cqw] flex gap-[4cqw]">
            <div className="shrink-0 rounded-[1cqw] border-[0.3cqw] bg-white p-[1.2cqw]" style={{ borderColor: P.gold, width: "30cqw" }}>
              <div className="aspect-square w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: t.qrSvg }} />
              <p className="mt-[0.8cqw] text-center font-mono font-semibold" style={{ fontSize: "3.6cqw", letterSpacing: "0.15em" }}>{t.pickupCode}</p>
            </div>
            <div className="flex flex-1 flex-col justify-center gap-[1.4cqw]" style={{ fontSize: "1.9cqw" }}>
              <Badge personalized={personalized} price={t.price} />
              {personalized && t.childName && <Row k="Para" v={t.childName} />}
              {t.tutor && <Row k="A nombre de" v={t.tutor} />}
              <Row k="Registrada" v={fmt.format(t.createdAt)} />
              <Row k="Estado" v={t.status === "DELIVERED" ? `Ya impresa${t.folioCode ? ` · folio ${t.folioCode}` : ""}` : t.status === "VOID" ? "Anulada" : "Pendiente de imprimir"} />
              <ol className="mt-[0.6cqw] flex flex-col gap-[0.6cqw]" style={{ fontSize: "1.7cqw", color: "#333" }}>
                <li>1. Muestra esta hoja (impresa o en tu celular) en caja.</li>
                <li>2. {personalized ? `Paga $${t.price} y la caja imprime tu set.` : "La caja imprime tu cartita gratis."}</li>
                <li>3. Recibe tu folio para la rifa gratuita.</li>
              </ol>
            </div>
          </div>

          {/* lo que vas a recibir */}
          <div className="mt-[3.5cqw] flex flex-1 flex-col">
            <p style={{ fontFamily: "var(--font-title)", fontSize: "1.6cqw", letterSpacing: "0.25em", color: P.blue }}>
              {personalized ? "TU SET PERSONALIZADO INCLUYE" : "TU CARTITA GRATUITA"}
            </p>
            <ul className="mt-[1cqw] flex flex-wrap gap-x-[3cqw] gap-y-[0.4cqw]" style={{ fontSize: "1.7cqw" }}>
              {(personalized
                ? ["Carta de los Reyes con el nombre", "Certificado de buen comportamiento", "Sobre personalizado", "Folio para la rifa gratuita"]
                : ["Carta de los Reyes con mensaje general", "Folio para la rifa gratuita"]
              ).map((x) => (
                <li key={x}>✦ {x}</li>
              ))}
            </ul>
            <div className="ticket-minis mt-[2cqw] flex flex-1 items-start justify-center gap-[3cqw]">
              {personalized && t.customization ? (
                <>
                  <Mini w={24} label="Carta">
                    <LetterSheet greeting={greeting(t.customization)} body={t.customization.message || buildMessage(t.customization, t.eventDate)} closing="Un abrazo mágico," folioCode="RM-····-····" />
                  </Mini>
                  <Mini w={30} label="Certificado" pad>
                    <CertificateCard childName={t.customization.childName} year={year} />
                  </Mini>
                  <Mini w={24} label="Sobre">
                    <EnvelopeSheet fullName={t.customization.childFullName || t.customization.childName} year={year} />
                  </Mini>
                </>
              ) : (
                <Mini w={30} label="Carta">
                  <LetterSheet {...genericLetterProps(t.eventDate)} folioCode="RM-····-····" />
                </Mini>
              )}
            </div>
          </div>

          <p className="mt-[2cqw] border-t pt-[1.2cqw] text-center" style={{ fontSize: "1.45cqw", color: "#666", borderColor: "#ddd" }}>
            Esta hoja no es la carta. La cartita oficial se imprime en caja con el sello de los Reyes Magos. La rifa es gratuita.
          </p>
        </div>
      </Sheet>
    </div>
  );
}

function genericLetterProps(eventDate: Date) {
  const { greeting: g, body } = genericLetter(eventDate);
  return { greeting: g, body };
}

function Badge({ personalized, price }: { personalized: boolean; price: number }) {
  return (
    <span className="self-start rounded-full px-[1.6cqw] py-[0.5cqw] font-semibold text-white" style={{ background: personalized ? P.blue : "#15803d", fontSize: "1.7cqw" }}>
      {personalized ? `Set personalizado · $${price}` : "Cartita gratuita"}
    </span>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <p>
      <span style={{ color: "#777" }}>{k}: </span>
      <strong>{v}</strong>
    </p>
  );
}

/** Miniatura con marca de vista previa. */
function Mini({ w, label, pad, children }: { w: number; label: string; pad?: boolean; children: ReactNode }) {
  return (
    <figure className="flex flex-col items-center" style={{ width: `${w}cqw` }}>
      <div className={`relative w-full ${pad ? "pt-[18%]" : ""}`}>
        <div className="shadow-md">{children}</div>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="-rotate-[24deg] rounded border-[0.25cqw] bg-white/70 px-[1cqw] font-bold" style={{ fontSize: "1.8cqw", letterSpacing: "0.2em", color: "#b91c1c", borderColor: "#b91c1c" }}>
            VISTA PREVIA
          </span>
        </div>
      </div>
      <figcaption className="mt-[0.8cqw]" style={{ fontSize: "1.5cqw", color: "#555" }}>{label}</figcaption>
    </figure>
  );
}
