# Proposal

## Why

Las vistas administrativas (`/colegios`, `/ciclos`, `/cursos`, `/docentes`) aún carecen de operaciones completas de edición y borrado (editar/eliminar cursos, editar/eliminar docentes y eliminar colegios o ciclos lectivos sin cursos), muestran el formulario de creación arriba tapando los ítems existentes y estilizan el botón **Calificaciones** de cada curso en azul sólido haciendo que parezca seleccionado frente a **Ausencias**. Completar el CRUD y ajustar la jerarquía visual mejora significativamente la agilidad diaria.

## What Changes

- **CRUD completo de Cursos (`/cursos`)**:
  - Edición inline de los detalles del curso (colegio, ciclo lectivo, año escolar, división, materia, docente y días/horarios de cursada) con validación de unicidad.
  - Eliminación de cursos (con confirmación) liberando sus registros asociados.
  - Igualación visual de los botones **Ausencias** y **Calificaciones** en cada tarjeta de curso (mismo estilo neutro con borde y hover azul, sin que ninguno parezca activo/marcado).
- **Eliminación segura de Colegios y Ciclos Lectivos (`/colegios` y `/ciclos`)**:
  - Permite eliminar un colegio o un ciclo lectivo cuando no tiene cursos asociados.
  - Si posee cursos asociados, bloquea el borrado informando claramente cuántos cursos lo referencian.
- **Edición y eliminación de Docentes (`/docentes`)**:
  - Edición inline de apellido, nombre, correo y legajo (manteniendo unicidad de correo).
  - Eliminación de docentes dejando sus cursos con `"Sin asignar"` (`onDelete: SetNull`).
- **Orden consistente de tarjetas en todas las pantallas**:
  - En `/colegios`, `/ciclos`, `/cursos` y `/docentes`, el listado de tarjetas existentes aparece **arriba** y la tarjeta de creación (**Nuevo colegio / Nuevo ciclo / Nuevo curso / Nuevo docente**) aparece **debajo** del listado.

## Out of Scope

- Borrado en cascada de colegios o ciclos lectivos que aún poseen cursos.
- Edición de alumnos o contenidos (se mantienen tal como están).
- Autenticación, roles o papelera de reciclaje (soft delete).

## Capabilities

### New Capabilities
- `institutions-and-cycles`: CRUD completo (edición y borrado seguro) para colegios, ciclos lectivos, cursos (incluyendo horarios) y docentes, junto con jerarquía visual consistente de tarjetas y acciones.

### Modified Capabilities
<!-- No existen specs archivadas aún en openspec/specs/. -->

## Impact

- **Base de Datos**: Sin cambios en `prisma/schema.prisma` ni nuevas migraciones (se aprovechan `onDelete: Restrict` en `Curso → Institucion/CicloLectivo`, `onDelete: SetNull` en `Curso → Docente` y `onDelete: Cascade` en hijos de `Curso`).
- **Código y Tests**: `src/lib/services/institutions-and-cycles.ts`, `src/app/actions.ts`, `src/app/{colegios,ciclos,cursos,docentes}/*Client.tsx`, pruebas Vitest y suites Playwright E2E (`1440×900` y `390×844`).
