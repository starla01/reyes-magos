"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

type Letter = {
  id: string;
  type: "FREE" | "PERSONALIZED";
  status: "PENDING_PICKUP" | "DELIVERED" | "VOID";
  pickupCode: string;
  folioCode: string | null;
  orderNumber: string | null;
  sealCode: string | null;
  childName: string | null;
  tutor: string | null;
  phone: string | null;
  reprintCount: number;
};
type Data = { price: number; eventStatus: string; stats: { folios: number; personalized: number; collected: number } | null; letters: Letter[] };

const MSG: Record<string, string> = {
  FREE_LIMIT_REACHED: "Este teléfono ya recogió su cartita gratuita.",
  EVENT_NOT_ACTIVE: "La caja no está abierta (estado del evento).",
  INVALID_STATE: "Esta cartita ya se entregó o está anulada.",
  CUSTOMIZATION_INCOMPLETE: "A la personalizada le faltan datos del wizard.",
};

export function StaffApp() {
  const [me, setMe] = useState<{ name: string; role: string } | null | undefined>(undefined);

  useEffect(() => {
    fetch("/api/auth/me").then(async (r) => setMe(r.ok ? await r.json() : null));
  }, []);

  if (me === undefined) return <p className="p-10 text-center text-slate-500">Cargando…</p>;
  if (!me) return <Login onLogin={setMe} />;
  return <Counter me={me} onLogout={() => setMe(null)} />;
}

function Login({ onLogin }: { onLogin: (m: { name: string; role: string }) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: f.get("username"), pin: f.get("pin") }),
    });
    const d = await r.json();
    setPending(false);
    if (r.ok) onLogin(d);
    else setError(d.message ?? "No se pudo entrar");
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-24 flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">Caja · Reyes Magos</h1>
      <input name="username" placeholder="Usuario" autoComplete="username" required className="rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900" />
      <input name="pin" placeholder="PIN" type="password" inputMode="numeric" autoComplete="current-password" required className="rounded-lg border border-slate-300 px-3 py-2.5 font-mono text-slate-900" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button disabled={pending} className="rounded-lg bg-slate-900 py-3 font-medium text-white disabled:opacity-60">Entrar</button>
    </form>
  );
}

function Counter({ me, onLogout }: { me: { name: string; role: string }; onLogout: () => void }) {
  const [q, setQ] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async (query: string) => {
    const r = await fetch(`/api/staff/letters?q=${encodeURIComponent(query)}`);
    if (r.status === 401) return onLogout();
    setData(await r.json());
  }, [onLogout]);

  useEffect(() => {
    const t = setTimeout(() => load(q), 250);
    return () => clearTimeout(t);
  }, [q, load]);

  async function act(letter: Letter, kind: "deliver" | "reprint") {
    if (kind === "deliver" && letter.type === "PERSONALIZED" && confirming !== letter.id) {
      setConfirming(letter.id);
      return;
    }
    setConfirming(null);
    setBusy(letter.id);
    setNotice(null);
    // Se abre la pestaña antes del fetch para que el navegador no la bloquee.
    const tab = window.open("about:blank", "_blank");
    const r = await fetch(`/api/staff/letters/${letter.id}/${kind}`, { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    const d = await r.json();
    setBusy(null);
    if (r.ok) {
      if (tab) tab.location.href = `${d.printUrl}?auto=1`;
      setNotice({
        kind: "ok",
        text: kind === "reprint" ? `Reimpresión de ${letter.folioCode ?? letter.orderNumber}` : d.orderNumber ? `Cobrado $${d.paidAmount} · folio ${d.folioCode}` : `Folio ${d.folioCode} entregado`,
      });
      setQ("");
      input.current?.focus();
      load("");
    } else {
      tab?.close();
      setNotice({ kind: "error", text: MSG[d.error] ?? d.message ?? "Error" });
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    onLogout();
  }

  const price = data?.price ?? 0;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Caja · Reyes Magos</h1>
          <p className="text-sm text-slate-500">{me.name}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {data?.stats && (
            <>
              <Stat label="Folios" value={data.stats.folios} />
              <Stat label="Personalizadas" value={data.stats.personalized} />
              <Stat label="Recaudado" value={`$${data.stats.collected}`} />
            </>
          )}
          <Link href="/armar" target="_blank" className="rounded-lg bg-slate-900 px-3 py-2 text-white">+ Nueva cartita</Link>
          <button onClick={logout} className="rounded-lg px-3 py-2 text-slate-500 hover:text-slate-900">Salir</button>
        </div>
      </header>

      {data && data.eventStatus !== "ACTIVE_EVENT" && (
        <p className="mt-4 rounded-lg bg-amber-100 px-4 py-2 text-sm text-amber-900">El evento no está en modo caja ({data.eventStatus}). No se puede entregar ni cobrar.</p>
      )}

      <input
        ref={input}
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Escanea el QR o escribe código, folio, teléfono o nombre"
        className="mt-6 w-full rounded-xl border border-slate-300 bg-white px-4 py-4 font-mono text-lg text-slate-900 shadow-sm outline-none focus:border-slate-900"
      />

      {notice && (
        <p className={`mt-3 rounded-lg px-4 py-2 text-sm ${notice.kind === "ok" ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>{notice.text}</p>
      )}

      <ul className="mt-4 flex flex-col gap-2">
        {data?.letters.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <span className="w-20 font-mono text-lg font-semibold text-slate-900">{l.pickupCode}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${l.type === "FREE" ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"}`}>
              {l.type === "FREE" ? "GRATIS" : `PERSONALIZADA $${price}`}
            </span>
            <div className="min-w-40 flex-1 text-sm text-slate-700">
              <p>{l.type === "PERSONALIZED" ? `Para ${l.childName}` : l.tutor ?? "—"}</p>
              <p className="text-slate-400">
                {l.type === "PERSONALIZED" && l.tutor ? `${l.tutor} · ` : ""}
                {l.phone ?? ""}
              </p>
            </div>
            <span className="font-mono text-sm text-slate-500">
              {l.status === "DELIVERED" ? `${l.folioCode} · sello ${l.sealCode}` : l.status === "VOID" ? "ANULADA" : "Pendiente"}
              {l.reprintCount > 0 ? ` · ${l.reprintCount} reimpr.` : ""}
            </span>
            {l.status === "PENDING_PICKUP" && (
              <button
                disabled={busy === l.id}
                onClick={() => act(l, "deliver")}
                className={`min-w-52 rounded-lg px-4 py-2.5 font-medium text-white disabled:opacity-50 ${l.type === "FREE" ? "bg-emerald-600 hover:bg-emerald-700" : confirming === l.id ? "bg-orange-600" : "bg-blue-600 hover:bg-blue-700"}`}
              >
                {l.type === "FREE" ? "Entregar e imprimir" : confirming === l.id ? `Confirmar cobro de $${price}` : `Cobrar $${price} e imprimir`}
              </button>
            )}
            {l.status === "DELIVERED" && (
              <button disabled={busy === l.id} onClick={() => act(l, "reprint")} className="min-w-52 rounded-lg bg-slate-200 px-4 py-2.5 font-medium text-slate-800 hover:bg-slate-300 disabled:opacity-50">
                Reimprimir
              </button>
            )}
          </li>
        ))}
        {data && data.letters.length === 0 && <li className="py-10 text-center text-slate-400">Sin resultados</li>}
      </ul>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <span className="rounded-lg bg-white px-3 py-2 text-slate-600 shadow-sm">
      {label}: <b className="font-mono text-slate-900">{value}</b>
    </span>
  );
}
