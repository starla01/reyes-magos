// Arranque de producción (Vercel). Se corre en cada build y es idempotente:
//  - si no hay evento, crea el evento 2027 con las bases de la rifa;
//  - si no hay usuarios de caja, crea "admin" y "caja1" con los PIN de ADMIN_PIN y CAJA_PIN.
// Nunca borra datos. Los PIN de prueba del seed de desarrollo NO se usan aquí.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { RULES } from "../prisma/rules";

async function main() {
  const secret = process.env.SESSION_SECRET ?? "";
  if (secret.length < 32) throw new Error("setup: falta SESSION_SECRET en Vercel o tiene menos de 32 caracteres (usa: openssl rand -base64 48)");

  const events = await prisma.event.count();
  if (events === 0) {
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
    console.log("setup: evento creado");
  }

  const staff = await prisma.staffUser.count();
  if (staff === 0) {
    const adminPin = process.env.ADMIN_PIN ?? "";
    const cajaPin = process.env.CAJA_PIN ?? "";
    const weak = ["2027", "0601", "1234", "0000", "1111"];
    for (const [name, pin] of [["ADMIN_PIN", adminPin], ["CAJA_PIN", cajaPin]] as const) {
      if (!pin) throw new Error(`setup: falta la variable ${name} en Vercel (Settings → Environment Variables, entorno Production)`);
      if (!/^\d{6,8}$/.test(pin)) throw new Error(`setup: ${name} debe tener de 6 a 8 dígitos, solo números (tiene ${pin.length} caracteres)`);
      if (weak.includes(pin)) throw new Error(`setup: ${name} es un PIN de prueba; usa otro`);
    }
    await prisma.staffUser.createMany({
      data: [
        { name: "Administrador", username: "admin", role: "ADMIN", pinHash: await bcrypt.hash(adminPin, 10) },
        { name: "Caja 1", username: "caja1", role: "STAFF", pinHash: await bcrypt.hash(cajaPin, 10) },
      ],
    });
    console.log("setup: usuarios admin y caja1 creados");
  }
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
