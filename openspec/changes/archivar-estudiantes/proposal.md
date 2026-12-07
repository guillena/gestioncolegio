# Proposal

## Why

Durante el ciclo lectivo es habitual que un estudiante cambie de colegio, pase a otra división o tenga una baja temporal; eliminarlo directamente implica perder para siempre sus asistencias, calificaciones e informe final ante cualquier reclamo o reincorporación. Incorporar una sección dedicada de **Alumnos** con archivado reversible y eliminación definitiva restringida exclusivamente a estudiantes ya archivados protege el historial académico sin ensuciar las planillas activas.

## What Changes

- Agregar el campo opcional `archivadoAt` (`DateTime?`) en el modelo `Alumno` de PostgreSQL (`null` = activo, fecha = archivado), con su migración Prisma y actualización de `prisma/seed.ts`.
- Incorporar la pestaña dedicada **`Alumnos`** (`/cursos/[cursoId]/alumnos`) en `CursoHeader` (y acceso rápido **`Alumnos`** en las tarjetas de Inicio `/`) con:
  - Una leyenda breve explicando qué es un alumno archivado (que se oculta de asistencias, calificaciones e informes conservando todo su historial y pudiendo recuperarse en cualquier momento).
  - Gestión de la nómina activa del curso (alta manual, importación desde Excel, edición de apellido/nombre/DNI y botón **`Archivar`**, sin botón de borrado directo sobre alumnos activos).
  - Botón toggle **`Mostrar archivados`** (con contador) para visualizar en la lista a los estudiantes archivados identificados con insignia `Archivado`.
  - Recuperación en un clic (**`Recuperar`**) para volver un alumno archivado a activo con todo su historial intacto.
  - Eliminación definitiva en dos modalidades con confirmación explícita: **individual** por alumno archivado y **masiva** (**`Eliminar archivados`**) para vaciar todos los archivados del curso.
- Excluir automáticamente a los alumnos archivados (`archivadoAt != null`) de las grillas de **Asistencias**, **Calificaciones**, **Informe Final**, **PDF oficial** y **Excel descargable**, y contemplarlos en la detección de duplicados al importar desde Excel para evitar legajos duplicados.

### Out of Scope

- Transferencia o migración automática del legajo de un alumno archivado hacia otro curso o división distinta.
- Papelera global entre distintos cursos o colegios fuera del curso al que pertenece el alumno.
- Auditoría histórica de múltiples ciclos de archivado/recuperación (solo se persiste el estado actual mediante `archivadoAt`).

## Capabilities

### New Capabilities

- `archivar-estudiantes`: Sección dedicada de Alumnos por curso con leyenda explicativa breve, archivado sin pérdida de datos, visualización mediante toggle de archivados, recuperación en un clic, eliminación definitiva individual y masiva solo sobre archivados, y exclusión automática de vistas operativas, Informe Final, PDF y Excel.

### Modified Capabilities

*(Sin requisitos existentes quebrados en `openspec/specs/`; las vistas operativas e informes pasan a filtrar nómina activa `archivadoAt == null`.)*

## Impact

- **Base de datos**: `prisma/schema.prisma` (`Alumno.archivadoAt DateTime?` e índice por `cursoId, archivadoAt`), migración SQL y `prisma/seed.ts`.
- **Servicios y Server Actions**: `src/lib/services/students.ts` (o extensión en servicios de alumnos), filtros `archivadoAt: null` en `attendance-tracking.ts`, `contents-and-grading.ts`, `final-report.ts`, `institutions-and-cycles.ts` y detección de duplicados archivados en `student-import.ts`; nuevas actions en `src/app/actions.ts`.
- **Interfaz**: `src/app/cursos/[cursoId]/alumnos/page.tsx`, `AlumnosCursoClient.tsx`, `src/components/CursoHeader.tsx` y `src/app/InicioClient.tsx`.
- **Pruebas**: Vitest (archivado, recuperación, bloqueo de borrado directo en activos, eliminación definitiva individual/masiva y exclusión en informes) y Playwright E2E (`e2e/archivar-estudiantes.spec.ts` en desktop `1440×900` y mobile `390×844`).
