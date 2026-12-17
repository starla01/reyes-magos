import type { Prisma } from "@/generated/prisma/client";
import { formatSerial, type Series } from "./codes";

type Tx = Prisma.TransactionClient;

/**
 * Toma el siguiente número de la serie dentro de la transacción actual (SPECS 3.3).
 * El UPSERT bloquea la fila del contador hasta el COMMIT, así que dos cajas
 * concurrentes se forman en fila y nunca obtienen el mismo número. Si la
 * transacción falla, el incremento se revierte y el número no se pierde.
 */
export async function nextSerial(tx: Tx, eventId: string, eventDate: Date, series: Series) {
  const rows = await tx.$queryRaw<{ lastValue: number }[]>`
    INSERT INTO "FolioCounter" ("eventId", "series", "lastValue")
    VALUES (${eventId}, ${series}::"CounterSeries", 1)
    ON CONFLICT ("eventId", "series")
    DO UPDATE SET "lastValue" = "FolioCounter"."lastValue" + 1
    RETURNING "lastValue"`;
  const value = Number(rows[0].lastValue);
  return { value, code: formatSerial(series, eventDate, value) };
}
