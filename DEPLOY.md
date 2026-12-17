# Publicar en Vercel (plan gratuito)

Todo corre en el plan **Hobby** de Vercel más una base **Neon Postgres** gratuita del Marketplace de Vercel.

## 1. Crear el proyecto
1. Entra a <https://vercel.com/new> con tu cuenta de GitHub.
2. Importa el repo `starla01/reyes-magos`. Vercel detecta Next.js solo; no cambies nada del build.

## 2. Base de datos
1. En el proyecto: **Storage → Create Database → Neon (Postgres)**, plan **Free**, región cercana (por ejemplo `us-east-1` o `us-west-2`).
2. Conéctala al proyecto para *Production* y *Preview*. Vercel agrega solo `DATABASE_URL` y `DATABASE_URL_UNPOOLED`.

## 3. Variables de entorno
En **Settings → Environment Variables** (Production):

| Variable | Valor |
|---|---|
| `SESSION_SECRET` | 48+ caracteres al azar. En la Terminal: `openssl rand -base64 48` |
| `ADMIN_PIN` | PIN del administrador, 6 a 8 dígitos |
| `CAJA_PIN` | PIN de la caja, 6 a 8 dígitos |

No uses los PIN de prueba (2027, 0601).

## 4. Deploy
**Deployments → Redeploy** (o haz push a `main`). El build (`npm run vercel-build`) hace:
1. `prisma migrate deploy`: crea o actualiza las tablas.
2. `scripts/setup-prod.ts`: si la base está vacía crea el evento 2027 y los usuarios `admin` y `caja1` con tus PIN. Nunca borra datos.
3. `next build`.

Cada push a `main` vuelve a publicar. Los PR y otras ramas generan una vista previa.

## Notas
- El seed de desarrollo (`npm run db:seed`) borra todo y se niega a correr en Vercel.
- Cambiar los PIN después del primer deploy: hoy se hace en la base (Fase 4 traerá la pantalla de admin).
- Dominio propio: **Settings → Domains**.
