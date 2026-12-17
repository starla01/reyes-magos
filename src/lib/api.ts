import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DomainError, HTTP_STATUS } from "./errors";
import { UnauthorizedError } from "./session";

/** Convierte errores de negocio y de validación en respuestas JSON consistentes. */
export function errorResponse(e: unknown) {
  if (e instanceof UnauthorizedError) {
    return NextResponse.json({ error: "UNAUTHORIZED", message: e.message }, { status: 401 });
  }
  if (e instanceof DomainError) {
    return NextResponse.json({ error: e.code, message: e.message, details: e.details }, { status: HTTP_STATUS[e.code] });
  }
  if (e instanceof ZodError) {
    return NextResponse.json({ error: "INVALID_INPUT", message: "Datos inválidos", details: e.issues }, { status: 400 });
  }
  console.error(e);
  // Pista sin datos sensibles: tipo y código del error (p. ej. PrismaClientKnownRequestError P1001).
  const err = e as { name?: string; code?: string };
  const hint = [err.name, err.code].filter(Boolean).join(" ");
  return NextResponse.json({ error: "INTERNAL", message: hint ? `Error interno (${hint})` : "Error interno" }, { status: 500 });
}
