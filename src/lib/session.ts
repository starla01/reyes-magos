import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./db";
import { DomainError } from "./errors";

// Sesión de staff en cookie HTTP-only firmada con HMAC (SPECS 1). Sin estado en servidor.
const COOKIE = "rm_staff";
const MAX_AGE_S = 60 * 60 * 14; // un turno largo

type Payload = { sid: string; role: "STAFF" | "ADMIN"; exp: number };

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET debe tener al menos 32 caracteres");
  return s;
}

function sign(data: string) {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}

export function encodeSession(p: Payload) {
  const data = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${data}.${sign(data)}`;
}

export function decodeSession(token: string | undefined): Payload | null {
  if (!token) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expected = Buffer.from(sign(data));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const p = JSON.parse(Buffer.from(data, "base64url").toString()) as Payload;
  return p.exp > Date.now() ? p : null;
}

export async function setSession(staff: { id: string; role: "STAFF" | "ADMIN" }) {
  (await cookies()).set(COOKIE, encodeSession({ sid: staff.id, role: staff.role, exp: Date.now() + MAX_AGE_S * 1000 }), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

/** Staff con sesión válida y aún activo en la base de datos, o null. */
export async function getStaff() {
  const p = decodeSession((await cookies()).get(COOKIE)?.value);
  if (!p) return null;
  const staff = await prisma.staffUser.findUnique({ where: { id: p.sid }, select: { id: true, name: true, username: true, role: true, active: true } });
  return staff?.active ? staff : null;
}

export class UnauthorizedError extends Error {}

export async function requireStaff(role?: "ADMIN") {
  const staff = await getStaff();
  if (!staff) throw new UnauthorizedError("Inicia sesión");
  if (role === "ADMIN" && staff.role !== "ADMIN") throw new DomainError("INVALID_STATE", "Solo administradores");
  return staff;
}

// Freno simple a fuerza bruta del PIN: 5 intentos fallidos bloquean al usuario 5 minutos (por proceso).
const failures = new Map<string, { n: number; until: number }>();
export function loginBlocked(username: string) {
  const f = failures.get(username);
  return !!f && f.until > Date.now();
}
export function registerLoginFailure(username: string) {
  const f = failures.get(username) ?? { n: 0, until: 0 };
  f.n += 1;
  if (f.n >= 5) {
    f.until = Date.now() + 5 * 60 * 1000;
    f.n = 0;
  }
  failures.set(username, f);
}
export function clearLoginFailures(username: string) {
  failures.delete(username);
}
