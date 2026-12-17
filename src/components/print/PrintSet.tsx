import { buildMessage, behaviorYear, genericLetter, greeting } from "@/lib/reyes-messages";
import type { SealInfo } from "@/lib/seal";
import type { Customization } from "@/lib/validation";
import { CertificateSheet, EnvelopeSheet } from "./ExtraSheets";
import { printFontVars } from "./fonts";
import { LetterSheet } from "./LetterSheet";

/** Set de la personalizada: carta, certificado y sobre (SPECS 7.5c). */
export function PersonalizedSet({ data, eventDate, orderNumber, folioCode, qrSvg, seal }: { data: Customization; eventDate: Date; orderNumber?: string | null; folioCode?: string | null; qrSvg?: string | null; seal?: SealInfo | null }) {
  const year = behaviorYear(eventDate);
  return (
    <div className={`${printFontVars} flex flex-col gap-8`}>
      <LetterSheet greeting={greeting(data)} body={data.message || buildMessage(data, eventDate)} closing="Un abrazo mágico," orderNumber={orderNumber} folioCode={folioCode} qrSvg={qrSvg} seal={seal} />
      <CertificateSheet childName={data.childName} year={year} seal={seal} />
      <EnvelopeSheet fullName={data.childFullName || data.childName} year={year} />
    </div>
  );
}

/** Cartita gratuita: solo la carta principal, mensaje general y folio (SPECS 7.5). */
export function FreeLetter({ eventDate, folioCode, qrSvg, seal }: { eventDate: Date; folioCode?: string | null; qrSvg?: string | null; seal?: SealInfo | null }) {
  const { greeting: g, body } = genericLetter(eventDate);
  return (
    <div className={printFontVars}>
      <LetterSheet greeting={g} body={body} folioCode={folioCode} qrSvg={qrSvg} seal={seal} />
    </div>
  );
}
