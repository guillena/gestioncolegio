# Proposal

## Why

Actualmente el campo **Año escolar** al crear o editar un curso es un cuadro de texto libre (ej. `"2do"`, `"3ro"` o `"3°"`), lo que provoca formatos mezclados en listados, PDF y planillas. Reemplazarlo por una lista desplegable cerrada con los valores **`1°` a `7°`** estandariza la nomenclatura de toda la escuela secundaria (incluyendo escuelas técnicas de 7 años) y agiliza la carga.

## What Changes

- Reemplazar el campo de texto **`Año escolar *`** en el modal de alta y edición de cursos (`src/app/cursos/CursosClient.tsx`) por un selector desplegable (`<select>`) con las 7 opciones exactas: **`1°`**, **`2°`**, **`3°`**, **`4°`**, **`5°`**, **`6°`** y **`7°`** (seleccionando `1°` por defecto al crear).
- Normalizar automáticamente valores heredados equivalentes (p. ej. `"2do"` → `"2°"`, `"3ro"` → `"3°"`) al abrir la edición de un curso preexistente para que quede preseleccionado el año correspondiente con `°`.
- Actualizar las pruebas E2E que interactúan con el campo **Año escolar** en el modal de cursos.

### Out of Scope

- Cambios en el campo **División** (continúa siendo texto libre, p. ej. `"A"`, `"1ra"`, `"2da"`).
- Migración destructiva sobre cursos históricos ya guardados en base de datos (`Curso.anioEscolar` sigue siendo `String`).

## Capabilities

### New Capabilities

*(Sin nuevas capacidades; se amplía `institutions-and-cycles`.)*

### Modified Capabilities

- `institutions-and-cycles`: Se agrega el requisito de que el campo **Año escolar** en alta y edición de cursos sea una lista seleccionable de `1°` a `7°`.

## Impact

- **Dominio**: constante `ANIOS_ESCOLARES` (`1°`..`7°`) y helper `normalizarAnioEscolar` en `src/lib/domain/materias-secundaria.ts` (o módulo de dominio de cursos) con pruebas unitarias en Vitest.
- **Interfaz**: `src/app/cursos/CursosClient.tsx` (`<select id="curso-anio">`).
- **Pruebas E2E**: `e2e/institutions-and-cycles.spec.ts` y `e2e/materias-secundaria.spec.ts` (desktop y mobile).
