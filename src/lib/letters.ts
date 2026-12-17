import { Prisma } from "@/generated/prisma/client";
import { prisma } from "./db";
import { generatePickupCode } from "./codes";
import { DomainError } from "./errors";
import { nextSerial } from "./serial";
import { customizationSchema, type Customization, type PreregisterInput } from "./validation";

type Tx = Prisma.TransactionClient;

/** Evento vigente: el más reciente que no esté cerrado; si todos están cerrados, el más reciente. */
export async function getCurrentEvent(db: Tx | typeof prisma = prisma) {
  return (
    (await db.event.findFirst({
      where: { status: { not: "RAFFLE_CLOSED" } },
      orderBy: { eventDate: "desc" },
    })) ?? (await db.event.findFirst({ orderBy: { eventDate: "desc" } }))
  );
}

async function lockParticipant(tx: Tx, participantId: string) {
  await tx.$queryRaw`SELECT id FROM "Participant" WHERE id = ${participantId} FOR UPDATE`;
}

async function lockLetter(tx: Tx, letterId: string) {
  const rows = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM "LetterEntry" WHERE id = ${letterId} FOR UPDATE`;
  if (rows.length === 0) throw new DomainError("NOT_FOUND", "Cartita no encontrada");
}

function isUniqueViolation(e: unknown, field: string) {
  return (
    e instanceof Prisma.PrismaClientKnownRequestError &&
    e.code === "P2002" &&
    JSON.stringify(e.meta ?? {}).includes(field)
  );
}

/** Reintenta si el pickupCode aleatorio choca con uno existente (muy raro: 31^6 ≈ 887 millones). */
async function withUniquePickupCode<T>(fn: (code: string) => Promise<T>, attempts = 5): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn(generatePickupCode());
    } catch (e) {
      if (i < attempts - 1 && isUniqueViolation(e, "pickupCode")) continue;
      throw e;
    }
  }
}

/**
 * Preregistro de cartita gratuita (SPECS 5, POST /api/preregister).
 * Bloquea al tutor para que dos registros simultáneos no rebasen maxFreePerPhone.
 */
export async function createFreeLetter(input: PreregisterInput) {
  return withUniquePickupCode((pickupCode) =>
    prisma.$transaction(async (tx) => {
      const event = await getCurrentEvent(tx);
      if (!event || event.status === "RAFFLE_CLOSED") {
        throw new DomainError("EVENT_NOT_ACTIVE", "El registro está cerrado");
      }
      const participant = await tx.participant.upsert({
        where: { phone: input.phone },
        create: { fullName: input.fullName, phone: input.phone, email: input.email },
        update: { fullName: input.fullName, ...(input.email ? { email: input.email } : {}) },
      });
      await lockParticipant(tx, participant.id);

      const existing = await tx.letterEntry.findMany({
        where: { eventId: event.id, participantId: participant.id, type: "FREE", status: { not: "VOID" } },
        select: { id: true },
      });
      if (existing.length >= event.maxFreePerPhone) {
        throw new DomainError(
          "FREE_LIMIT_REACHED",
          `Este teléfono ya tiene ${existing.length} cartita(s) gratuita(s), el máximo es ${event.maxFreePerPhone}`,
          // No se devuelven los códigos: cualquiera que sepa el teléfono podría recoger cartitas ajenas.
          { count: existing.length, max: event.maxFreePerPhone },
        );
      }
      return tx.letterEntry.create({
        data: { eventId: event.id, participantId: participant.id, type: "FREE", pickupCode },
        select: { id: true, pickupCode: true, status: true, type: true },
      });
    }),
  );
}

/** Borrador de personalizada creado desde el wizard del mostrador (SPECS 3.11). */
export async function createPersonalizedDraft(opts: { participantId?: string; customization?: Partial<Customization> }) {
  const event = await getCurrentEvent();
  if (!event || event.status !== "ACTIVE_EVENT") {
    throw new DomainError("EVENT_NOT_ACTIVE", "El mostrador no está abierto");
  }
  return withUniquePickupCode((pickupCode) =>
    prisma.letterEntry.create({
      data: {
        eventId: event.id,
        participantId: opts.participantId,
        type: "PERSONALIZED",
        pickupCode,
        childName: opts.customization?.childName,
        customization: (opts.customization ?? {}) as Prisma.InputJsonValue,
      },
    }),
  );
}

/** Guarda el avance del wizard. Acepta datos parciales; la validación completa se hace al cobrar. */
export async function saveCustomization(letterId: string, staffId: string, data: Partial<Customization>) {
  return prisma.$transaction(async (tx) => {
    await lockLetter(tx, letterId);
    const letter = await tx.letterEntry.findUniqueOrThrow({ where: { id: letterId } });
    if (letter.type !== "PERSONALIZED") throw new DomainError("INVALID_STATE", "Solo la personalizada se edita");
    if (letter.status !== "PENDING_PICKUP") throw new DomainError("INVALID_STATE", "Ya fue entregada");
    const merged = { ...((letter.customization as object | null) ?? {}), ...data };
    const updated = await tx.letterEntry.update({
      where: { id: letterId },
      data: {
        customization: merged as Prisma.InputJsonValue,
        childName: (merged as Partial<Customization>).childName ?? null,
        reyesMessage: (merged as Partial<Customization>).message ?? null,
      },
    });
    await tx.auditLog.create({ data: { action: "EDIT_CUSTOMIZATION", letterId, staffId } });
    return updated;
  });
}

/**
 * Entrega e impresión (SPECS 3.4): todo en una transacción.
 * FREE → folio RM-AAAA-NNNN sin cobro. PERSONALIZED → folio RM-AAAA-NNNN + pedido PZ-AAAA-NNNN y cobro.
 */
export async function deliverLetter(letterId: string, staffId: string) {
  return prisma.$transaction(async (tx) => {
    await lockLetter(tx, letterId);
    const letter = await tx.letterEntry.findUniqueOrThrow({ where: { id: letterId }, include: { event: true } });
    const { event } = letter;

    if (event.status !== "ACTIVE_EVENT") throw new DomainError("EVENT_NOT_ACTIVE", "El mostrador no está abierto");
    if (letter.status !== "PENDING_PICKUP") {
      throw new DomainError("INVALID_STATE", `La cartita está en estado ${letter.status}; usa reimprimir`);
    }

    const now = new Date();
    let data: Prisma.LetterEntryUpdateInput;

    if (letter.type === "FREE") {
      if (!letter.participantId) throw new DomainError("INVALID_STATE", "La gratuita requiere tutor");
      await lockParticipant(tx, letter.participantId);
      const delivered = await tx.letterEntry.count({
        where: { eventId: event.id, participantId: letter.participantId, type: "FREE", status: "DELIVERED" },
      });
      if (delivered >= event.maxFreePerPhone) {
        throw new DomainError("FREE_LIMIT_REACHED", `Este tutor ya recogió ${delivered} cartita(s) gratuita(s)`);
      }
      const { code } = await nextSerial(tx, event.id, event.eventDate, "FOLIO");
      data = { folioCode: code };
    } else {
      const parsed = customizationSchema.safeParse(letter.customization);
      if (!parsed.success) {
        throw new DomainError("CUSTOMIZATION_INCOMPLETE", "Falta completar el wizard", parsed.error.issues);
      }
      // El set también trae folio de rifa (la rifa sigue gratuita; los $ son por la impresión).
      const folio = await nextSerial(tx, event.id, event.eventDate, "FOLIO");
      const { code } = await nextSerial(tx, event.id, event.eventDate, "ORDER");
      data = {
        folioCode: folio.code,
        orderNumber: code,
        feePaid: true,
        paidAmount: event.personalizedPrice,
        childName: parsed.data.childName,
        reyesMessage: parsed.data.message,
        customization: parsed.data as Prisma.InputJsonValue,
      };
    }

    const updated = await tx.letterEntry.update({
      where: { id: letterId },
      data: {
        ...data,
        status: "DELIVERED",
        printedAt: now,
        deliveredAt: now,
        deliveredBy: { connect: { id: staffId } },
      },
    });
    await tx.auditLog.create({
      data: {
        action: "DELIVER",
        letterId,
        staffId,
        metadata: { folioCode: updated.folioCode, orderNumber: updated.orderNumber, paidAmount: updated.paidAmount },
      },
    });
    return updated;
  });
}

/** Reimpresión (SPECS 3.5): nunca crea folio nuevo. */
export async function reprintLetter(letterId: string, staffId: string, reason?: string) {
  return prisma.$transaction(async (tx) => {
    await lockLetter(tx, letterId);
    const letter = await tx.letterEntry.findUniqueOrThrow({ where: { id: letterId } });
    if (letter.status !== "DELIVERED") throw new DomainError("INVALID_STATE", "Solo se reimprimen cartitas entregadas");
    const updated = await tx.letterEntry.update({
      where: { id: letterId },
      data: { reprintCount: { increment: 1 }, printedAt: new Date() },
    });
    await tx.auditLog.create({
      data: { action: "REPRINT", letterId, staffId, reason, metadata: { reprintCount: updated.reprintCount } },
    });
    return updated;
  });
}

/** Anulación (SPECS 3.6): motivo obligatorio, solo admin (el Route Handler verifica el rol). */
export async function voidLetter(letterId: string, adminId: string, reason: string) {
  if (reason.trim().length < 3) throw new DomainError("INVALID_INPUT", "El motivo es obligatorio");
  return prisma.$transaction(async (tx) => {
    await lockLetter(tx, letterId);
    const letter = await tx.letterEntry.findUniqueOrThrow({ where: { id: letterId } });
    if (letter.status === "VOID") throw new DomainError("INVALID_STATE", "Ya estaba anulada");
    const updated = await tx.letterEntry.update({
      where: { id: letterId },
      data: { status: "VOID", voidReason: reason.trim(), voidedAt: new Date(), voidedBy: { connect: { id: adminId } } },
    });
    await tx.auditLog.create({
      data: { action: "VOID", letterId, staffId: adminId, reason: reason.trim(), metadata: { previousStatus: letter.status } },
    });
    return updated;
  });
}

/**
 * Personalizada creada por los papás desde el wizard (SPECS 3.11): llega completa y queda
 * pendiente de cobro en caja. El tutor es opcional; si da teléfono, la caja lo encuentra por él.
 */
export async function createPersonalizedLetter(customization: Customization, tutor?: { fullName: string; phone: string }) {
  const data = customizationSchema.parse(customization);
  const event = await getCurrentEvent();
  if (!event || event.status !== "ACTIVE_EVENT") {
    throw new DomainError("EVENT_NOT_ACTIVE", "La caja no está abierta todavía");
  }
  const participant = tutor
    ? await prisma.participant.upsert({
        where: { phone: tutor.phone },
        create: { fullName: tutor.fullName, phone: tutor.phone },
        update: {},
      })
    : null;
  return withUniquePickupCode((pickupCode) =>
    prisma.letterEntry.create({
      data: {
        eventId: event.id,
        participantId: participant?.id,
        type: "PERSONALIZED",
        pickupCode,
        childName: data.childName,
        reyesMessage: data.message,
        customization: data as Prisma.InputJsonValue,
      },
      select: { id: true, pickupCode: true, type: true, status: true },
    }),
  );
}
