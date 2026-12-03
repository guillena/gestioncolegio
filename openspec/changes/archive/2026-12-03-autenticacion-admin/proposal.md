# Proposal

## Why

La aplicación gestiona datos sensibles de estudiantes (DNIs, ausencias, calificaciones e informes finales) y está próxima a publicarse en un entorno accesible por internet (Railway). Actualmente cualquier persona con la URL puede ver, modificar datos o descargar PDFs sin autenticarse; agregar un inicio de sesión simple para la cuenta única `admin` protege todas las páginas, Server Actions y endpoints API antes de publicar.

## What Changes

- **Autenticación por variables de entorno (Opción B — sin migración de BD)**:
  - Configuración de `ADMIN_USERNAME` (`admin`), `ADMIN_PASSWORD` y `AUTH_SECRET` en `.env` (ignorado por git), `.env.example` (con valores placeholder) y variables de entorno de producción (Railway), evitando hardcodear credenciales en el código fuente.
  - Módulo de sesión (`src/lib/auth.ts`) usando Web Crypto (`HMAC-SHA256`) compatible con Edge Middleware y Node.js para emitir y verificar una cookie `HttpOnly`, `SameSite=Lax` y `Secure` (en producción).
- **Protección en 3 capas**:
  - `src/middleware.ts`: redirige a `/login` cualquier página sin sesión válida y responde `401 Unauthorized` a llamadas sin sesión en `/api/**` (incluida la descarga del PDF del Informe Final).
  - `requireSession()` en todas las Server Actions de `src/app/actions.ts`.
- **Pantalla `/login` y cierre de sesión**:
  - Página `/login` responsive y limpia (sin sidebar) para ingresar usuario y contraseña con feedback de error ante credenciales inválidas.
  - Botón **Cerrar sesión** en `AppShell.tsx` que elimina la cookie de sesión y redirige a `/login`.
- **Pruebas**:
  - Pruebas unitarias (`Vitest`) del módulo de firma/verificación de tokens y validación de credenciales.
  - Suite E2E `e2e/auth.spec.ts` (desktop `1440×900` y mobile `390×844`) más autenticación automática para las suites E2E existentes.

## Out of Scope

- Registro público de usuarios, múltiples cuentas/roles o tabla `Usuario` en PostgreSQL.
- Recuperación de contraseña por correo electrónico, OAuth externo o 2FA.
- Cambio de contraseña desde la interfaz web (se gestiona mediante variables de entorno).

## Capabilities

### New Capabilities
- `auth`: Autenticación de administrador único (`admin`) mediante variables de entorno y cookie `HttpOnly` firmada con HMAC-SHA256, protegiendo páginas, Server Actions y endpoints API/PDF.

### Modified Capabilities
<!-- No existen specs archivadas aún en openspec/specs/. -->

## Impact

- **Base de Datos**: Sin cambios en `prisma/schema.prisma` ni migraciones.
- **Código y Tests**: `src/lib/auth.ts`, `src/middleware.ts`, `src/app/login/page.tsx`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`, `src/components/AppShell.tsx`, `src/app/actions.ts`, `.env.example`, `README.md`, Vitest y Playwright E2E.
