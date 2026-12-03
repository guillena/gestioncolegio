# Proposal

## Why

El modelo previo exigía cargar un `Programa` separado antes de operar y carecía de gestión por colegio, ciclos lectivos con fechas de cuatrimestres, horarios de cursada y toma rápida de ausencias. Este rediseño alinea la aplicación al flujo real del docente: **Colegio → Ciclo Lectivo (C1 y C2 con fechas) → Curso (Año, División, Materia y Horarios)**, con dos módulos ágiles dentro de cada curso: **Ausencias** (grilla auto-generada de 1 clic) y **Calificaciones por Contenido** (notas en cuartos de punto `.00/.25/.50/.75` y redondeo exacto por cuatrimestre).

## What Changes

- **BREAKING — Eliminación de `Programa` como paso previo obligatorio**: se reemplaza la estructura `Programa → Curso` por `Colegio (Institucion) + CicloLectivo → Curso`.
- **Instituciones, Ciclos Lectivos y Cursos (`institutions-and-cycles`)**:
  - Gestión de colegios/instituciones.
  - Gestión de ciclos lectivos con fechas de inicio y fin para el `1.º Cuatrimestre (C1)` y `2.º Cuatrimestre (C2)` compartidas para todos los colegios de ese ciclo.
  - Gestión de cursos definidos por colegio, ciclo lectivo, año escolar + división (ej. `2do 2da`), materia (ej. `Geografía`) y días/horarios de cursada (ej. `Martes 15:15–17:15`).
- **Toma rápida de Ausencias (`attendance-tracking`)**:
  - Grilla `Alumno × Día de cursada` auto-generada para `C1` y `C2` según los horarios del curso y fechas del ciclo lectivo.
  - Tres únicos tipos de ausencia (`Ausente`, `Justificada`, `Tarde`) editables con 1 clic y alta inmediata de alumnos compartidos con Calificaciones.
- **Contenidos y Calificaciones (`contents-and-grading`)**:
  - Alta de contenidos por curso con nombre, fecha (deduce automáticamente C1/C2), unidad en números romanos (`I, II, III, IV` + agregar nuevas), tipo de actividad único (presets + agregar nuevos) y NAP con descripción (seleccionable/creable en el momento).
  - Carga de notas `1..10` en múltiplos de `0.25` (`.00`, `.25`, `.50`, `.75`), cálculo de promedio por cuatrimestre con regla exacta de redondeo (`<= .49` abajo, `>= .51` arriba, `= .50` arriba si todos los contenidos tienen nota / abajo si falta alguna nota) y estado (`>= 7` Aprobado, `< 7` No aprobado).

## Out of Scope

- Login, autenticación de usuarios, contraseñas y permisos por rol.
- Copiado automático de unidades o NAPs entre distintos años lectivos o colegios.
- Feriados nacionales automáticos o exportación a boletines oficiales en PDF.

## Capabilities

### New Capabilities
- `institutions-and-cycles`: Gestión de colegios/instituciones, ciclos lectivos con rangos de fechas C1/C2 y cursos con año escolar, división, materia y horarios de cursada.
- `attendance-tracking`: Grilla rápida de ausencias por cuatrimestre auto-generada por días de cursada con tipos `Ausente`, `Justificada` y `Tarde`, y alta rápida de alumnos.
- `contents-and-grading`: Gestión de contenidos por curso (fecha con deducción de cuatrimestre, unidad en romanos, tipo de actividad único y NAP), calificaciones con decimales `.00/.25/.50/.75` y cálculo de promedio redondeado y aprobación por cuatrimestre.

### Modified Capabilities
<!-- Reemplaza el flujo anterior de programas/planificación manual por la nueva estructura de colegios, ciclos, ausencias y contenidos. -->

## Impact

- **Base de Datos (Prisma / PostgreSQL)**: Migración de esquema (`Institucion`, `CicloLectivo`, `Curso`, `HorarioCursada`, `Alumno`, `Ausencia`, `Unidad`, `TipoActividad`, `Nap`, `Contenido`, `Calificacion`) y actualización de `prisma/seed.ts`.
- **Dominio, Servicios, UI y Tests**: Nuevas reglas puras de fechas/cuatrimestres/redondeo, vistas responsive (`Inter`, `tabular-nums`, `max-w-[1440px]`), pruebas Vitest y suites E2E en Playwright (`1440×900` y `390×844`).
