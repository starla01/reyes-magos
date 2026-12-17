import { randomInt } from "node:crypto";

// Sin caracteres ambiguos: 0/O, 1/I/L.
export const PICKUP_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const PICKUP_LENGTH = 6;

export function generatePickupCode(length = PICKUP_LENGTH): string {
  let code = "";
  for (let i = 0; i < length; i++) code += PICKUP_ALPHABET[randomInt(PICKUP_ALPHABET.length)];
  return code;
}

export const SERIES_PREFIX = { FOLIO: "RM", ORDER: "PZ" } as const;
export type Series = keyof typeof SERIES_PREFIX;

/** RM-2027-0001. El año sale de la fecha del evento; el padding crece solo si pasa de 9999. */
export function formatSerial(series: Series, eventDate: Date, value: number): string {
  if (!Number.isInteger(value) || value < 1) throw new Error(`Secuencia inválida: ${value}`);
  const year = eventDate.getUTCFullYear();
  return `${SERIES_PREFIX[series]}-${year}-${String(value).padStart(4, "0")}`;
}

/** Normaliza un teléfono mexicano a 10 dígitos. Devuelve null si no es válido. */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 13 && digits.startsWith("521")) digits = digits.slice(3);
  else if (digits.length === 12 && digits.startsWith("52")) digits = digits.slice(2);
  return digits.length === 10 ? digits : null;
}

/** Normaliza un código tecleado o escaneado (minúsculas, espacios, O→0 no aplica a folios). */
export function normalizeCode(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, "");
}

/** "Juan Pérez López" → "Juan P." para pantallas públicas. */
export function partialName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return parts[0] ?? "";
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}
