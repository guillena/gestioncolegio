# Proposal

## Why

Actualmente es posible dar de alta colegios (`/colegios`) y ciclos lectivos (`/ciclos`), pero no editarlos si se cometió un error de tipeo en el nombre de una institución o si el calendario escolar ajusta las fechas de inicio o fin del `1.º` o `2.º Cuatrimestre`. Permitir la edición directa evita tener que recrear registros y asegura que las grillas de ausencias y la deducción de cuatrimestres en contenidos reflejen inmediatamente las fechas corregidas.

## What Changes

- **Edición de Colegios / Instituciones (`/colegios`)**:
  - Servicio `actualizarInstitucion(id, input)` y Server Action `actualizarInstitucionAction` validados con `institucionSchema`, manteniendo la unicidad del nombre.
  - Edición inline desde cada tarjeta en `/colegios` (botón **Editar**, input con valor actual, **Guardar** y **Cancelar**), reflejando el cambio en `/cursos` y encabezados de curso.
- **Edición de Ciclos Lectivos (`/ciclos`)**:
  - Servicio `actualizarCicloLectivo(id, input)` y Server Action `actualizarCicloLectivoAction` validados con `cicloLectivoSchema` (unicidad de año y validación de rangos `c1Inicio < c1Fin < c2Inicio < c2Fin`).
  - Edición inline desde cada tarjeta en `/ciclos` para modificar año y fechas de `C1` y `C2`, recalculando automáticamente las fechas de cursada en Ausencias y la clasificación C1/C2 de Contenidos.
- **Pruebas**:
  - Pruebas de integración en Vitest y pruebas E2E en Playwright (viewports desktop `1440×900` y mobile `390×844`).

## Out of Scope

- Eliminación de colegios o ciclos lectivos (ni borrado en cascada de sus cursos asociados).
- Edición de cursos, docentes o horarios de cursada (se abordarán en cambios separados si se requieren).
- Auditoría histórica de cambios de fechas de cuatrimestres.

## Capabilities

### New Capabilities
- `institutions-and-cycles`: Edición de nombre de colegios/instituciones y edición de año y rangos de fechas `C1`/`C2` de ciclos lectivos con validación de unicidad y consistencia de fechas.

### Modified Capabilities
<!-- No existen specs archivadas aún en openspec/specs/. -->

## Impact

- **Base de Datos**: Sin cambios en `prisma/schema.prisma` ni nuevas migraciones (se operan los modelos `Institucion` y `CicloLectivo` existentes).
- **Código y Tests**: `src/lib/services/institutions-and-cycles.ts`, `src/app/actions.ts`, `src/app/colegios/ColegiosClient.tsx`, `src/app/ciclos/CiclosClient.tsx`, pruebas Vitest y E2E en Playwright.
