import { connection } from "next/server";
import { getCurrentEvent } from "./letters";

const DATE_FMT = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Mexico_City" });

/** Datos públicos del evento para Server Components (siempre en tiempo de petición). */
export async function getPublicEvent() {
  await connection();
  const e = await getCurrentEvent();
  if (!e) return null;
  return {
    name: e.name,
    prizeName: e.prizeName,
    personalizedPrice: e.personalizedPrice,
    status: e.status,
    raffleRules: e.raffleRules,
    eventDateLabel: DATE_FMT.format(e.eventDate),
    raffleDrawLabel: e.raffleDrawAt ? DATE_FMT.format(e.raffleDrawAt) : null,
  };
}
