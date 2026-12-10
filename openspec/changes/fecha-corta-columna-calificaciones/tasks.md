# Tasks

## 1. Encabezado de columna en Calificaciones y verificación

- [x] 1.1 Actualizar el `<th>` de cada contenido en `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` para mostrar `c.nombre` y debajo la fecha reducida `formatFechaCorta(c.fechaIso)` (`dd/mm`) con `tabular-nums`, y verificar que `npx tsc --noEmit` pase sin errores.
- [x] 1.2 Verificar/ampliar `src/lib/services/__tests__/course-excel.test.ts` (confirmando `dd/mm` en el encabezado de la hoja `Calificaciones`) y actualizar `e2e/contents-and-grading.spec.ts` para comprobar la presencia de la descripción y la fecha `dd/mm` en desktop (1440px) y mobile (390px), verificando que `npm test` y `npx playwright test e2e/contents-and-grading.spec.ts` pasen en verde.
