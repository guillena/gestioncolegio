# Tasks

## 1. Dominio: Selección de Fechas Resumidas de Asistencia

- [x] 1.1 Implementar `seleccionarFechasResumidasAsistencia(fechas, hoyIso, limite = 4)` y helper de fecha actual en horario argentino (`America/Argentina/Buenos_Aires`) en `src/lib/domain/ciclo-lectivo.ts`, cubriendo últimas 4 fechas `<= hoy` (incluyendo días sin clase), inicio de cuatrimestre con `< 4` fechas y fallback a las primeras 4 fechas en cuatrimestre futuro, verificando con `npx vitest run src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts`

## 2. Interfaz de Asistencias (Desktop y Mobile) y Pruebas E2E

- [x] 2.1 Actualizar `src/app/cursos/[cursoId]/asistencias/page.tsx` y `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` para mostrar por defecto solo las 4 fechas seleccionadas del cuatrimestre, agregar el botón toggle para ver/editar todas las fechas del cuatrimestre y reemplazar `Totales A/J/T` por la columna/indicador `Ausentes` con la suma total cuatrimestral de ausentes tanto en desktop como en mobile, actualizando y ejecutando las pruebas E2E de Playwright (`e2e/attendance-tracking.spec.ts` y `e2e/dias-sin-clase.spec.ts`) en viewports desktop `1440px` y mobile `390px`

## 3. Verificación Integral sin Regresiones

- [x] 3.1 Ejecutar `npm test`, `npm run build` y las pruebas E2E de asistencias, PDF y Excel (`npx playwright test e2e/attendance-tracking.spec.ts e2e/dias-sin-clase.spec.ts e2e/exportar-asistencias-pdf.spec.ts e2e/exportar-excel.spec.ts`) verificando que las exportaciones sigan completas y sin regresiones
