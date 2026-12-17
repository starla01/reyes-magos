// Datos de prueba (SPECS 8, Fase 1). Credenciales SOLO de desarrollo:
//   admin / PIN 2027   ·   caja1 / PIN 0601
// Cámbialas antes del evento.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { buildMessage } from "../src/lib/reyes-messages";
import { createFreeLetter, createPersonalizedDraft, deliverLetter, saveCustomization } from "../src/lib/letters";

const RULES = `BASES DE LA RIFA GRATUITA (borrador, revisar antes de publicar)

1. Premio: una consola de videojuegos.
2. Participación gratuita: no es necesario comprar nada. Cada cartita gratuita entregada en el local de ventas tiene un folio único (RM-2027-NNNN) que participa.
3. Límite: una cartita gratuita por teléfono de papá, mamá o tutor.
4. La cartita personalizada también incluye un folio. Su costo es solo por la impresión del set (carta, certificado y sobre); para participar no hace falta comprar nada.
5. Fecha y lugar del sorteo: [por definir].
6. Método: el folio ganador se elige al azar en el servidor (crypto.randomInt) entre los folios entregados. Se sortean además dos suplentes.
7. El ganador debe presentar su folio impreso y una identificación del tutor dentro de [N] días; si no, gana el suplente.
8. Aviso de privacidad: los datos del tutor se usan solo para este evento y para contactar al ganador.`;

async function main() {
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.raffleDraw.deleteMany(),
    prisma.letterEntry.deleteMany(),
    prisma.participant.deleteMany(),
    prisma.folioCounter.deleteMany(),
    prisma.staffUser.deleteMany(),
    prisma.event.deleteMany(),
  ]);

  await prisma.event.create({
    data: {
      name: "Bazar de Juguetes Reyes Magos 2027",
      prizeName: "Consola de Videojuegos",
      personalizedPrice: 16,
      maxFreePerPhone: 1,
      raffleRules: RULES,
      status: "ACTIVE_EVENT",
      eventDate: new Date("2027-01-06T12:00:00-06:00"),
    },
  });

  const [admin, caja] = await Promise.all([
    prisma.staffUser.create({ data: { name: "Administrador", username: "admin", role: "ADMIN", pinHash: await bcrypt.hash("2027", 10) } }),
    prisma.staffUser.create({ data: { name: "Caja 1", username: "caja1", role: "STAFF", pinHash: await bcrypt.hash("0601", 10) } }),
  ]);

  const tutors = [
    { fullName: "Juan Pérez Gómez", phone: "7711000001" },
    { fullName: "Ana López Ruiz", phone: "7711000002" },
    { fullName: "Carlos Hernández", phone: "7711000003" },
    { fullName: "María Sánchez Díaz", phone: "7711000004" },
    { fullName: "Lucía Torres", phone: "7711000005" },
  ];
  const free = [];
  for (const t of tutors) free.push(await createFreeLetter(t));

  // Dos gratuitas ya entregadas (folio activo)
  await deliverLetter(free[0].id, caja.id);
  await deliverLetter(free[1].id, caja.id);

  // Una personalizada completa y entregada, otra a medio wizard
  const p1 = await createPersonalizedDraft({});
  await saveCustomization(p1.id, caja.id, {
    childName: "Mateo",
    childFullName: "Mateo Pérez Gómez",
    gender: "nino",
    childAge: 7,
    city: "Pachuca",
    baseMessageId: "camino",
    message: buildMessage({ childName: "Mateo", gender: "nino", childAge: 7, city: "Pachuca", baseMessageId: "camino" }, new Date("2027-01-06T18:00:00Z")),
  });
  await deliverLetter(p1.id, caja.id);
  const p2 = await createPersonalizedDraft({});
  await saveCustomization(p2.id, caja.id, { childName: "Sofía", gender: "nina" });

  const counts = await prisma.letterEntry.groupBy({ by: ["type", "status"], _count: true });
  console.log("Seed listo. Admin:", admin.username, "Staff:", caja.username);
  console.table(counts.map((c) => ({ type: c.type, status: c.status, n: c._count })));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
