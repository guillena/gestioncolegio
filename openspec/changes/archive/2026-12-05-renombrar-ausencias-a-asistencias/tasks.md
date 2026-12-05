# Tasks

## 1. Ruta canónica `/cursos/[cursoId]/asistencias` y redirección compatible

- [x] 1.1 Crear `src/app/cursos/[cursoId]/asistencias/page.tsx` sirviendo la vista de asistencias del curso, actualizar `src/app/cursos/[cursoId]/page.tsx` y `src/app/cursos/[cursoId]/ausencias/page.tsx` para redirigir a `/cursos/${cursoId}/asistencias`, y actualizar todos los `revalidatePath` en `src/app/actions.ts` a `/cursos/${cursoId}/asistencias`; verificar compilación (`npx tsc --noEmit`).

## 2. Unificación de etiquetas y enlaces visibles a "Asistencias"

- [x] 2.1 Actualizar `src/app/InicioClient.tsx` (botones `"Asistencias"`, textos y `href` a `/cursos/${cursoId}/asistencias`), `src/components/CursoHeader.tsx` (`href` a `${base}/asistencias`) y el mensaje de error en `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` (`"No se pudo guardar la asistencia."`); verificar mediante búsqueda en `src/app` y `src/components` que no queden textos visibles de sección diciendo `"Ausencias"` ni enlaces a `/ausencias` (salvo el redirect de compatibilidad) y que `npx tsc --noEmit` pasa sin errores.

## 3. Actualización de pruebas E2E (desktop 1440px y mobile 390px) y verificación

- [x] 3.1 Actualizar los selectores y aserciones de URL/texto (`"Asistencias"` y `/\/asistencias$/`) en `e2e/attendance-tracking.spec.ts`, `e2e/contents-and-grading.spec.ts`, `e2e/dias-sin-clase.spec.ts`, `e2e/final-report.spec.ts`, `e2e/inicio-acceso-rapido.spec.ts`, `e2e/institutions-and-cycles.spec.ts` y `e2e/multi-tenant.spec.ts`, agregando verificación de redirección desde `/cursos/[id]/ausencias` hacia `/cursos/[id]/asistencias` en desktop (`1440px`) y mobile (`390px`); verificar con `npx playwright test e2e/attendance-tracking.spec.ts e2e/inicio-acceso-rapido.spec.ts`.
- [x] 3.2 Ejecutar `npm run build`, `npm test` y la suite de Playwright para confirmar cero regresiones.
