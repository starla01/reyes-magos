"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { CertificateCard, EnvelopeSheet } from "@/components/print/ExtraSheets";
import { printFontVars } from "@/components/print/fonts";
import { LetterSheet } from "@/components/print/LetterSheet";
import { behaviorYear, buildMessage, genericLetter, greeting, MESSAGE_LABELS } from "@/lib/reyes-messages";
import { MESSAGE_IDS, type Customization } from "@/lib/validation";

type Mode = "free" | "personalized";
type Tab = "carta" | "certificado" | "sobre";

const field =
  "w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-3 text-white placeholder:text-white/30 outline-none transition focus:border-amber-300/70";

const PERSONALIZED_STEPS = ["Niño o niña", "Detalles", "Mensaje", "Sobre", "Enviar"] as const;

export function Wizard({ price, eventDateIso }: { price: number; eventDateIso: string }) {
  const router = useRouter();
  const eventDate = useMemo(() => new Date(eventDateIso), [eventDateIso]);
  const [mode, setMode] = useState<Mode | null>(null);
  const [step, setStep] = useState(0);
  const [tab, setTab] = useState<Tab>("carta");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Datos del wizard
  const [childName, setChildName] = useState("");
  const [gender, setGender] = useState<Customization["gender"]>("nina");
  const [childAge, setChildAge] = useState("");
  const [city, setCity] = useState("");
  const [mention, setMention] = useState("");
  const [baseMessageId, setBaseMessageId] = useState<Customization["baseMessageId"]>("estrella");
  const [customMessage, setCustomMessage] = useState<string | null>(null); // null = usa el mensaje base
  const [childFullName, setChildFullName] = useState("");
  const [tutorName, setTutorName] = useState("");
  const [tutorPhone, setTutorPhone] = useState("");
  const [accept, setAccept] = useState(false);

  const shownName = childName.trim() || (gender === "nina" ? "Sofía" : "Mateo");
  const msgInput = {
    childName: shownName,
    gender,
    childAge: childAge ? Number(childAge) : undefined,
    city: city.trim() || undefined,
    mention: mention.trim() || undefined,
    baseMessageId,
  };
  const message = customMessage ?? buildMessage(msgInput, eventDate);
  const envelopeName = childFullName.trim() || shownName;

  function goStep(n: number) {
    setError(null);
    setStep(n);
    if (mode === "personalized") setTab(n === 3 ? "sobre" : "carta");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function next() {
    if (mode === "personalized" && step === 0 && !childName.trim()) return setError("Escribe el nombre del niño o niña.");
    goStep(step + 1);
  }

  async function submit() {
    setError(null);
    if (!accept) return setError("Para continuar, acepta las bases de la rifa y el aviso de datos.");
    setPending(true);
    try {
      const res =
        mode === "free"
          ? await fetch("/api/preregister", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ fullName: tutorName, phone: tutorPhone }),
            })
          : await fetch("/api/wizard/personalized", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                customization: {
                  childName: childName.trim(),
                  childFullName: childFullName.trim() || undefined,
                  gender,
                  childAge: childAge ? Number(childAge) : undefined,
                  city: city.trim() || undefined,
                  mention: mention.trim() || undefined,
                  baseMessageId,
                  message,
                },
                tutor: tutorName.trim() && tutorPhone.trim() ? { fullName: tutorName, phone: tutorPhone } : undefined,
              }),
            });
      const data = await res.json();
      if (res.ok) return router.push(`/cartita/${data.pickupCode}`);
      if (data.error === "FREE_LIMIT_REACHED") setError("Este teléfono ya tiene su cartita gratuita. En caja te la buscan con tu teléfono.");
      else if (data.error === "EVENT_NOT_ACTIVE") setError("La caja todavía no está abierta.");
      else if (data.error === "INVALID_INPUT") setError(data.details?.[0]?.message ? `Revisa los datos: ${data.details[0].message}` : "Revisa los datos.");
      else setError("No se pudo guardar. Intenta de nuevo.");
    } catch {
      setError("Sin conexión. Intenta de nuevo.");
    }
    setPending(false);
  }

  // ---------- Paso 0: elegir cartita ----------
  if (!mode) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Elige tu cartita</h1>
        <p className="mt-3 text-center text-white/60">Te mostramos cómo queda antes de imprimir.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Choice
            onClick={() => {
              setMode("free");
              setStep(0);
            }}
            tag="Gratis"
            title="Carta de los Reyes"
            lines={["Mensaje de los Reyes Magos", "Folio para la rifa de la consola"]}
            preview={<FreeLetterPreview eventDate={eventDate} />}
          />
          <Choice
            onClick={() => {
              setMode("personalized");
              setStep(0);
            }}
            tag={`$${price}`}
            highlight
            title="Personalizada"
            lines={["Carta con el nombre de tu peque", "Certificado de buen comportamiento", "Sobre con su nombre", "Folio para la rifa"]}
            preview={
              <div className={printFontVars}>
                <LetterSheet greeting={greeting({ childName: "Sofía", gender: "nina" })} body={buildMessage({ childName: "Sofía", gender: "nina", baseMessageId: "estrella" }, eventDate)} closing="Un abrazo mágico," />
              </div>
            }
          />
        </div>
      </div>
    );
  }

  const steps = mode === "free" ? (["Tus datos"] as const) : PERSONALIZED_STEPS;
  const last = step === steps.length - 1;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-28 pt-4 md:grid-cols-[1fr_420px] md:gap-10 md:pt-8">
      {/* Vista previa en vivo */}
      <div className="sticky top-14 z-10 -mx-4 bg-[#150c2e]/95 px-4 pb-3 pt-2 backdrop-blur md:static md:mx-0 md:bg-transparent md:p-0">
        {mode === "personalized" && (
          <div className="mb-2 flex justify-center gap-1 text-xs">
            {(["carta", "certificado", "sobre"] as Tab[]).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-full px-3 py-1 capitalize ${tab === t ? "bg-white text-black" : "text-white/60"}`}>
                {t}
              </button>
            ))}
          </div>
        )}
        <div className={`${printFontVars} mx-auto`} style={{ width: tab === "certificado" ? "min(100%, calc(38vh * 1.44))" : "min(100%, calc(38vh * 0.7727))" }}>
          {mode === "free" ? (
            <FreeLetterPreview eventDate={eventDate} />
          ) : tab === "carta" ? (
            <LetterSheet greeting={greeting({ childName: shownName, gender })} body={message} closing="Un abrazo mágico," folioCode="RM-2027-····" />
          ) : tab === "certificado" ? (
            <div className="pt-[20%] pb-[20%]"><div className="shadow-xl shadow-black/30"><CertificateCard childName={shownName} year={behaviorYear(eventDate)} /></div></div>
          ) : (
            <EnvelopeSheet fullName={envelopeName} year={behaviorYear(eventDate)} />
          )}
        </div>
        <p className="mt-2 text-center text-xs text-white/40 md:hidden">Vista previa · se actualiza mientras escribes</p>
      </div>

      {/* Formulario por pasos */}
      <div>
        <div className="flex items-center justify-between text-xs text-white/50">
          <button type="button" onClick={() => (step === 0 ? setMode(null) : goStep(step - 1))} className="hover:text-white">
            ← {step === 0 ? "Cambiar cartita" : "Atrás"}
          </button>
          <span className="font-mono">
            {step + 1} / {steps.length}
          </span>
        </div>
        <div className="mt-3 flex gap-1">
          {steps.map((s, i) => (
            <span key={s} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-amber-300" : "bg-white/15"}`} />
          ))}
        </div>
        <h2 className="mt-6 text-2xl font-semibold">{steps[step]}</h2>

        <div className="mt-5 flex flex-col gap-4">
          {mode === "free" && (
            <>
              <p className="text-white/60">Tu cartita trae un folio para la rifa. Solo necesitamos tus datos.</p>
              <Field label="Tu nombre"><input className={field} value={tutorName} onChange={(e) => setTutorName(e.target.value)} autoComplete="name" placeholder="Nombre y apellido" /></Field>
              <Field label="Tu teléfono"><input className={`${field} font-mono`} value={tutorPhone} onChange={(e) => setTutorPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="771 123 4567" /></Field>
              <Accept checked={accept} onChange={setAccept} />
            </>
          )}

          {mode === "personalized" && step === 0 && (
            <>
              <Field label="Nombre"><input className={field} value={childName} onChange={(e) => setChildName(e.target.value)} placeholder="¿Cómo se llama?" maxLength={30} autoFocus /></Field>
              <Field label="Es">
                <div className="grid grid-cols-2 gap-2">
                  {(["nina", "nino"] as const).map((g) => (
                    <button key={g} type="button" onClick={() => setGender(g)} className={`rounded-xl border px-4 py-3 ${gender === g ? "border-amber-300 bg-amber-300/10 text-amber-200" : "border-white/15 text-white/70"}`}>
                      {g === "nina" ? "Niña" : "Niño"}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Edad (opcional)">
                <select className={field} value={childAge} onChange={(e) => setChildAge(e.target.value)}>
                  <option value="">Sin edad</option>
                  {Array.from({ length: 14 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? "año" : "años"}</option>
                  ))}
                </select>
              </Field>
            </>
          )}

          {mode === "personalized" && step === 1 && (
            <>
              <p className="text-white/60">Opcional. Hacen la carta más especial.</p>
              <Field label="Ciudad o colonia"><input className={field} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Pachuca" maxLength={40} /></Field>
              <Field label="Alguien a quien mandarle saludos"><input className={field} value={mention} onChange={(e) => setMention(e.target.value)} placeholder="Su hermano, su abuela, su perrito…" maxLength={30} /></Field>
            </>
          )}

          {mode === "personalized" && step === 2 && (
            <>
              <div className="grid gap-2">
                {MESSAGE_IDS.map((id) => (
                  <button key={id} type="button" onClick={() => { setBaseMessageId(id); setCustomMessage(null); }} className={`rounded-xl border px-4 py-3 text-left ${baseMessageId === id ? "border-amber-300 bg-amber-300/10 text-amber-100" : "border-white/15 text-white/70"}`}>
                    {MESSAGE_LABELS[id]}
                  </button>
                ))}
              </div>
              <Field label="Puedes editarlo">
                <textarea className={`${field} min-h-48 text-sm leading-relaxed`} value={message} onChange={(e) => setCustomMessage(e.target.value)} maxLength={1400} />
              </Field>
              {customMessage !== null && (
                <button type="button" onClick={() => setCustomMessage(null)} className="self-start text-sm text-amber-300">Volver al mensaje original</button>
              )}
            </>
          )}

          {mode === "personalized" && step === 3 && (
            <Field label="Nombre completo para el sobre"><input className={field} value={childFullName} onChange={(e) => setChildFullName(e.target.value)} placeholder={`${shownName} Apellido Apellido`} maxLength={60} /></Field>
          )}

          {mode === "personalized" && step === 4 && (
            <>
              <p className="text-white/60">Revisa la carta, el certificado y el sobre arriba. En caja pagas ${price} y te la imprimimos.</p>
              <Field label="Tu nombre (opcional)"><input className={field} value={tutorName} onChange={(e) => setTutorName(e.target.value)} autoComplete="name" /></Field>
              <Field label="Tu teléfono (opcional, para encontrarla rápido)"><input className={`${field} font-mono`} value={tutorPhone} onChange={(e) => setTutorPhone(e.target.value)} inputMode="tel" autoComplete="tel" /></Field>
              <Accept checked={accept} onChange={setAccept} />
            </>
          )}

          {error && <p role="alert" className="rounded-xl border border-amber-300/30 bg-amber-300/5 px-3.5 py-2.5 text-sm text-amber-100">{error}</p>}
        </div>

        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#150c2e]/95 p-4 backdrop-blur md:static md:mt-8 md:border-0 md:bg-transparent md:p-0">
          <button
            type="button"
            disabled={pending}
            onClick={last ? submit : next}
            className="w-full rounded-full bg-amber-300 px-5 py-3.5 font-medium text-[#1b1236] transition hover:bg-amber-200 disabled:opacity-60"
          >
            {pending ? "Un momento…" : last ? (mode === "free" ? "Pedir mi cartita gratis" : `Enviar a caja · $${price}`) : "Siguiente"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FreeLetterPreview({ eventDate }: { eventDate: Date }) {
  const { greeting: g, body } = genericLetter(eventDate);
  return (
    <div className={printFontVars}>
      <LetterSheet greeting={g} body={body} folioCode="RM-2027-····" />
    </div>
  );
}

function Choice({ onClick, tag, title, lines, preview, highlight }: { onClick: () => void; tag: string; title: string; lines: string[]; preview: ReactNode; highlight?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition hover:-translate-y-0.5 ${highlight ? "border-amber-300/50 bg-amber-300/[0.06]" : "border-white/15 bg-white/[0.04]"}`}>
      <div className="bg-black/20 px-10 pt-6">
        <div className="pointer-events-none">{preview}</div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between">
          <span className="text-xl font-semibold">{title}</span>
          <span className={`rounded-full px-3 py-1 font-mono text-sm ${highlight ? "bg-amber-300 text-[#1b1236]" : "border border-white/20"}`}>{tag}</span>
        </div>
        <ul className="mt-3 flex flex-col gap-1 text-sm text-white/65">
          {lines.map((l) => <li key={l}>✦ {l}</li>)}
        </ul>
        <span className="mt-4 text-sm text-amber-300 group-hover:text-amber-200">Elegir →</span>
      </div>
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm text-white/75">{label}</span>
      {children}
    </label>
  );
}

function Accept({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start gap-3 text-sm text-white/60">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 accent-amber-300" />
      <span>
        Acepto las <Link href="/bases" target="_blank" className="text-white underline decoration-white/30 underline-offset-4">bases de la rifa</Link> y el uso de mis datos solo para este evento.
      </span>
    </label>
  );
}
