import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { deliverLetter } from "@/lib/letters";
import { requireStaff } from "@/lib/session";

/** Entrega (gratuita) o cobro (personalizada) en una sola transacción; luego se abre la impresión. */
export async function POST(_req: Request, ctx: RouteContext<"/api/staff/letters/[id]/deliver">) {
  try {
    const staff = await requireStaff();
    const letter = await deliverLetter((await ctx.params).id, staff.id);
    return NextResponse.json({ id: letter.id, folioCode: letter.folioCode, orderNumber: letter.orderNumber, paidAmount: letter.paidAmount, printUrl: `/imprimir/${letter.id}` });
  } catch (e) {
    return errorResponse(e);
  }
}
