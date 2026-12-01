# Proposal

## Why

Actualmente tanto `Programa` como `Curso` almacenan `anioEscolar` y `asignatura` de forma independiente, lo que duplica la carga de datos y permite inconsistencias (por ejemplo, asignar un programa de `2.º Año` a un curso de `3.º Año`). Convertir al `Programa` en la única fuente de verdad de `Año escolar + Asignatura` elimina la duplicación y garantiza consistencia curricular en todos los cursos.

## What Changes

- **BREAKING — `Curso` hereda `Año escolar` y `Asignatura` del `Programa`**:
  - Se eliminan los campos redundantes `anioEscolar` y `asignatura` del modelo `Curso` en la base de datos.
  - La relación `programaId` en `Curso` pasa a ser obligatoria (`NOT NULL`).
  - La unicidad de un curso pasa a ser `(programaId, division, anioLectivo)`.
- **Formulario y vistas de Cursos**:
  - Al dar de alta un curso en `/cursos`, el usuario selecciona un **Programa curricular** existente (que ya define Año escolar y Asignatura), la **División**, el **Año lectivo** y el **Docente** opcional.
  - Si no existen programas cargados, la UI guía directamente hacia `/programas` para crear uno primero.
  - En `/cursos/[cursoId]` y encabezados de curso, el Año escolar y la Asignatura se muestran siempre derivados del `Programa` vinculado.
- **Migración, seed y pruebas**:
  - Migración Prisma para migrar/limpiar cursos existentes y aplicar `programaId` obligatorio.
  - Actualización de `prisma/seed.ts`, pruebas de integración (`Vitest`) y pruebas E2E (`Playwright` en desktop `1440px` y mobile `390px`).

## Out of Scope

- Edición de `Año escolar` o `Asignatura` a nivel individual de un curso (siempre se gestionan desde el `Programa`).
- Clonación automática de programas o versionado histórico de programas entre ciclos lectivos.
- Autenticación, login o control de roles.

## Capabilities

### New Capabilities
- `academic-structure`: Gestión de cursos derivados obligatoriamente de un programa curricular (`Programa → Curso`) como única fuente de verdad de año escolar y asignatura.

### Modified Capabilities
<!-- Las specs principales aún no fueron archivadas en openspec/specs/; este delta define el contrato actualizado de academic-structure. -->

## Impact

- **Base de Datos (Prisma / PostgreSQL)**: Nueva migración sobre la tabla `Curso` (elimina `anioEscolar` y `asignatura`, exige `programaId` obligatorio y actualiza el índice único) y actualización de `prisma/seed.ts`.
- **Servicios y Validación**: `src/lib/validations/schemas.ts`, `src/lib/services/academic-structure.ts` y `src/app/actions.ts`.
- **UI y Tests**: `/cursos`, `/cursos/[cursoId]`, `CursoHeader`, `src/lib/services/__tests__/*.test.ts` y `e2e/*.spec.ts`.
