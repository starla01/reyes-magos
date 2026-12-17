# Cartita a los Reyes Magos

App web del bazar de Reyes Magos (06/01/2027). Un solo proyecto **Next.js 16 (App Router)** con el backend en Route Handlers (`src/app/api`), **TypeScript**, **Tailwind 4**, **Prisma 7 + PostgreSQL** y **zod**. La especificación está en `../SPECS.md` (v2.1).

## Estado: Fases 1, 2 y 3 listas

Fase 3 (wizard y caja):
- `/armar`: wizard para los papás en el local (pensado para teléfono). Eligen **gratuita** (carta general + folio) o **personalizada** (carta con nombre, certificado y sobre) y ven la vista previa en vivo. Al final reciben un código para pasar a caja.
- `/staff`: caja con login (usuario + PIN). Busca o escanea el código, entrega la gratuita (asigna folio) o cobra la personalizada, y abre la impresión. Reimprimir queda en auditoría.
- `/imprimir/[id]`: impresión real (solo staff), abre el diálogo de imprimir automáticamente.
- `/muestra`: set de impresión con datos de ejemplo.

Fase 2: landing con cielo parallax (`src/components/Sky.tsx`), formulario de la gratuita, confirmación con QR en `/cartita/[code]` y bases en `/bases`. Línea visual en SPECS 7.1.

### Fase 1

- Esquema Prisma v2.1 (`prisma/schema.prisma`) y migración inicial.
- Utilidades en `src/lib`:
  - `codes.ts`: `pickupCode` de 6 caracteres sin ambiguos, formato de folio `RM-2027-0001` / pedido `PZ-2027-0001` con el año del evento, normalización de teléfono mexicano, nombre parcial ("Juan P.").
  - `serial.ts`: `nextSerial`, contador atómico en `FolioCounter` (sin folios duplicados con varias cajas).
  - `letters.ts`: preregistro gratuito con límite por teléfono, borrador y guardado del wizard de la personalizada, entrega transaccional (folio o cobro), reimpresión con auditoría, anulación con motivo.
  - `validation.ts`: esquemas zod (preregistro y opciones del wizard).
- Endpoints públicos: `GET /api/event/active`, `GET /api/event/rules`, `POST /api/preregister`, `GET /api/lookup/[code]`.
- Seed con 1 evento, 2 usuarios de staff, 5 gratuitas (2 entregadas) y 2 personalizadas.
- Pruebas de integridad (`tests/folios.test.ts`): 30 entregas simultáneas, doble clic en entregar, límite por teléfono con registros simultáneos, anulación, reimpresión y personalizada.

## Publicar en internet

Ver [DEPLOY.md](DEPLOY.md) (Vercel gratis + Neon Postgres).

## Correr en local (Mac, Windows o Linux)

Necesitas **Node.js 20.19 o más nuevo** (`node -v`). No hace falta instalar Postgres ni Docker: se usa una base local con `prisma dev`.

```bash
npm install
npm run local          # la primera vez crea .env, la base y datos de prueba; luego abre http://localhost:3000
```

- Público: http://localhost:3000 · Wizard en el local: http://localhost:3000/armar
- Caja: http://localhost:3000/staff (usuario `caja1`, PIN `0601`; admin `admin`, PIN `2027`)
- Muestra del set de impresión: http://localhost:3000/muestra
- `npm run local:reset` vuelve a cargar los datos de prueba (borra lo demás).
- `npm run db:stop` apaga la base local.
- Para probar en tu teléfono, conéctalo al mismo Wi-Fi y abre la dirección "Network" que muestra la terminal.

Si prefieres tu propio Postgres, pon tu `DATABASE_URL` en `.env` (ver `.env.example`) y `npm run local` lo usa.

Pruebas (usan una base aparte, se borra en cada corrida):

```bash
# .env.test con DATABASE_URL apuntando a una base que termine en _test
npm run test:db
```

Usuarios del seed (solo desarrollo, cámbialos antes del evento): `admin` PIN `2027` (admin) y `caja1` PIN `0601` (staff). El login llega en la Fase 3.

## Suposiciones de esta primera versión

- Límite de **1 gratuita por teléfono** (`Event.maxFreePerPhone`), decidido por Fernando; configurable.
- Precio del set personalizado: **$16 MXN** (`Event.personalizedPrice`), decidido por Fernando; configurable.
- La personalizada también recibe folio de rifa (RM-2027-NNNN) y número de orden (PZ-…). Los $16 son solo por la impresión del set; la rifa sigue siendo gratuita.
- Solo caja imprime: las cartas impresas desde `/imprimir` llevan un sello con código de verificación (se ve en `/staff` junto al folio). Las vistas previas no se pueden imprimir; salen en blanco con un aviso.
- Diseños del wizard provisionales: `noche-estrellada`, `camellos`, `pergamino-real`, `infantil-color`.
- La entrega (y el folio) se registra al imprimir en mostrador; si se imprimen por adelantado se separará en dos pasos.
- Si el tutor llega al límite, la API no devuelve sus códigos (protege contra que alguien recoja cartitas ajenas sabiendo el teléfono).

## Siguientes fases

3. Login de staff, mostrador `/staff`, wizard `/staff/personalizar` con vista previa en vivo para teléfono y PDFs.
4. Admin, estadísticas, auditoría, CSV y rifa proyectable.
5. Pruebas de campo con la impresora real.
