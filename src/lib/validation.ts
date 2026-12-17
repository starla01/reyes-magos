import { z } from "zod";
import { normalizePhone } from "./codes";

export const phoneSchema = z
  .string()
  .transform((v, ctx) => {
    const p = normalizePhone(v);
    if (!p) {
      ctx.addIssue({ code: "custom", message: "Teléfono a 10 dígitos" });
      return z.NEVER;
    }
    return p;
  });

/** Preregistro público: solo cartita gratuita, solo datos del tutor (SPECS 5). */
export const preregisterSchema = z.object({
  fullName: z.string().trim().min(3, "Escribe tu nombre completo").max(120),
  phone: phoneSchema,
  email: z.string().trim().email().max(160).optional().or(z.literal("").transform(() => undefined)),
});
export type PreregisterInput = z.infer<typeof preregisterSchema>;

/**
 * Opciones del wizard de la personalizada (SPECS 3.11 y 7.5c).
 * `message` es el texto final de la carta; si el papá no lo edita se genera con el mensaje base.
 */
export const GENDERS = ["nina", "nino"] as const;
export const MESSAGE_IDS = ["estrella", "camino", "regalos"] as const;

export const customizationSchema = z.object({
  childName: z.string().trim().min(1).max(30),
  childFullName: z.string().trim().max(60).optional(), // para el sobre; si falta se usa childName
  gender: z.enum(GENDERS),
  childAge: z.number().int().min(1).max(14).optional(),
  city: z.string().trim().max(40).optional(),
  mention: z.string().trim().max(30).optional(), // hermano, amigo o mascota a mencionar
  baseMessageId: z.enum(MESSAGE_IDS),
  message: z.string().trim().min(20).max(1400),
  includeReplySheet: z.boolean().default(true),
});
export type Customization = z.infer<typeof customizationSchema>;
