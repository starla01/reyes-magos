import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { createFreeLetter } from "@/lib/letters";
import { preregisterSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = preregisterSchema.parse(await request.json());
    const letter = await createFreeLetter(input);
    return NextResponse.json(
      { pickupCode: letter.pickupCode, letterId: letter.id, status: letter.status, receiptUrl: `/cartita/${letter.pickupCode}` },
      { status: 201 },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
