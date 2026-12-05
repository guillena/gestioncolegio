# Proposal

## Why

Actualmente al crear o editar un curso en `/cursos`, el docente debe tipear desde cero el nombre de la materia, lo que genera errores de tipeo o nombres inconsistentes (ej. `"Geografia"` sin tilde vs `"Geografía"`). Ofrecer un listado seleccionable y filtrable con las materias más comunes de la escuela secundaria en la República Argentina agiliza la carga y unifica la nomenclatura sin quitar flexibilidad para asignaturas específicas.

## What Changes

- Incorporar un catálogo curado con las materias troncales y orientadas más frecuentes del nivel secundario en la República Argentina (`src/lib/domain/materias-secundaria.ts`).
- Reemplazar el campo plano de texto **`Materia *`** en el modal de alta y edición de cursos (`src/app/cursos/CursosClient.tsx`) por un selector autocompletable (combobox) que:
  - Despliega y filtra las materias sugeridas a medida que el usuario escribe (ignorando mayúsculas y tildes).
  - Permite seleccionar con un clic cualquier materia del listado.
  - Permite ingresar libremente cualquier materia personalizada que no figure en el catálogo (p. ej. talleres técnicos o espacios curriculares específicos).

### Out of Scope

- Cambios en el esquema de base de datos (`Curso.materia` continúa almacenándose como `String`).
- Administración CRUD de un catálogo de materias por usuario o por colegio en base de datos.
- Sugerencias automáticas de contenidos o NAPs según la materia elegida.
- Exportación a Excel de cursos (resuelta en otra sesión).

## Capabilities

### New Capabilities

- `catalogo-materias-secundaria`: Catálogo de asignaturas comunes del nivel secundario argentino con selección rápida, búsqueda insensible a tildes y soporte de texto libre al crear o editar cursos.

### Modified Capabilities

*(Sin capacidades modificadas en `openspec/specs/`.)*

## Impact

- **Dominio**: nuevo módulo `src/lib/domain/materias-secundaria.ts` y pruebas unitarias en `src/lib/domain/__tests__/materias-secundaria.test.ts`.
- **Interfaz**: actualización del campo **`Materia *`** en `src/app/cursos/CursosClient.tsx` (alta y edición en modal).
- **Pruebas E2E**: nueva suite `e2e/materias-secundaria.spec.ts` verificando selección desde el catálogo, filtrado sin tildes y carga de materia personalizada en desktop (`1440×900`) y mobile (`390×844`).
