import { connection, NextResponse, type NextRequest } from "next/server";
import { errorResponse } from "@/lib/api";
import { normalizeCode, normalizePhone } from "@/lib/codes";
import { prisma } from "@/lib/db";
import { getCurrentEvent } from "@/lib/letters";
import { sealCode } from "@/lib/seal";
import { requireStaff } from "@/lib/session";

/** Búsqueda del mostrador por código, folio, pedido, teléfono, tutor o niño. Sin q: las 30 más recientes. */
export async function GET(request: NextRequest) {
  await connection(); // lee cookies: siempre en tiempo de petición
  try {
    await requireStaff();
    const event = await getCurrentEvent();
    if (!event) return NextResponse.json({ letters: [], stats: null });
    const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
    const code = normalizeCode(q);
    const phone = normalizePhone(q);
    const where = q
      ? {
          eventId: event.id,
          OR: [
            { pickupCode: code },
            { folioCode: code },
            { orderNumber: code },
            ...(phone ? [{ participant: { phone } }] : []),
            { participant: { fullName: { contains: q, mode: "insensitive" as const } } },
            { childName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : { eventId: event.id };
    const [letters, grouped] = await Promise.all([
      prisma.letterEntry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 30,
        include: { participant: { select: { fullName: true, phone: true } } },
      }),
      prisma.letterEntry.groupBy({ by: ["type", "status"], where: { eventId: event.id }, _count: true, _sum: { paidAmount: true } }),
    ]);
    const count = (type: string, status: string) => grouped.find((g) => g.type === type && g.status === status)?._count ?? 0;
    return NextResponse.json({
      price: event.personalizedPrice,
      eventStatus: event.status,
      stats: {
        folios: count("FREE", "DELIVERED"),
        personalized: count("PERSONALIZED", "DELIVERED"),
        collected: grouped.reduce((s, g) => s + (g._sum.paidAmount ?? 0), 0),
      },
      letters: letters.map((l) => ({
        id: l.id,
        type: l.type,
        status: l.status,
        pickupCode: l.pickupCode,
        folioCode: l.folioCode,
        orderNumber: l.orderNumber,
        sealCode: l.status === "DELIVERED" ? sealCode(l) : null,
        childName: l.childName,
        tutor: l.participant?.fullName ?? null,
        phone: l.participant?.phone ?? null,
        reprintCount: l.reprintCount,
        createdAt: l.createdAt,
      })),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
