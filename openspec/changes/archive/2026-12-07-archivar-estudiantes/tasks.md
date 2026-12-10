# Tasks

## 1. Esquema Prisma, Migración y Seed

- [x] 1.1 Agregar `archivadoAt DateTime?` e índice `@@index([cursoId, archivadoAt, apellido, nombre])` en `Alumno` dentro de `prisma/schema.prisma`, crear la migración SQL correspondiente y actualizar `prisma/seed.ts`; verificar ejecutando `npx prisma migrate deploy`, `npx prisma generate` y `npx prisma db seed`.

## 2. Servicios de Archivado, Filtrado en Reportes y Server Actions

- [x] 2.1 Implementar `src/lib/services/students.ts` (`listarAlumnosCurso`, `archivarAlumno`, `recuperarAlumno`, `eliminarAlumnoArchivado` con bloqueo sobre activos y `eliminarTodosAlumnosArchivados`), filtrar `archivadoAt: null` en `attendance-tracking.ts`, `contents-and-grading.ts`, `final-report.ts` e `institutions-and-cycles.ts`, contemplar duplicados archivados en `student-import.ts` y exponer las Server Actions en `src/app/actions.ts` con pruebas en `src/lib/services/__tests__/students-archive.test.ts`; verificar con `npx vitest run`.

## 3. Sección Dedicada "Alumnos" en el Curso y Accesos Rápidos

- [x] 3.1 Agregar la pestaña **Alumnos** en `src/components/CursoHeader.tsx` y el acceso rápido **Alumnos** en `src/app/InicioClient.tsx`, y construir `src/app/cursos/[cursoId]/alumnos/page.tsx` y `AlumnosCursoClient.tsx` (leyenda breve sobre qué es un alumno archivado, lista activa con alta/importación/edición/archivar sin borrado directo, toggle **Mostrar archivados**, recuperación en un clic y eliminación definitiva individual y masiva con confirmación); verificar ejecutando `npx tsc --noEmit`.

## 4. Verificación E2E Integral (Playwright)

- [x] 4.1 Crear `e2e/archivar-estudiantes.spec.ts` comprobando acceso a **Alumnos** y leyenda explicativa, archivado con desaparición en Asistencias/Calificaciones/Informe Final, toggle **Mostrar archivados**, recuperación conservando historial, eliminación definitiva individual y masiva de archivados y aislamiento multi-tenant; verificar con `npx playwright test e2e/archivar-estudiantes.spec.ts` en viewports desktop (`1440×900`) y mobile (`390×844`).
