# Design

## Context

Actualmente `Alumno` pertenece directamente a `Curso` (`prisma/schema.prisma`) y concentra en cascada `Ausencia[]`, `Calificacion[]` e `InformeFinalAlumno`. Hoy no existe una sección dedicada de estudiantes en el curso: el alta manual e importación Excel están disponibles en las barras de `Asistencias` y `Calificaciones`, mientras que `eliminarAlumno` en `src/lib/services/attendance-tracking.ts` ejecuta un `prisma.alumno.delete` directo (aún no expuesto en la UI) y todas las consultas (`obtenerGrillaAusencias`, `obtenerGrillaCalificaciones`, `obtenerInformeFinalCurso`, `obtenerCursoDetalle`, `listarCursos`) leen todos los registros de `Alumno` sin distinción de estado (ver `proposal.md - Why`).

## Goals / Non-Goals

**Goals:**
- Modelar el estado archivado en `Alumno` sin tablas paralelas ni pérdida de integridad referencial sobre asistencias, calificaciones e informe final.
- Centralizar la administración completa de la nómina del curso en `/cursos/[cursoId]/alumnos` (con explicación corta del concepto de archivado, alta, importación, edición, archivado, toggle `Mostrar archivados`, recuperación y borrado definitivo individual y masivo).
- Garantizar en capa de servicio que un alumno activo jamás pueda ser eliminado directamente sin pasar antes por el estado archivado, y que los alumnos archivados queden excluidos de Asistencias, Calificaciones, Informe Final, PDF y Excel.

**Non-Goals:**
- No se elimina el atajo rápido de alta/importación ya existente en `Asistencias` y `Calificaciones` para mantener compatibilidad con flujos rápidos y pruebas existentes.
- No se introducen estados intermedios adicionales más allá de activo (`archivadoAt IS NULL`) y archivado (`archivadoAt IS NOT NULL`).

## Decisions

1. **Campo `archivadoAt DateTime?` en `Alumno` + índice compuesto**:
   - *Decisión*: Agregar `archivadoAt DateTime?` en `model Alumno` junto con `@@index([cursoId, archivadoAt, apellido, nombre])`.
   - *Racional*: Permite representar el estado booleano y a la vez conocer cuándo se archivó sin mover filas entre tablas; al recuperar (`archivadoAt = null`), todas las relaciones existentes (`Ausencia`, `Calificacion`, `InformeFinalAlumno`) siguen vinculadas por `alumnoId` sin reconstrucciones.
   - *Alternativa descartada*: Mover alumnos archivados a una tabla `AlumnoArchivado` separada — obligaría a serializar o duplicar asistencias, calificaciones e informe final al archivar/recuperar.

2. **Regla dura en servidor para eliminación definitiva**:
   - *Decisión*: Crear un módulo de servicio `src/lib/services/students.ts` (o funciones dedicadas exportadas) con:
     - `listarAlumnosCurso(usuarioId, cursoId)` (devuelve `activos` y `archivados` ordenados por `apellido, nombre`).
     - `archivarAlumno(usuarioId, alumnoId)` → setea `archivadoAt = new Date()`.
     - `recuperarAlumno(usuarioId, alumnoId)` → setea `archivadoAt = null`.
     - `eliminarAlumnoArchivado(usuarioId, alumnoId)` → verifica `assertAlumnoOwnership` **y** que `alumno.archivadoAt !== null`; si está activo lanza `DomainConflictError("Solo se pueden eliminar definitivamente alumnos que estén archivados.")`.
     - `eliminarTodosAlumnosArchivados(usuarioId, cursoId)` → verifica `assertCursoOwnership` y ejecuta `prisma.alumno.deleteMany({ where: { cursoId, archivadoAt: { not: null } } })`.
   - *Racional*: Evita que una llamada directa a Server Action saltee la protección de dos etapas de la interfaz. También se elimina o redirige el antiguo `eliminarAlumno` sin guardia para no dejar puertas traseras.

