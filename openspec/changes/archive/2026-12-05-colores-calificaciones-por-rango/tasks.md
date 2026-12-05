# Tasks

## 1. Regla de dominio de colores de calificación

- [x] 1.1 Exportar `RangoColorCalificacion` (`"ROJO" | "VERDE" | "AZUL" | "NEUTRO"`) y `obtenerRangoColorCalificacion` en `src/lib/domain/calificaciones.ts` (`0 < nota < 4` rojo, `4 <= nota < 7` verde, `7 <= nota <= 10` azul, resto neutro), junto con sus tests unitarios de valores límite en `src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts`; verificar ejecutando `npx vitest run src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts`.

## 2. Exportación cromática en hoja Calificaciones de Excel

- [x] 2.1 Actualizar `buildCalificacionesSheet` en `src/lib/services/course-excel.ts` para aplicar el color de fuente según `obtenerRangoColorCalificacion` (`FFDC2626` rojo, `FF2F5D0A` verde, `FF0A58A8` azul) en las columnas de contenidos, promedio exacto y nota final de C1 y C2 (manteniendo intacta la hoja `"Informe Final"`), y ampliar `src/lib/services/__tests__/course-excel.test.ts` verificando los colores en los tres tramos; verificar ejecutando `npx vitest run src/lib/services/__tests__/course-excel.test.ts`.

## 3. UI de Calificaciones (desktop y mobile) y pruebas E2E

- [x] 3.1 Actualizar `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` para colorear dinámicamente (incluyendo edición en borrador y atributo `data-grade-color`) los inputs de contenidos, la nota final redondeada y el promedio exacto tanto en la grilla desktop como en las tarjetas mobile, actualizar la leyenda de ayuda sobre la grilla y añadir pruebas E2E en `e2e/contents-and-grading.spec.ts` en viewports `desktop` (1440px) y `mobile` (390px); verificar con `npx tsc --noEmit` y `npx playwright test e2e/contents-and-grading.spec.ts`.

## 4. Verificación de integración general

- [x] 4.1 Ejecutar `npm run build`, `npm test` y `npm run test:e2e` para confirmar compilación de producción sin errores y cero regresiones en suites unitarias, de integración y E2E.
