import { connection, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getCurrentEvent } from "@/lib/letters";

export async function GET() {
  await connection(); // siempre en tiempo de petición (fuera del try: Next lo usa para abortar el prerender)
  try {
    const event = await getCurrentEvent();
    if (!event) return NextResponse.json({ error: "NOT_FOUND", message: "No hay evento" }, { status: 404 });
    const { name, prizeName, personalizedPrice, maxFreePerPhone, status, eventDate, raffleDrawAt } = event;
    return NextResponse.json({ name, prizeName, personalizedPrice, maxFreePerPhone, status, eventDate, raffleDrawAt });
  } catch (e) {
    return errorResponse(e);
  }
}
