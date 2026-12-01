# Design

## Context

Las pantallas `/colegios` y `/ciclos` permiten crear y listar `Institucion` y `CicloLectivo`, pero aún no ofrecen edición. Ver `proposal.md` para la motivación y alcance.

## Goals / Non-Goals

**Goals:**
- Reutilizar los esquemas de validación Zod existentes (`institucionSchema`, `cicloLectivoSchema`) para garantizar las mismas reglas en alta y edición.
- Mantener una UX ágil con edición inline dentro de cada tarjeta en `/colegios` y `/ciclos` (sin páginas adicionales ni modales pesados), respetando la paleta académica, `Inter` + `tabular-nums` y diseño responsive.
- Revalidar las rutas dependientes (`/colegios`, `/ciclos`, `/cursos` y layout de `/cursos`) para que cualquier curso muestre de inmediato el nombre del colegio o los rangos de cuatrimestres actualizados.

**Non-Goals:**
- Eliminar colegios o ciclos lectivos.
- Modificar el esquema de base de datos o crear migraciones.

## Decisions

### 1. Impacto en Base de Datos y Migraciones
- **Sin cambios de esquema**: `Institucion` (`nombre @unique`) y `CicloLectivo` (`anio @unique`, `c1Inicio`, `c1Fin`, `c2Inicio`, `c2Fin` `@db.Date`) ya soportan actualización directa con Prisma. No se requiere nueva migración ni cambios en `prisma/seed.ts`.

### 2. Servicios y Server Actions
- En `src/lib/services/institutions-and-cycles.ts`:
  - `actualizarInstitucion(id: string, input: unknown)`: valida con `institucionSchema`, ejecuta `prisma.institucion.update` y traduce `P2002` a `DomainConflictError`.
  - `actualizarCicloLectivo(id: string, input: unknown)`: valida con `cicloLectivoSchema`, convierte fechas con `parseUtcDate` (evitando desfases de timezone), ejecuta `prisma.cicloLectivo.update` y traduce `P2002` a `DomainConflictError`.
- En `src/app/actions.ts`:
  - `actualizarInstitucionAction` y `actualizarCicloLectivoAction`, revalidando `/colegios`, `/ciclos` y `/cursos` (con `"layout"` para actualizar encabezados y grillas de cursos hijos).

### 3. Edición Inline Responsive en UI
- En `ColegiosClient.tsx`: cada tarjeta incluye un botón **Editar**; al activarlo, la tarjeta entra en modo edición con input para el nombre y botones **Guardar** / **Cancelar**.
- En `CiclosClient.tsx`: cada tarjeta incluye un botón **Editar**; al activarlo, muestra los campos de año y fechas (`c1Inicio`, `c1Fin`, `c2Inicio`, `c2Fin`) en grilla responsive (`grid-cols-1 sm:grid-cols-2`) con botones **Guardar** / **Cancelar** y alerta de error inline si el rango es inválido.

### 4. Estrategia de Pruebas (Vitest + Playwright E2E)
- **Vitest**: ampliar `src/lib/services/__tests__/institutions-and-cycles.test.ts` probando edición exitosa y rechazo de duplicados/rangos inválidos tanto para `Institucion` como para `CicloLectivo`.
- **Playwright E2E**: ampliar `e2e/institutions-and-cycles.spec.ts` cubriendo edición inline de colegio y ciclo lectivo (incluyendo validación de rango inválido) en viewports desktop (`1440×900`) y mobile (`390×844`).
