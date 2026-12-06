# Design

## Context

Actualmente, el formulario `/registro` solicita un único campo `nombre` ("Nombre completo") y `registerAccount()` crea en una transacción el `Usuario`, la `Institucion` inicial y el `CicloLectivo` del año en curso, sin crear ningún `Docente`. Por su parte, el modelo `Docente` en `prisma/schema.prisma` incluye `legajo String?`, expuesto en la validación Zod, Server Actions, servicios y el modal CRUD de `/docentes`. Ver `proposal.md` para la motivación.

## Goals / Non-Goals

**Goals:**
- Capturar `nombre` y `apellido` de manera explícita en `/registro` y crear el `Docente` inicial dentro de la misma transacción atómica de `registerAccount()`.
- Eliminar completamente `legajo` del esquema de base de datos, capa de validación, servicios, UI y semillas.
- Preseleccionar al docente único al abrir el modal **Nuevo curso** en `/cursos` (mejorando el flujo inmediatamente posterior al registro).

**Non-Goals:**
- No se separa `Usuario.nombre` en dos columnas en la tabla `Usuario` (se conserva `Usuario.nombre = "${nombre} ${apellido}"` para no romper `/cuenta` ni el encabezado de `AppShell`).
- No se crea ningún docente retroactivo para usuarios existentes ni se modifica `/cuenta`.

## Decisions

1. **Separación de `nombre` y `apellido` en `/registro` y API `/api/auth/register`:**
   - *Decisión:* Reemplazar el campo único `"Nombre completo"` por dos inputs obligatorios (`nombre` y `apellido`) en `src/app/registro/page.tsx`, actualizando `POST /api/auth/register` y `registerAccount()` para recibir ambos campos. `Usuario.nombre` se guarda como `` `${nombre} ${apellido}` `` y `tx.docente.create` recibe `{ usuarioId: usuario.id, nombre, apellido }`.
   - *Alternativa descartada:* Partir un string único por el último espacio; es propenso a errores con nombres o apellidos compuestos (ej. *"María del Carmen De la Cruz"*).
   - *Compatibilidad de API:* Si algún cliente o test llamara a `registerAccount` sin `apellido`, la validación devolverá `AccountValidationError` (400) indicando que el apellido es obligatorio.

2. **Eliminación física de la columna `legajo` en `Docente`:**
   - *Decisión:* Quitar `legajo String?` de `model Docente` en `prisma/schema.prisma` y generar una migración Prisma (`ALTER TABLE "Docente" DROP COLUMN "legajo";`). Actualizar `prisma/seed.ts`, `docenteSchema` en `src/lib/validations/schemas.ts`, `src/app/actions.ts`, `src/lib/services/institutions-and-cycles.ts` y `src/app/docentes/DocentesClient.tsx`.
   - *Alternativa descartada:* Ocultar solo el campo en la UI dejando la columna en BD; mantiene código muerto en validaciones, tipos y seeds.

3. **Preselección de docente único en `CursosClient.tsx`:**
   - *Decisión:* En `openCreateModal()` de `src/app/cursos/CursosClient.tsx`, inicializar `docenteId` con `docentes.length === 1 ? docentes[0].id : ""`.
   - *Racional:* El usuario recién registrado tiene exactamente un docente (el suyo), por lo que al crear su primer curso ya queda asignado por defecto sin impedir elegir `"Sin asignar"` si lo desea.

## Impacto en Base de Datos y Migraciones

- **Esquema (`prisma/schema.prisma`):** Eliminar `legajo String?` del modelo `Docente`.
- **Migración:** Nueva migración SQL bajo `prisma/migrations/` con `ALTER TABLE "Docente" DROP COLUMN "legajo";`.
- **Seed (`prisma/seed.ts`):** Quitar `legajo: "DOC-104"` de `prisma.docente.upsert`.
- **Rollback:** En caso de requerir rollback, restaurar `legajo TEXT` nullable mediante una nueva migración `ALTER TABLE "Docente" ADD COLUMN "legajo" TEXT;`.

## Estrategia de Pruebas E2E con Playwright

- **Registro y docente automático (`e2e/multi-tenant.spec.ts` y `e2e/auth.spec.ts`):**
  - Completar `nombre` y `apellido` en `/registro`, verificar redirección tras el registro y comprobar en `/docentes` que el docente aparece listado como `Apellido, Nombre`.
  - Verificar en `/cursos` al abrir **Nuevo curso** que el docente recién creado aparece preseleccionado en `#curso-docente`.
- **CRUD de docentes sin legajo (`e2e/institutions-and-cycles.spec.ts`):**
  - Verificar que el modal de alta y edición en `/docentes` no renderiza `#docente-legajo` y permite crear y editar apellido, nombre y correo en desktop (1440px) y mobile (390px).

## Risks / Trade-offs

- [Pérdida de datos previos de `legajo` en producción] → Mitigación: El sistema está destinado a docentes que gestionan sus propias planillas y no utilizan legajos; se confirma la eliminación de la columna como cambio intencional.
- [Tests existentes que llaman a `registerAccount` o llenan `#reg-nombre`] → Mitigación: Actualizar los tests unitarios/integración y E2E (`e2e/auth.spec.ts`, `e2e/multi-tenant.spec.ts`, `e2e/institutions-and-cycles.spec.ts`) dentro del mismo cambio.
