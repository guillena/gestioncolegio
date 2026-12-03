# Design

## Context

Actualmente la aplicación (`Next.js 15.5` App Router + `Prisma 6` + `PostgreSQL 16`) utiliza un único usuario `admin` definido en variables de entorno (`ADMIN_USERNAME`, `ADMIN_PASSWORD`) y un token HMAC-SHA256 con payload `{ sub, exp }` verificado en `src/middleware.ts` y `src/lib/auth-server.ts`. Todas las tablas raíz (`Institucion`, `CicloLectivo`, `Docente`, `TipoActividad`) carecen de propietario y tienen restricciones `@unique` globales. Ver [proposal.md](./proposal.md) para la motivación y el alcance.

## Goals / Non-Goals

**Goals:**
- Introducir aislamiento multi-tenant por `Usuario` con impacto mínimo y predecible en el esquema relacional.
- Mantener el middleware 100% compatible con Edge Runtime (Web Crypto HMAC-SHA256), sin consultar PostgreSQL desde `src/middleware.ts`.
- Garantizar migración segura de datos existentes hacia el usuario `admin` y compatibilidad de `prisma/seed.ts`.
- Asegurar validación de propiedad (`usuarioId`) en cada servicio, página, Server Action y descarga de PDF.

**Non-Goals:**
- Row-Level Security (RLS) a nivel PostgreSQL (el aislamiento se aplica explícitamente en la capa de servicios Prisma y en `requireSession()`).
- Roles/permisos multiusuario dentro de un mismo colegio o flujos de email/recuperación.

## Decisions

### 1. Modelo de datos y aislamiento multi-tenant (`prisma/schema.prisma`)
Se agrega el modelo `Usuario` y se vincula como propietario directo de las 3 entidades raíz por cuenta:
- `Usuario`:
  - `id String @id @default(cuid())`
  - `nombre String`
  - `login String @unique` (normalizado en minúsculas y sin espacios extremos en la capa de servicio/auth)
  - `passwordHash String` (formato `scrypt$<saltHex>$<hashHex>`)
  - `createdAt`, `updatedAt`
- `Institucion`: agrega `usuarioId String` (`onDelete: Cascade`) y reemplaza `@unique` global de `nombre` por `@@unique([usuarioId, nombre])` + `@@index([usuarioId])`.
- `CicloLectivo`: agrega `usuarioId String` (`onDelete: Cascade`) y reemplaza `@unique` global de `anio` por `@@unique([usuarioId, anio])` + `@@index([usuarioId])`.
- `Docente`: agrega `usuarioId String` (`onDelete: Cascade`) y reemplaza `@unique` global de `email` por `@@unique([usuarioId, email])` + `@@index([usuarioId])`.
- `TipoActividad`: permanece como catálogo compartido global (ej. `TP`, `Evaluación`, `Oral`), evitando duplicar tipos estándar innecesariamente entre cuentas.
- `Curso` y todas sus entidades hijas (`HorarioCursada`, `Alumno`, `Ausencia`, `Unidad`, `Nap`, `Contenido`, `Calificacion`, `InformeFinalAlumno`): heredan aislamiento transitivo a través de `Curso.institucion.usuarioId` (y al crear un `Curso` se valida que tanto `institucionId`, `cicloLectivoId` como `docenteId` pertenezcan al mismo `usuarioId`).

**Alternativa considerada**: Agregar `usuarioId` redundante en las 12 tablas. Se descartó porque duplica llaves y riesgo de inconsistencias cuando toda la jerarquía ya cuelga estrictamente de `Curso` → `Institucion` / `CicloLectivo`.

### 2. Hashing de contraseñas con `crypto.scrypt` nativo (Node.js)
Se crea un módulo exclusivo de servidor (`src/lib/password.ts`) usando `node:crypto` (`scrypt` + `randomBytes(16)` + `timingSafeEqual`), evitando dependencias nativas externas (`bcrypt`) que complican builds en Docker/Railway. `src/lib/auth.ts` permanece libre de imports de Node para seguir corriendo en Edge Middleware.

### 3. Payload de sesión extendido (`uid` + `sub`)
Se extiende `SessionPayload` en `src/lib/auth.ts` a `{ uid: string; sub: string; exp: number }`:
- `uid` almacena `Usuario.id` (estable incluso si el usuario cambia su `login`).
- `sub` almacena `Usuario.login` para referencia rápida.
- Si una cookie previa al cambio no trae `uid`, `verifySessionToken` la considera inválida y fuerza nuevo login limpio.
- Al cambiar el `login` en `/cuenta`, se re-emite la cookie de sesión actualizada.
- `src/middleware.ts` agrega `/registro` y `/api/auth/register` a `PUBLIC_PATHS` (redirigiendo a `/` si ya existe sesión válida en `/login` o `/registro`).

