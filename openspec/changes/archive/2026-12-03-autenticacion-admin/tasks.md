# Tasks

## 1. Módulo de Autenticación, Variables de Entorno y Pruebas Unitarias

- [x] 1.1 Configurar `ADMIN_USERNAME`, `ADMIN_PASSWORD` y `AUTH_SECRET` en `.env.example` (con placeholders) y `.env` local (con `admin` y la clave solicitada), implementar `src/lib/auth.ts` (firma/verificación HMAC-SHA256 con Web Crypto, validación en tiempo constante y helper `requireAuth`) y verificar todos los casos con pruebas unitarias en `src/lib/__tests__/auth.test.ts` mediante `npx vitest run`.

## 2. Middleware, Endpoints Auth, Server Actions y UI (`/login` + Cerrar sesión)

- [x] 2.1 Crear `src/middleware.ts` (redirección a `/login` en páginas y `401` en `/api/**` sin sesión), `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts` y agregar `requireAuth()` en las Server Actions de `src/app/actions.ts`.
- [x] 2.2 Construir la página responsive `/login` (`src/app/login/page.tsx`) y actualizar `src/components/AppShell.tsx` para ocultar el menú en `/login` y agregar el botón **Cerrar sesión** (compatible con modo expandido, colapsado y mobile), actualizando además `README.md` con las variables de entorno requeridas para Railway.

## 3. Pruebas E2E (Playwright) y Build de Producción

- [x] 3.1 Crear `e2e/auth.spec.ts` (verificando redirección a `/login`, HTTP `401` al PDF sin sesión, rechazo de clave incorrecta, login exitoso y logout) y actualizar las suites E2E existentes con helper de inicio de sesión (`e2e/helpers/auth.ts`) en viewports desktop (`1440×900`) y mobile (`390×844`), verificando todo con `npx vitest run`, `npx playwright test` y `npm run build` sin errores.
