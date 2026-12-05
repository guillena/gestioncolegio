# Tasks

## 1. Tipos de Actividad por Defecto y Servicio de Edición de Contenido

- [x] 1.1 Asegurar de forma idempotente los 6 tipos de actividad por defecto (`Actividad de clase`, `TP individual`, `TP Grupal`, `Lección`, `Evaluación`, `Otros`) en `listarTiposActividad()` y `prisma/seed.ts`, extender `ContenidoGrilla` con `unidadId`, `tipoActividadId` y `napId`, e implementar `actualizarContenido(usuarioId, id, input)` en `src/lib/services/contents-and-grading.ts` junto con sus pruebas en `src/lib/services/__tests__/contents-and-grading.test.ts`; verificar ejecutando `npx vitest run src/lib/services/__tests__/contents-and-grading.test.ts`.

## 2. Server Action e Interfaz de Alta/Edición en Calificaciones

- [x] 2.1 Agregar `actualizarContenidoAction` en `src/app/actions.ts` y actualizar `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` para habilitar la edición de contenidos existentes (tanto en desktop como en mobile) con los 6 tipos de actividad cargados por defecto y manteniendo el botón **+ Nuevo tipo de actividad**; verificar con `npx tsc --noEmit` sin errores.

## 3. Verificación E2E (Playwright)

- [x] 3.1 Ampliar `e2e/contents-and-grading.spec.ts` para comprobar la presencia de los 6 tipos de actividad por defecto, el alta de un tipo nuevo y la edición de un contenido existente (cambiando nombre y tipo de actividad sin perder las notas cargadas), ejecutando `npx playwright test e2e/contents-and-grading.spec.ts` en viewports desktop (`1440×900`) y mobile (`390×844`).
