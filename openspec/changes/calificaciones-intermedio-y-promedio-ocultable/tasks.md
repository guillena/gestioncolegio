# Tasks

## 1. Esquema Prisma, Migración y Seed

- [x] 1.1 Agregar `califC1Manual Float?` y `califC2Manual Float?` en `InformeFinalAlumno` dentro de `prisma/schema.prisma`, generar y aplicar la migración Prisma (`npx prisma migrate dev --name add_calif_cuatrimestre_manual`) y verificar que `npx prisma validate` finalice sin errores
- [x] 1.2 Revisar y mantener coherente `prisma/seed.ts` con el nuevo esquema de `InformeFinalAlumno` y el cálculo cuatrimestral, verificando que la ejecución del seed complete correctamente

## 2. Reglas Puras de Dominio (`calificaciones` e `informe-final`)

- [x] 2.1 Actualizar `src/lib/domain/calificaciones.ts` con el nuevo resumen cuatrimestral (`calificacionAutomatica` por máxima si todas `>= 7` o mínima con vacíos como `0` si alguna `< 7`, `calificacion` con override manual, `intermedio` `TED`/`TEP`/`TEA`, `promedioExacto` sobre `totalContenidos` con vacíos como `0` cuando hay al menos una nota) e incluir `0` en el tramo `"ROJO"` de `obtenerRangoColorCalificacion`, verificando con `npx vitest run src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts`
- [x] 2.2 Ampliar `ValoracionIntermedia` y `valoracionIntermedia` en `src/lib/domain/informe-final.ts` para soportar `"TED"` (`0 <= nota < 4`), `"TEP"` (`4 <= nota < 7`) y `"TEA"` (`7 <= nota <= 10`), verificando con `npx vitest run src/lib/domain/__tests__/informe-final.test.ts`

## 3. Servicios, Acciones y Exportación Excel / Informe Final

- [x] 3.1 Actualizar `src/lib/services/contents-and-grading.ts` y `src/app/actions.ts` para leer `califC1Manual`/`califC2Manual`, proveer la acción de guardado manual de `Calificación C1/C2` (`1..10` en pasos de `0.25` o vaciar) e invalidar transaccionalmente el override manual del cuatrimestre cuando se registre, edite o elimine una nota de contenido (o cambien los contenidos del cuatrimestre), verificando con `npx vitest run src/lib/services/__tests__/contents-and-grading.test.ts`
- [x] 3.2 Actualizar `src/lib/services/final-report.ts`, `src/app/cursos/[cursoId]/informe-final/InformeFinalClient.tsx` y la generación PDF del Informe Final para usar `Calificación C1/C2` efectiva y `TED`/`TEP`/`TEA`, verificando con `npx vitest run src/lib/services/__tests__/final-report.test.ts`
- [x] 3.3 Actualizar `src/lib/services/course-excel.ts` para exportar en la hoja `"Calificaciones"` las columnas `Calificación C#`, `Intermedio C#` y `Promedio C#` en ese orden con colores `[0, 4)` rojo (`TED`), `[4, 7)` verde (`TEP`) y `[7, 10]` azul (`TEA`), verificando con `npx vitest run src/lib/services/__tests__/course-excel.test.ts`

## 4. Interfaz de Calificaciones (Desktop y Mobile) y Pruebas E2E

- [x] 4.1 Actualizar `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` con el orden `Calificación C1/C2` (editable igual que las notas), `Intermedio` (`TED`/`TEP`/`TEA`) y `Promedio` (solo dos decimales con su color, oculta por defecto con botón para mostrar/ocultar) tanto en tabla desktop como en tarjetas mobile, y crear/actualizar las pruebas E2E de Playwright en viewports desktop `1440px` y mobile `390px` verificando su ejecución en verde

## 5. Verificación Integral del Sistema

- [x] 5.1 Ejecutar la suite completa de pruebas unitarias/servicios (`npm test`), el build de producción (`npm run build`) y la suite E2E de Playwright (`npx playwright test`) verificando cero regresiones
