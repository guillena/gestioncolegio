# Tasks

## 1. Esquema, migración y limpieza de `legajo` en backend

- [x] 1.1 Eliminar `legajo String?` de `model Docente` en `prisma/schema.prisma`, generar la migración Prisma (`ALTER TABLE "Docente" DROP COLUMN "legajo";`), actualizar `prisma/seed.ts` y verificar que `npx prisma migrate deploy` y `npx tsc --noEmit` ejecutan sin errores.
- [x] 1.2 Quitar `legajo` de `docenteSchema` en `src/lib/validations/schemas.ts`, de `crearDocenteAction`/`actualizarDocenteAction` en `src/app/actions.ts` y de `actualizarDocente` en `src/lib/services/institutions-and-cycles.ts`, actualizando `src/lib/services/__tests__/institutions-and-cycles.test.ts` y verificando que `npm test` pase en verde para `institutions-and-cycles.test.ts`.

## 2. Registro con nombre/apellido y alta automática de docente

- [x] 2.1 Actualizar `registerAccount()` en `src/lib/services/accounts.ts` y `POST /api/auth/register` en `src/app/api/auth/register/route.ts` para recibir `nombre` y `apellido` obligatorios, guardar `Usuario.nombre = "${nombre} ${apellido}"` y crear en la misma transacción un `Docente` con `{ usuarioId, nombre, apellido }`, actualizando `src/lib/services/__tests__/accounts-and-isolation.test.ts` y verificando que pase `npm test`.
- [x] 2.2 Reemplazar el campo `"Nombre completo"` en `src/app/registro/page.tsx` por los campos obligatorios **Nombre** y **Apellido**, y verificar que el formulario envíe ambos campos y redirija correctamente tras registrarse.

## 3. UI de Docentes y preselección en Cursos

- [x] 3.1 Quitar el input y el estado `legajo` del modal CRUD en `src/app/docentes/DocentesClient.tsx` y verificar que el alta y edición de docentes funcione solo con apellido, nombre y correo opcional.
- [x] 3.2 Actualizar `openCreateModal()` en `src/app/cursos/CursosClient.tsx` para preseleccionar el docente en `#curso-docente` cuando `docentes.length === 1`, manteniendo `"Sin asignar"` en los demás casos y verificando que `npx tsc --noEmit` pase sin errores.

## 4. Pruebas E2E e integración

- [x] 4.1 Actualizar `e2e/auth.spec.ts`, `e2e/multi-tenant.spec.ts`, `e2e/helpers/auth.ts` y `e2e/institutions-and-cycles.spec.ts` para cubrir el registro con nombre y apellido, la existencia automática del docente en `/docentes`, la preselección de docente único en `/cursos` y la ausencia de `legajo` en `/docentes` (incluyendo viewports desktop 1440px y mobile 390px), y verificar que `npm run test:e2e` pase en verde.
