import { connection, NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { getStaff } from "@/lib/session";

export async function GET() {
  await connection(); // lee cookies: siempre en tiempo de petición
  try {
    const staff = await getStaff();
    if (!staff) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    return NextResponse.json({ name: staff.name, role: staff.role });
  } catch (e) {
    return errorResponse(e);
  }
}
