# Design

## Context

Las pantallas de curso comparten `src/components/CursoHeader.tsx` para las pestañas de navegación (`Ausencias`, `Calificaciones`, `Informe Final`). Ver [proposal.md](./proposal.md) para el alcance y motivación.

## Goals / Non-Goals

**Goals:**
- Cambiar únicamente las etiquetas y textos visibles para el usuario de **Ausencias** a **Asistencias**.
- Mantener 100% compatibilidad de URLs (`/cursos/[cursoId]/ausencias`) y del esquema de base de datos.

**Non-Goals:**
- Cambios en `prisma/schema.prisma`, migraciones SQL ni `prisma/seed.ts`.
- Cambios en los identificadores internos de dominio (`Ausencia`, `TipoAusencia`, columnas `INAS 1 CUAT` / `INAS 2 CUAT` del Informe Final).

## Decisions

- **Conservar la ruta `/cursos/[cursoId]/ausencias`**: Evita redirecciones adicionales o enlaces rotos y mantiene el cambio acotado a la capa de presentación.
- **Impacto en base de datos**: Ninguno (sin migraciones ni cambios en seed).
- **Estrategia de pruebas E2E con Playwright**: Actualizar los selectores `getByRole("link", { name: "Ausencias", exact: true })` a `{ name: "Asistencias", exact: true }` en `e2e/attendance-tracking.spec.ts`, `e2e/dias-sin-clase.spec.ts` y `e2e/institutions-and-cycles.spec.ts`, verificando ambos viewports (`desktop` 1440px y `mobile` 390px).

## Risks / Trade-offs

- **Riesgo**: Tests E2E existentes buscando el texto `"Ausencias"` fallarían al renombrar la pestaña → **Mitigación**: Actualizar en el mismo cambio todas las suites Playwright afectadas y ejecutarlas en desktop y mobile.
