import { connection, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/** Diagnóstico de configuración. No expone secretos: solo dice qué está listo y qué falta. */
export async function GET() {
  await connection();
  const env = {
    DATABASE_URL: !!process.env.DATABASE_URL,
    SESSION_SECRET: (process.env.SESSION_SECRET ?? "").length >= 32 ? "ok" : process.env.SESSION_SECRET ? "muy corto" : "falta",
  };
  let db: Record<string, unknown>;
  try {
    const [events, staff] = await Promise.all([prisma.event.count(), prisma.staffUser.count({ where: { active: true } })]);
    db = { conexion: "ok", eventos: events, usuarios_activos: staff };
  } catch (e) {
    const err = e as { name?: string; code?: string; message?: string };
    db = { conexion: "error", tipo: err.name, codigo: err.code, detalle: err.message?.split("\n").slice(-1)[0]?.slice(0, 200) };
  }
  return NextResponse.json({ env, db }, { headers: { "cache-control": "no-store" } });
}
