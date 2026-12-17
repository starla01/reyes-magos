import { connection, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { normalizeCode, partialName } from "@/lib/codes";
import { prisma } from "@/lib/db";

/** Consulta pública limitada por pickupCode, folio o número de pedido. */
export async function GET(_req: Request, ctx: RouteContext<"/api/lookup/[code]">) {
  await connection(); // siempre en tiempo de petición (fuera del try: Next lo usa para abortar el prerender)
  try {
    const code = normalizeCode((await ctx.params).code);
    const letter = await prisma.letterEntry.findFirst({
      where: { OR: [{ pickupCode: code }, { folioCode: code }, { orderNumber: code }] },
      include: { participant: { select: { fullName: true } } },
    });
    if (!letter) return NextResponse.json({ error: "NOT_FOUND", message: "Código no encontrado" }, { status: 404 });
    return NextResponse.json({
      type: letter.type,
      status: letter.status,
      pickupCode: letter.pickupCode,
      folioCode: letter.folioCode,
      tutor: letter.participant ? partialName(letter.participant.fullName) : null,
    });
  } catch (e) {
    return errorResponse(e);
  }
}
