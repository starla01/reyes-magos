import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse } from "@/lib/api";
import { reprintLetter } from "@/lib/letters";
import { requireStaff } from "@/lib/session";

const schema = z.object({ reason: z.string().trim().max(200).optional() });

export async function POST(request: Request, ctx: RouteContext<"/api/staff/letters/[id]/reprint">) {
  try {
    const staff = await requireStaff();
    const { reason } = schema.parse(await request.json().catch(() => ({})));
    const letter = await reprintLetter((await ctx.params).id, staff.id, reason);
    return NextResponse.json({ id: letter.id, reprintCount: letter.reprintCount, printUrl: `/imprimir/${letter.id}` });
  } catch (e) {
    return errorResponse(e);
  }
}
