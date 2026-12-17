// Pruebas de integridad de folios contra una base de datos de PRUEBA (borra todo).
// Uso: npm run test:db   (usa TEST_DATABASE_URL)
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { prisma } from "../src/lib/db";
import { DomainError } from "../src/lib/errors";
import { createFreeLetter, createPersonalizedDraft, createPersonalizedLetter, deliverLetter, reprintLetter, saveCustomization, voidLetter } from "../src/lib/letters";

let staffId = "";

before(async () => {
  if (!process.env.DATABASE_URL?.includes("_test")) throw new Error("Usa una base de datos *_test");
  await prisma.$transaction([
    prisma.auditLog.deleteMany(), prisma.raffleDraw.deleteMany(), prisma.letterEntry.deleteMany(),
    prisma.participant.deleteMany(), prisma.folioCounter.deleteMany(), prisma.staffUser.deleteMany(), prisma.event.deleteMany(),
  ]);
  await prisma.event.create({
    data: { name: "Test", prizeName: "Consola", raffleRules: "-", status: "ACTIVE_EVENT", maxFreePerPhone: 1, eventDate: new Date("2027-01-06T18:00:00Z") },
  });
  staffId = (await prisma.staffUser.create({ data: { name: "T", username: "t", pinHash: "x", role: "ADMIN" } })).id;
});
after(() => prisma.$disconnect());

test("30 entregas simultáneas dan folios únicos y consecutivos RM-2027", async () => {
  const letters = await Promise.all(
    Array.from({ length: 30 }, (_, i) => createFreeLetter({ fullName: `Tutor ${i}`, phone: `55000000${String(i).padStart(2, "0")}` })),
  );
  const delivered = await Promise.all(letters.map((l) => deliverLetter(l.id, staffId)));
  const folios = delivered.map((d) => d.folioCode!).sort();
  assert.equal(new Set(folios).size, 30);
  assert.deepEqual(folios, Array.from({ length: 30 }, (_, i) => `RM-2027-${String(i + 1).padStart(4, "0")}`));
});

test("entregar dos veces la misma cartita en paralelo: solo una gana", async () => {
  const l = await createFreeLetter({ fullName: "Doble", phone: "5511111111" });
  const results = await Promise.allSettled([deliverLetter(l.id, staffId), deliverLetter(l.id, staffId)]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(await prisma.letterEntry.count({ where: { id: l.id, folioCode: { not: null } } }), 1);
});

test("límite de gratuitas por teléfono, también con registros simultáneos", async () => {
  const phone = "5522222222";
  const results = await Promise.allSettled(Array.from({ length: 6 }, () => createFreeLetter({ fullName: "Mamá", phone })));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const rejected = results.find((r) => r.status === "rejected") as PromiseRejectedResult;
  assert.ok(rejected.reason instanceof DomainError && rejected.reason.code === "FREE_LIMIT_REACHED");
});

test("anular libera cupo pero nunca reutiliza el folio", async () => {
  const phone = "5533333333";
  const l = await createFreeLetter({ fullName: "Papá", phone });
  const d = await deliverLetter(l.id, staffId);
  await assert.rejects(createFreeLetter({ fullName: "Papá", phone }), (e) => e instanceof DomainError && e.code === "FREE_LIMIT_REACHED");
  await assert.rejects(voidLetter(l.id, staffId, ""), /motivo/);
  await voidLetter(l.id, staffId, "Error de captura");
  const nueva = await createFreeLetter({ fullName: "Papá", phone });
  const d2 = await deliverLetter(nueva.id, staffId);
  assert.notEqual(d.folioCode, d2.folioCode);
});

test("reimprimir no crea folio y queda en auditoría", async () => {
  const l = await createFreeLetter({ fullName: "Re", phone: "5544444444" });
  const d = await deliverLetter(l.id, staffId);
  const before = await prisma.folioCounter.findMany();
  const r = await reprintLetter(l.id, staffId, "Se manchó");
  assert.equal(r.folioCode, d.folioCode);
  assert.equal(r.reprintCount, 1);
  assert.deepEqual(await prisma.folioCounter.findMany(), before);
  assert.equal(await prisma.auditLog.count({ where: { letterId: l.id, action: "REPRINT" } }), 1);
});

test("personalizada: no se cobra sin wizard completo; luego recibe PZ y cobra", async () => {
  const p = await createPersonalizedDraft({});
  await assert.rejects(deliverLetter(p.id, staffId), (e) => e instanceof DomainError && e.code === "CUSTOMIZATION_INCOMPLETE");
  await saveCustomization(p.id, staffId, {
    childName: "Sofía", gender: "nina", baseMessageId: "regalos", message: "Querida Sofía, ¡feliz Día de Reyes!",
  });
  const d = await deliverLetter(p.id, staffId);
  assert.equal(d.orderNumber, "PZ-2027-0001");
  assert.match(d.folioCode!, /^RM-2027-\d{4}$/); // el set también participa en la rifa
  assert.equal(d.paidAmount, 16);
  assert.equal(d.feePaid, true);
});

test("wizard de papás: personalizada completa queda pendiente y se cobra en caja", async () => {
  const l = await createPersonalizedLetter(
    { childName: "Leo", gender: "nino", baseMessageId: "camino", message: "Querido Leo, te queremos mucho." },
    { fullName: "Rosa Cruz", phone: "5566666666" },
  );
  assert.equal(l.status, "PENDING_PICKUP");
  await assert.rejects(
    createPersonalizedLetter({ childName: "", gender: "nino", baseMessageId: "camino", message: "corto" }),
  );
  const d = await deliverLetter(l.id, staffId);
  assert.match(d.orderNumber!, /^PZ-2027-\d{4}$/);
  assert.equal(d.paidAmount, 16);
});
