# Tasks

## 1. Esquema de base de datos, migración y seed

- [x] 1.1 Agregar el enum `MotivoSinClase` (`AUSENCIA_DOCENTE`, `FERIADO`, `PARO`, `JORNADA`, `OTRO`) y el modelo `DiaSinClase` (`cursoId`, `fecha`, `motivo`, `observacion?`, `@@unique([cursoId, fecha])`) en `prisma/schema.prisma`, generar la migración Prisma y verificar que `npm run db:seed` ejecuta sin errores y mantiene la idempotencia de `prisma/seed.ts`.

## 2. Validaciones, servicios y tests de integración

- [x] 2.1 Agregar `diaSinClaseSchema` y constantes de etiquetas/códigos de `MotivoSinClase` en `src/lib/validations/schemas.ts` (o módulo de dominio compartido), implementar `guardarDiaSinClase` y `eliminarDiaSinClase` en `src/lib/services/attendance-tracking.ts`, rechazar `registrarAusencia` en fechas sin clase, y actualizar `obtenerGrillaAusencias` para devolver `diasSinClase`, `clasesEfectivas` y excluir ausencias de días sin clase sin borrarlas; verificar con nuevos tests en `src/lib/services/__tests__/attendance-tracking.test.ts` (`npm test`).
- [x] 2.2 Actualizar `obtenerInformeFinalCurso` en `src/lib/services/final-report.ts` para descontar los días sin clase de `clasesEfectivasSugeridas` y excluir las ausencias registradas en esas fechas al calcular `inasC1`, `inasC2` y `porcentajeAsistencia` (respetando `clasesEfectivasManual`); verificar con tests en `src/lib/services/__tests__/final-report.test.ts` (`npm test`).
- [x] 2.3 Exponer las Server Actions `guardarDiaSinClaseAction` y `eliminarDiaSinClaseAction` en `src/app/actions.ts` con verificación de sesión y `revalidatePath` de ausencias e informe final; verificar compilación (`npx tsc --noEmit`).

## 3. UI de días sin clase en Ausencias (desktop y mobile)

- [x] 3.1 Actualizar `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` para: (a) hacer clickeable cada encabezado de fecha en desktop abriendo `CrudModal` para marcar sin clase (con motivo por defecto `Ausencia docente` y observación opcional), cambiar motivo o restaurar clase; (b) agregar el botón `Días sin clase` en la toolbar para gestionar fechas desde mobile y desktop; (c) bloquear visualmente con `—` las celdas en desktop y los chips en mobile de fechas sin clase, mostrando el motivo corto en el encabezado y descontando del contador de clases del cuatrimestre; verificar compilación (`npx tsc --noEmit`).

## 4. Pruebas E2E (desktop 1440px y mobile 390px) y verificación integral

- [x] 4.1 Agregar `e2e/dias-sin-clase.spec.ts` cubriendo en `desktop` (1440px) y `mobile` (390px): marcar una fecha con ausencia previa de un alumno como `"Ausencia docente"` (desde encabezado en desktop y botón `"Días sin clase"` en mobile), verificar reducción del contador de clases, celdas/chips bloqueados con `"—"`, exclusión en totales y descuento en `/cursos/[cursoId]/informe-final`, y restaurar la clase verificando que la ausencia previa reaparece; verificar con `npx playwright test e2e/dias-sin-clase.spec.ts`.
- [x] 4.2 Ejecutar `npm run build`, `npm test` y `npm run test:e2e` para confirmar cero regresiones en todo el proyecto.