3. **Filtrado consistente `archivadoAt: null` en vistas operativas y reportes**:
   - *Decisión*: Agregar `where: { archivadoAt: null }` en la inclusión de `alumnos` dentro de:
     - `obtenerGrillaAusencias` (`src/lib/services/attendance-tracking.ts`)
     - `obtenerGrillaCalificaciones` (`src/lib/services/contents-and-grading.ts`)
     - `obtenerInformeFinalCurso` (`src/lib/services/final-report.ts`)
     - `obtenerCursoDetalle` y `_count` de alumnos activos en `listarCursos` (`src/lib/services/institutions-and-cycles.ts`).
   - *Racional*: Como `generarExcelCurso` (`course-excel.ts`) y la ruta `/api/cursos/[cursoId]/informe-final/pdf` consumen directamente esos tres servicios, filtrar en los servicios excluye automáticamente a los archivados de Asistencias, Calificaciones, Informe Final, PDF y Excel sin duplicar lógica.
   - *Importación Excel (`student-import.ts`)*: Mantener la consulta sobre todos los alumnos del curso (activos y archivados) agregando una bandera `archivado: boolean` en `FilaImportacionAlumno` para informar en la previsualización `"Duplicado (archivado)"` cuando corresponda.

4. **Diseño de `/cursos/[cursoId]/alumnos` y navegación**:
   - *Decisión*: Agregar la 5.ª pestaña **`Alumnos`** (ícono `Users`) en `CursoHeader.tsx` y el botón rápido **`Alumnos`** en `InicioClient.tsx`.
   - En `AlumnosCursoClient.tsx`:
     - Banner informativo corto y discreto (`bg-brand-bg` / borde sutil): *"Los alumnos archivados se ocultan de asistencias, calificaciones e informes sin perder su historial. Podés recuperarlos en cualquier momento."*
     - Barra con contador de activos, botón **`Mostrar archivados (N)`** / **`Ocultar archivados (N)`**, **`Importar alumnos`** y **`Agregar alumno`**.
     - En cada fila activa: Apellido, Nombre, DNI, botón **`Editar`** (modal o inline) y botón **`Archivar`**.
     - Al activar `Mostrar archivados`: sección o filas con badge `Archivado`, botón **`Recuperar`**, botón **`Eliminar`** (con confirmación inline `¿Eliminar definitivo? Sí / No` o modal de confirmación) y botón general **`Eliminar archivados`** (con modal de confirmación advirtiendo que se eliminarán permanentemente los `N` archivados y su historial).

## Risks / Trade-offs

- **[Risk] Ausencias históricas huérfanas en conteos globales** → *Mitigation*: `obtenerGrillaAusencias` y `obtenerInformeFinalCurso` iteran sobre `curso.alumnos` (ya filtrados por `archivadoAt: null`), por lo que las ausencias y calificaciones de un alumno archivado nunca alteran filas ni totales visibles, pero permanecen intactas en la BD para cuando se recupere.
- **[Risk] Borrado masivo accidental al pulsar "Eliminar archivados"** → *Mitigation*: El botón solo aparece cuando existen archivados y el usuario desplegó `Mostrar archivados`, y abre un modal de confirmación explícita detallando cuántos alumnos archivados se eliminarán para siempre.

## Migration Plan

1. Agregar `archivadoAt DateTime?` en `model Alumno` dentro de `prisma/schema.prisma` (todos los alumnos existentes quedan con `NULL`, es decir, activos sin migración destructiva).
2. Crear y aplicar la migración SQL en `prisma/migrations/<timestamp>_archivar_estudiantes/migration.sql` con `npx prisma migrate deploy` y regenerar cliente con `npx prisma generate`.
3. Actualizar `prisma/seed.ts` manteniendo la nómina activa del curso semilla (y verificando `npx prisma db seed` idempotente).
4. Estrategia de pruebas:
   - **Unitarias / Integración (Vitest)**: `src/lib/services/__tests__/students-archive.test.ts` probando archivado, exclusión en `obtenerGrillaAusencias` / `obtenerGrillaCalificaciones` / `obtenerInformeFinalCurso`, recuperación con historial intacto, rechazo al intentar eliminar un alumno activo, eliminación definitiva individual/masiva de archivados y aislamiento multi-tenant.
   - **E2E (Playwright)**: `e2e/archivar-estudiantes.spec.ts` ejecutado en `desktop` (`1440×900`) y `mobile` (`390×844`) verificando acceso a la pestaña `Alumnos` y texto explicativo, archivar un alumno con notas/asistencias, comprobar que desaparece de `Asistencias` e `Informe Final`, mostrarlo con `Mostrar archivados`, recuperarlo verificando que conserva sus datos, y archivar + eliminar definitivamente (individual y masivo).
