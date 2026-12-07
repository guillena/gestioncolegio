# Tasks

## 1. Reubicación Visual del Panel de Alumnos Archivados

- [x] 1.1 Mover el bloque `panel-alumnos-archivados` por encima de `lista-alumnos-activos` en `src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx` y verificar que `npx tsc --noEmit` finalice sin errores.

## 2. Verificación E2E con Playwright

- [x] 2.1 Actualizar `e2e/archivar-estudiantes.spec.ts` para comprobar que al presionar **Mostrar archivados** el panel `panel-alumnos-archivados` aparece visualmente arriba de `lista-alumnos-activos` (`archBox.y < activosBox.y`) y se oculta al presionar **Ocultar archivados**, ejecutando `npx playwright test e2e/archivar-estudiantes.spec.ts` en viewports desktop (`1440×900`) y mobile (`390×844`).
