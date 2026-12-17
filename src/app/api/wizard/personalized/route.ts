import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse } from "@/lib/api";
import { createPersonalizedLetter } from "@/lib/letters";
import { customizationSchema, phoneSchema } from "@/lib/validation";

const schema = z.object({
  customization: customizationSchema,
  tutor: z.object({ fullName: z.string().trim().min(3).max(120), phone: phoneSchema }).optional(),
});

/** Wizard de los papás: guarda la personalizada lista para cobrar e imprimir en caja. */
export async function POST(request: Request) {
  try {
    const { customization, tutor } = schema.parse(await request.json());
    const letter = await createPersonalizedLetter(customization, tutor);
    return NextResponse.json({ pickupCode: letter.pickupCode, letterId: letter.id, receiptUrl: `/cartita/${letter.pickupCode}` }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
