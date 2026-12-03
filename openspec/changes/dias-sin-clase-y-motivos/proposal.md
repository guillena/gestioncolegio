# Proposal

## Why

Actualmente todas las fechas generadas por el horario de cursada se computan como clases efectivas y asistencia potencial del alumno, incluso cuando la docente se ausenta o se suspende la clase por feriado, paro o jornada. Esto distorsiona el total de clases efectivas y el porcentaje de asistencia (`% ASIST`) en el Informe Final y obliga a corregir los números manualmente.

## What Changes

- **Registro de días sin clase por curso y fecha (`DiaSinClase`)**:
  - Incorporar el enum `MotivoSinClase` (`AUSENCIA_DOCENTE`, `FERIADO`, `PARO`, `JORNADA`, `OTRO`) y el modelo `DiaSinClase` (`cursoId`, `fecha`, `motivo`, `observacion?`) con restricción única `(cursoId, fecha)`.
  - Permitir marcar una fecha de cursada como *Sin clase* seleccionando el motivo (por defecto *Ausencia docente*) y una observación opcional, cambiar el motivo o restaurar la clase.
- **Comportamiento no destructivo en la grilla de Ausencias**:
  - En desktop, hacer clic en el encabezado de una fecha abre un modal compacto para marcar/editar/restaurar el día sin clase; la columna entera queda grisada/bloqueada con `—` y exhibe el motivo corto (`Doc.`, `Fer.`, `Paro`, `Jorn.`, `Otro`) con tooltip completo.
  - En mobile (y también desde desktop), agregar un botón `Días sin clase` en la barra superior para gestionar fechas del cuatrimestre; en las tarjetas de alumnos la fecha sin clase se muestra grisada con `—` y deshabilitada.
  - El contador de cada cuatrimestre descuenta automáticamente los días sin clase, y cualquier ausencia de alumno previamente cargada en esa fecha se conserva en base de datos pero se ignora en los totales mientras el día permanezca marcado sin clase.
- **Cálculo automático en Informe Final y PDF**:
  - Descontar los días sin clase de `clasesEfectivasSugeridas` y excluir las ausencias registradas en esas fechas al calcular `INAS 1/2 CUAT` y `% ASIST` (respetando la sobrescritura manual de `clasesEfectivas` si el docente la cargó).

## Out of Scope

- **Feriados globales a nivel colegio o ciclo lectivo**: El marcado es por curso y fecha; no se crea un calendario escolar compartido entre cursos.
- **Liquidación o reportes de inasistencias docentes**: No se generan reportes de presentismo del docente ni licencias.
- **Reprogramación de clases recuperatorias**: No se agregan fechas fuera del horario habitual del curso.

## Capabilities

### New Capabilities

<!-- Ninguna; se extienden dos capacidades existentes en openspec/specs/. -->

### Modified Capabilities

- `attendance-tracking`: Incorporar marcado y restauración de días sin clase con motivo por curso y fecha, bloqueo visual de la columna/chip y exclusión no destructiva de ausencias en los totales del cuatrimestre.
- `final-report`: Descontar los días sin clase de `clasesEfectivasSugeridas` y excluir sus ausencias del cálculo de `INAS 1/2 CUAT` y `% ASIST` en la vista y en el PDF.

## Impact

- **Base de datos**: `prisma/schema.prisma`, nueva migración Prisma y actualización/verificación de `prisma/seed.ts`.
- **Dominio, servicios y acciones**: `src/lib/validations/schemas.ts`, `src/lib/services/attendance-tracking.ts`, `src/lib/services/final-report.ts`, `src/app/actions.ts`.
- **UI**: `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` (usando `CrudModal.tsx`).
- **Pruebas**: Tests unitarios/integración en Vitest y escenarios E2E en Playwright (`desktop` 1440px y `mobile` 390px).
