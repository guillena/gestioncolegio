# Proposal

## Why

Dentro de la gestión de cursos, la pestaña y textos de la interfaz actualmente se llaman **Ausencias**, cuando en el uso escolar cotidiano los docentes se refieren a esa sección como **Asistencias**. Unificar la terminología visible mejora la claridad de la navegación sin alterar el funcionamiento existente.

## What Changes

- Renombrar la pestaña principal del curso de **"Ausencias"** a **"Asistencias"** en el encabezado de curso (`CursoHeader`).
- Actualizar las referencias visibles al módulo en la interfaz de cursos y accesos generales: subtítulo de `/cursos`, referencias cruzadas en Calificaciones, tarjeta **"Cursos y Asistencias"** en el inicio, subtítulo de `/login` y metadatos de la aplicación.
- Actualizar las pruebas E2E de Playwright que seleccionan o verifican la etiqueta de la pestaña **"Asistencias"**.

### Out of Scope

- Cambiar la ruta URL interna `/cursos/[cursoId]/ausencias` (se mantiene para no romper enlaces ni marcadores existentes).
- Renombrar tablas, columnas o servicios de Prisma (`Ausencia`, `TipoAusencia`, `obtenerGrillaAusencias`).
- Modificar los estados individuales de toma de asistencia (`Ausente`, `Justificada`, `Tarde`) ni los totales de inasistencias del Informe Final.

## Capabilities

### New Capabilities

- `terminologia-asistencia`: Nomenclatura visible consistente de **"Asistencias"** en la pestaña de cada curso y en los textos de navegación de la interfaz.

### Modified Capabilities

*(Sin capacidades modificadas en `openspec/specs/`.)*

## Impact

- **Interfaz**: `src/components/CursoHeader.tsx`, `src/app/cursos/CursosClient.tsx`, `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx`, `src/app/page.tsx`, `src/app/login/page.tsx` y `src/app/layout.tsx`.
- **Pruebas E2E**: `e2e/attendance-tracking.spec.ts`, `e2e/dias-sin-clase.spec.ts` y `e2e/institutions-and-cycles.spec.ts`.
