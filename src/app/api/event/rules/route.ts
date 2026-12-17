import { connection, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getCurrentEvent } from "@/lib/letters";

export async function GET() {
  await connection(); // siempre en tiempo de petición (fuera del try: Next lo usa para abortar el prerender)
  try {
    const event = await getCurrentEvent();
    if (!event) return NextResponse.json({ error: "NOT_FOUND", message: "No hay evento" }, { status: 404 });
    return NextResponse.json({ name: event.name, raffleRules: event.raffleRules, raffleDrawAt: event.raffleDrawAt });
  } catch (e) {
    return errorResponse(e);
  }
}
