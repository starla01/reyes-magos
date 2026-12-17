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
 * Opciones del wizard de la personalizada (SPECS 3.11). Primera versión:
 * los diseños y mensajes base son suposiciones hasta que Fernando los defina.
 */
export const DESIGNS = ["noche-estrellada", "camellos", "pergamino-real", "infantil-color"] as const;
export const SIGNERS = ["melchor", "gaspar", "baltasar", "los-tres"] as const;

export const customizationSchema = z.object({
  childName: z.string().trim().min(1).max(40),
  childAge: z.number().int().min(0).max(17).optional(),
  nickname: z.string().trim().max(40).optional(),
  design: z.enum(DESIGNS),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  baseMessageId: z.string().min(1),
  message: z.string().trim().min(10).max(1200),
  achievement: z.string().trim().max(200).optional(),
  toImprove: z.string().trim().max(200).optional(),
  specialDetail: z.string().trim().max(200).optional(),
  signedBy: z.enum(SIGNERS).default("los-tres"),
  nameFont: z.string().max(40).optional(),
});
export type Customization = z.infer<typeof customizationSchema>;
