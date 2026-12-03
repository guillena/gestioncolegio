# Tasks

## 1. Esquema de Base de Datos, Migración y Seed

- [x] 1.1 Agregar el modelo `Usuario` (`id`, `nombre`, `login` único, `passwordHash`) y la relación `usuarioId` con índices y unicidades compuestas (`@@unique([usuarioId, ...])`) en `Institucion`, `CicloLectivo` y `Docente` dentro de `prisma/schema.prisma`, crear la migración SQL que asigna datos previos al usuario `admin` y actualizar `prisma/seed.ts`; verificar aplicando `npx prisma migrate deploy`, `npx prisma generate` y `npx prisma db seed` sin errores.

## 2. Hashing de Contraseñas, Sesión Multiusuario y Endpoints Auth

- [x] 2.1 Implementar `src/lib/password.ts` (`scrypt` + comparación en tiempo constante) y extender `src/lib/auth.ts` (`SessionPayload` con `uid`, `sub`, `exp`) junto a `src/lib/auth-server.ts` y `src/middleware.ts` (habilitando `/registro` y `/api/auth/register` como rutas públicas); verificar con pruebas unitarias en `src/lib/__tests__/password.test.ts` y `src/lib/__tests__/auth.test.ts` ejecutando `npx vitest run src/lib/__tests__/`.
- [x] 2.2 Implementar el servicio de cuentas `src/lib/services/accounts.ts` (registro atómico con creación automática de colegio y ciclo lectivo del año en curso, autenticación en BD con migración transparente de `admin`, y actualización de nombre, login y contraseña) y los endpoints `POST /api/auth/register` y `POST /api/auth/login`; verificar con pruebas de integración en `src/lib/services/__tests__/accounts-and-isolation.test.ts` ejecutando `npx vitest run src/lib/services/__tests__/accounts-and-isolation.test.ts`.

## 3. Aislamiento Multi-tenant en Servicios, Páginas, Actions y PDF

- [x] 3.1 Actualizar `src/lib/services/institutions-and-cycles.ts`, `attendance-tracking.ts`, `contents-and-grading.ts` y `final-report.ts` para exigir `usuarioId` y validar propiedad en todas las lecturas y mutaciones (incluyendo helpers `assertCursoOwnership` y `assertAlumnoOwnership`), y actualizar las pruebas de integración existentes en `src/lib/services/__tests__/` verificando `npx vitest run`.
- [x] 3.2 Propagar `session.uid` desde `requireSession()` en todas las páginas de `src/app/**`, todas las Server Actions de `src/app/actions.ts` y el endpoint `GET /api/cursos/[cursoId]/informe-final/pdf/route.ts` (respondiendo 404/403 ante recursos ajenos); verificar que `npx tsc --noEmit` finalice sin errores.

## 4. Interfaz de Registro (`/registro`), Perfil (`/cuenta`) y Navegación

- [x] 4.1 Construir la página responsive `/registro` (`src/app/registro/page.tsx`) y agregar enlace desde `/login` (`src/app/login/page.tsx`), actualizar `src/components/AppShell.tsx` para ocultar el shell en `/registro` y agregar el acceso **Mi cuenta** (`/cuenta`), e implementar `src/app/cuenta/page.tsx` con formularios para editar nombre, login (renovando cookie de sesión) y contraseña (verificando clave actual), actualizando `README.md`; verificar con `npm run build`.

## 5. Verificación E2E (Playwright) y Build Integral

- [x] 5.1 Crear la suite E2E `e2e/multi-tenant.spec.ts` (registro público + colegio y ciclo automáticos, aislamiento de datos y bloqueo de acceso/PDF a cursos ajenos, edición de nombre/login/clave en `/cuenta` y re-login) y actualizar `e2e/auth.spec.ts` y `e2e/helpers/auth.ts`; verificar el sistema completo ejecutando `npx vitest run`, `npx playwright test` (desktop `1440×900` y mobile `390×844`) y `npm run build` en verde.
