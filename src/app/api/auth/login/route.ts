import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { errorResponse } from "@/lib/api";
import { prisma } from "@/lib/db";
import { clearLoginFailures, loginBlocked, registerLoginFailure, setSession } from "@/lib/session";

const schema = z.object({ username: z.string().trim().toLowerCase().min(1).max(40), pin: z.string().regex(/^\d{4,8}$/) });

export async function POST(request: Request) {
  if ((process.env.SESSION_SECRET ?? "").length < 32) {
    return NextResponse.json({ error: "MISCONFIGURED", message: "Falta configurar SESSION_SECRET en el servidor (mínimo 32 caracteres)." }, { status: 500 });
  }
  try {
    const { username, pin } = schema.parse(await request.json());
    if (loginBlocked(username)) {
      return NextResponse.json({ error: "BLOCKED", message: "Demasiados intentos. Espera 5 minutos." }, { status: 429 });
    }
    const staff = await prisma.staffUser.findUnique({ where: { username } });
    if (!staff || !staff.active || !(await bcrypt.compare(pin, staff.pinHash))) {
      registerLoginFailure(username);
      return NextResponse.json({ error: "INVALID_CREDENTIALS", message: "Usuario o PIN incorrecto" }, { status: 401 });
    }
    clearLoginFailures(username);
    await setSession(staff);
    await prisma.auditLog.create({ data: { action: "LOGIN", staffId: staff.id } });
    return NextResponse.json({ name: staff.name, role: staff.role });
  } catch (e) {
    return errorResponse(e);
  }
}
