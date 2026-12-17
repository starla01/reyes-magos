"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type FieldErrors = Partial<Record<"fullName" | "phone" | "email", string>>;

const input =
  "w-full rounded-md border border-line bg-white/[0.03] px-3.5 py-2.5 text-white placeholder:text-white/30 outline-none transition focus:border-amber-300/70 focus:bg-white/[0.05]";

export function FreeLetterForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!form.get("accept")) {
      setError("Para participar, acepta las bases de la rifa.");
      return;
    }
    setPending(true);
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch("/api/preregister", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          email: form.get("email") || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push(`/cartita/${data.pickupCode}`);
        return;
      }
      if (data.error === "INVALID_INPUT" && Array.isArray(data.details)) {
        const fe: FieldErrors = {};
        for (const issue of data.details) fe[issue.path?.[0] as keyof FieldErrors] ??= issue.message;
        setFieldErrors(fe);
      } else if (data.error === "FREE_LIMIT_REACHED") {
        setError("Este teléfono ya tiene su cartita gratuita. Si perdiste tu código, en el local te la encontramos con tu teléfono.");
      } else if (data.error === "EVENT_NOT_ACTIVE") {
        setError("El registro está cerrado por ahora.");
      } else {
        setError("No pudimos registrar tu cartita. Intenta de nuevo en un momento.");
      }
    } catch {
      setError("Sin conexión. Revisa tu internet e intenta de nuevo.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <Field label="Nombre del papá, mamá o tutor" error={fieldErrors.fullName}>
        <input name="fullName" required autoComplete="name" placeholder="Nombre completo" className={input} />
      </Field>
      <Field label="Teléfono / WhatsApp" hint="10 dígitos" error={fieldErrors.phone}>
        <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="771 123 4567" className={`${input} font-mono`} />
      </Field>
      <Field label="Correo (opcional)" error={fieldErrors.email}>
        <input name="email" type="email" autoComplete="email" placeholder="tu@correo.com" className={input} />
      </Field>

      <label className="flex items-start gap-3 text-sm text-white/60">
        <input type="checkbox" name="accept" required className="mt-1 accent-amber-300" />
        <span>
          Acepto las <Link href="/bases" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">bases de la rifa</Link>{" "}
          y el uso de mis datos solo para este evento.
        </span>
      </label>

      {error && <p role="alert" className="rounded-md border border-amber-300/30 bg-amber-300/5 px-3.5 py-2.5 text-sm text-amber-100">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="group inline-flex items-center justify-center gap-2 rounded-md bg-amber-300 px-5 py-3 font-medium text-black transition hover:bg-amber-200 disabled:opacity-60"
      >
        {pending ? "Generando…" : "Obtener mi código"}
        <span className="transition group-hover:translate-x-0.5" aria-hidden>→</span>
      </button>
    </form>
  );
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex justify-between text-sm text-white/80">
        {label}
        {hint && <span className="font-mono text-xs text-white/35">{hint}</span>}
      </span>
      {children}
      {error && <span className="text-sm text-amber-200">{error}</span>}
    </label>
  );
}
