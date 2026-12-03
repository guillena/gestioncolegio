# Design

## Context

La aplicación está lista para publicarse en Railway y maneja datos sensibles de alumnos (DNIs, ausencias, calificaciones e informes finales en PDF). Se acordó la **Opción B**: cuenta única `admin` validada contra variables de entorno (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `AUTH_SECRET`) sin modificar el esquema de PostgreSQL. Ver `proposal.md` para el alcance.

## Goals / Non-Goals

**Goals:**
- Proteger el 100% de las rutas de página, endpoints `/api/**` (incluida la descarga de PDF) y Server Actions con una sesión stateless en cookie `HttpOnly` firmada con HMAC-SHA256.
- Usar exclusivamente Web Crypto (`crypto.subtle`) en `src/lib/auth.ts` para que el mismo código funcione tanto en **Edge Runtime** (`src/middleware.ts`) como en **Node.js Runtime** (Route Handlers y Server Actions), sin dependencias externas.
- No almacenar nunca la contraseña real en el código fuente ni en git (`.env` local ignorado + variables de entorno en Railway).

**Non-Goals:**
- Base de datos de usuarios, roles, registro público ni recuperación por email.

## Decisions

### 1. Impacto en Base de Datos y Migraciones
- **Sin cambios de esquema ni migraciones**: no se modifica `prisma/schema.prisma` ni `prisma/seed.ts`.

### 2. Formato de Cookie y Verificación (`src/lib/auth.ts`)
- Cookie: `gestion_colegio_session` con flags `HttpOnly`, `SameSite=Lax`, `Path=/`, `Max-Age=604800` (7 días) y `Secure` cuando `NODE_ENV === "production"`.
- Payload firmado: `base64url(JSON.stringify({ sub: username, exp })) + "." + base64url(HMAC-SHA256(payload, AUTH_SECRET))`.
- Comparación en tiempo constante para la firma y para la validación de `username`/`password` contra `process.env.ADMIN_USERNAME` y `process.env.ADMIN_PASSWORD`.

### 3. Protección en 3 Capas
1. **`src/middleware.ts`**:
   - Permite sin sesión: `/login`, `/api/auth/login`, `/api/auth/logout`, `/_next/**`, `/favicon.ico`.
   - Para `/api/**` sin sesión válida → `NextResponse.json({ error: "No autorizado" }, { status: 401 })`.
   - Para cualquier página sin sesión válida → `NextResponse.redirect(new URL("/login", req.url))`.
   - Si el usuario ya está autenticado y entra a `/login` → redirige a `/`.
2. **Route Handlers (`/api/auth/login`, `/api/auth/logout`)**:
   - `POST /api/auth/login`: valida credenciales, setea cookie `HttpOnly` y devuelve `{ ok: true }`.
   - `POST /api/auth/logout`: expira la cookie (`maxAge: 0`) y devuelve `{ ok: true }`.
3. **Server Actions (`src/app/actions.ts`)**:
   - Helper `requireAuth()` que lee `cookies()` de `next/headers` y verifica la cookie antes de ejecutar cualquier mutación; si falta o es inválida retorna `{ ok: false, error: "Sesión expirada o no autorizada." }`.

### 4. UI (`/login` y `AppShell.tsx`)
- En `AppShell.tsx`: si `pathname === "/login"`, renderiza `{children}` directamente sin sidebar ni topbar. En las demás rutas agrega un botón **Cerrar sesión** en el pie del sidebar (y versión compacta cuando está colapsado).
- `/login`: tarjeta centrada limpia (`max-w-md`) respetando la paleta "Académico Limpio" y tipografía `Inter`.

### 5. Estrategia de Pruebas (Vitest + Playwright E2E)
- **Vitest**: `src/lib/__tests__/auth.test.ts` probando creación/verificación de token HMAC, rechazo de firma adulterada, rechazo de token expirado y validación de credenciales.
- **Playwright E2E**:
  - `e2e/auth.spec.ts` (sin sesión previa, en desktop `1440×900` y mobile `390×844`): verifica redirección a `/login`, `401` en el PDF sin cookie, error con clave incorrecta, login exitoso y logout.
  - Helper `e2e/helpers/login.ts` (o `beforeEach` de login) usado por las demás suites E2E existentes (`institutions-and-cycles`, `attendance-tracking`, `contents-and-grading`, `final-report`) para que sigan corriendo autenticadas en desktop y mobile.
