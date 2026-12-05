# Tasks

## 1. Actualización de Etiquetas y Textos de Interfaz

- [x] 1.1 Renombrar **"Ausencias"** por **"Asistencias"** en `src/components/CursoHeader.tsx`, `src/app/cursos/CursosClient.tsx`, `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx`, `src/app/page.tsx`, `src/app/login/page.tsx` y `src/app/layout.tsx`; verificar con `npx tsc --noEmit` sin errores.

## 2. Actualización y Verificación de Pruebas E2E (Playwright)

- [x] 2.1 Actualizar los selectores de la pestaña **"Asistencias"** en `e2e/attendance-tracking.spec.ts`, `e2e/dias-sin-clase.spec.ts` y `e2e/institutions-and-cycles.spec.ts`, y verificar ejecutando `npx playwright test e2e/attendance-tracking.spec.ts e2e/dias-sin-clase.spec.ts e2e/institutions-and-cycles.spec.ts` en desktop (`1440×900`) y mobile (`390×844`).
