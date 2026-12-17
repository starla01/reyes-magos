// Arranque local en un solo comando: `npm run local`
// 1) crea .env si no existe, 2) levanta una base Postgres local con `prisma dev` (sin Docker),
// 3) aplica migraciones, 4) carga datos de prueba la primera vez, 5) abre `next dev`.
import { execSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const DB_PORT = 51214;
const LOCAL_URL = `postgres://postgres:postgres@localhost:${DB_PORT}/template1?sslmode=disable`;
const run = (cmd) => execSync(cmd, { stdio: "inherit", env: { ...process.env, ...readEnv() } });

function readEnv() {
  if (!existsSync(".env")) return {};
  return Object.fromEntries(
    readFileSync(".env", "utf8")
      .split("\n")
      .map((l) => l.match(/^([A-Z_]+)="?(.*?)"?$/))
      .filter(Boolean)
      .map((m) => [m[1], m[2]]),
  );
}

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 20 || (major === 20 && minor < 19)) {
  console.error(`Necesitas Node 20.19 o más nuevo (tienes ${process.versions.node}). Descárgalo en https://nodejs.org`);
  process.exit(1);
}

let firstTime = false;
if (!existsSync(".env")) {
  writeFileSync(".env", `DATABASE_URL="${LOCAL_URL}"\nSESSION_SECRET="${randomBytes(32).toString("hex")}"\n`);
  console.log("✓ Creé .env con una base de datos local");
  firstTime = true;
}

if (readEnv().DATABASE_URL === LOCAL_URL) {
  console.log("… Levantando la base de datos local (prisma dev)");
  run(`npx prisma dev --name cartitas --db-port ${DB_PORT} --detach`);
}

console.log("… Aplicando migraciones");
run("npx prisma migrate deploy");
run("npx prisma generate");

if (firstTime || process.argv.includes("--seed")) {
  console.log("… Cargando datos de prueba");
  run("npx prisma db seed");
}

console.log("\n✓ Listo. Abre http://localhost:3000  ·  caja: http://localhost:3000/staff (caja1 / 0601)\n");
spawn("npx", ["next", "dev"], { stdio: "inherit", env: { ...process.env, ...readEnv() } });
