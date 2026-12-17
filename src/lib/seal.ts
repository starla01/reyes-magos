import { createHmac } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I para leerlo fácil

/**
 * Código del sello de certificación. Solo el servidor lo puede calcular (HMAC con SESSION_SECRET),
 * y solo se imprime desde caja. Sirve para comprobar que una carta impresa salió del sistema,
 * por ejemplo cuando alguien reclama el premio de la rifa.
 */
export function sealCode(letter: { id: string; folioCode: string | null; orderNumber: string | null }): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET debe tener al menos 32 caracteres");
  const mac = createHmac("sha256", secret).update(`sello:${letter.id}:${letter.folioCode ?? ""}:${letter.orderNumber ?? ""}`).digest();
  let out = "";
  for (let i = 0; i < 6; i++) out += ALPHABET[mac[i] % ALPHABET.length];
  return `${out.slice(0, 3)}-${out.slice(3)}`;
}

export type SealInfo = { code: string; year: number };