### 4. Registro y aprovisionamiento atómico (`POST /api/auth/register`)
Dentro de una transacción Prisma (`prisma.$transaction`):
1. Valida `nombre`, `login` (normalizado en minúsculas, mínimo 3 caracteres, sin espacios), `password` (mínimo 6 caracteres) y `nombreColegio`.
2. Crea `Usuario` con `passwordHash`.
3. Crea `Institucion` con `{ usuarioId, nombre: nombreColegio }`.
4. Crea `CicloLectivo` del año calendario actual (`new Date().getFullYear()`) con fechas estándar editables: C1 del `01/03` al `15/07` y C2 del `01/08` al `15/12`.
5. Emite cookie de sesión `HttpOnly` (`SameSite=Lax`, `Secure` en producción) y responde `201`.

### 5. Gestión de cuenta (`/cuenta` y Server Actions)
Se incorpora la ruta `/cuenta` y un acceso directo **Mi cuenta** en el pie del menú lateral de `AppShell.tsx` (junto a **Cerrar sesión**, visible en desktop expandido, colapsado y drawer mobile).
- Formulario 1: actualizar `nombre` y `login` (valida unicidad en minúsculas y renueva cookie de sesión).
- Formulario 2: cambiar contraseña solicitando `passwordActual`, `passwordNueva` (mín. 6 caracteres) y `confirmacion`.

### 6. Estrategia de migración y `prisma/seed.ts`
- **Migración SQL** (`prisma/migrations/<timestamp>_multicolegio_usuarios/migration.sql`):
  1. Crea tabla `Usuario` con índice único en `login`.
  2. Agrega columnas `usuarioId` nullable temporalmente en `Institucion`, `CicloLectivo` y `Docente`.
  3. Inserta un usuario semilla `admin` por defecto si existen filas previas sin propietario (con hash válido o marcador actualizado en bootstrap/seed) y realiza `UPDATE ... SET "usuarioId" = ... WHERE "usuarioId" IS NULL`.
  4. Convierte `usuarioId` a `NOT NULL`, agrega las foreign keys con `ON DELETE CASCADE` y reemplaza los índices únicos globales por compuestos `(usuarioId, ...)`.
- **Bootstrap de `admin` en login / seed**:
  - `prisma/seed.ts` hace `upsert` de `Usuario` (`login: process.env.ADMIN_USERNAME || "admin"`, contraseña hasheada desde `process.env.ADMIN_PASSWORD || "AlegriA687"`) y crea los datos de ejemplo bajo ese `usuarioId`.
  - Además, en `POST /api/auth/login`, si el usuario `admin` en BD todavía tiene el marcador de migración inicial (caso despliegue en Railway donde se corre `prisma migrate deploy` sin seed), al validar contra `ADMIN_PASSWORD` de entorno actualiza automáticamente su `passwordHash` con `scrypt` en la BD. Así ningún entorno productivo queda bloqueado tras migrar.

### 7. Estrategia de pruebas (Vitest y Playwright)
- **Vitest**:
  - Pruebas unitarias en `src/lib/__tests__/auth.test.ts` (token con `uid` + `sub`, rechazo de tokens sin `uid`) y `src/lib/__tests__/password.test.ts` (hash/verify `scrypt`).
  - Pruebas de integración en `src/lib/services/__tests__/accounts-and-isolation.test.ts` verificando registro atómico (crea usuario + colegio + ciclo), unicidad independiente entre cuentas, aislamiento total de consultas/mutaciones y actualización de perfil/clave.
  - Actualizar los tests de servicios existentes para pasar `usuarioId`.
- **Playwright E2E** (desktop `1440×900` y mobile `390×844`):
  - Nueva suite `e2e/multi-tenant.spec.ts` verificando: registro desde `/login` → `/registro`, presencia automática del colegio y ciclo inicial, aislamiento frente a `admin` (ni listados ni URL/PDF de curso ajeno son accesibles), y edición de nombre, login y contraseña desde `/cuenta` con re-login exitoso.
  - Actualizar `e2e/auth.spec.ts` y `e2e/helpers/auth.ts` para el flujo basado en base de datos.

## Risks / Trade-offs

- **Riesgo**: Olvidar filtrar `usuarioId` en alguna Server Action o consulta de curso/alumno/contenido → **Mitigación**: Centralizar un helper `assertCursoOwnership(cursoId, usuarioId)` y `assertAlumnoOwnership(alumnoId, usuarioId)` en la capa de servicios y exigir `usuarioId` obligatorio en todas las firmas de servicio, cubierto por pruebas de aislamiento cruzado en Vitest y Playwright.
- **Riesgo**: Despliegue en Railway con datos previos sin correr `seed` → **Mitigación**: La migración SQL crea el registro `admin` y asigna todos los datos existentes; en el primer login de `admin`, si aún tiene marcador de migración, valida con `ADMIN_PASSWORD` y persiste el hash `scrypt` definitivo.
- **Riesgo**: Cookies viejas sin `uid` en navegadores abiertos → **Mitigación**: `verifySessionToken` exige `uid` string no vacío; las cookies anteriores expiran automáticamente y redirigen a `/login` sin errores 500.
