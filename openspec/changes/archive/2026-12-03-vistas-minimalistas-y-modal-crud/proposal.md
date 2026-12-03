# Proposal

## Why

Actualmente las vistas principales del menú (`Colegios`, `Ciclos Lectivos`, `Cursos` y `Docentes`) muestran siempre visible una tarjeta de creación debajo del listado y renderizan cards extensas con información secundaria y botones con texto, lo que sobrecarga visualmente la pantalla. Rediseñar estas 4 vistas hacia un patrón minimalista con alta/edición en modal centrado mejora la legibilidad, reduce el ruido visual y unifica la experiencia en toda la aplicación.

## What Changes

- **Ocultar formulario de alta al iniciar + Modal CRUD reutilizable**:
  - Eliminar la tarjeta fija de creación (`create-card`) al pie de `/colegios`, `/ciclos`, `/cursos` y `/docentes`.
  - Incorporar un botón principal en la cabecera superior derecha de cada vista (`Nuevo colegio`, `Nuevo ciclo`, `Nuevo curso`, `Nuevo docente`) que abre un modal centrado para el alta.
  - Utilizar el mismo modal centrado al presionar el ícono de editar en cualquier card, evitando formularios inline que deforman el listado.
  - Mostrar un estado vacío claro con botón para abrir el modal de alta cuando una vista no tenga registros.
- **Cards minimalistas con acciones solo-ícono**:
  - Reemplazar los botones con texto `Editar` / `Eliminar` por botones de solo ícono (lápiz y tacho con `aria-label` y `title`) en la esquina superior derecha de cada card, manteniendo una confirmación compacta antes de eliminar.
  - **Docentes**: mostrar únicamente `Apellido, Nombre` (correo y legajo se gestionan dentro del modal de edición).
  - **Colegios**: mostrar únicamente el nombre del colegio.
  - **Ciclos Lectivos**: mostrar `Ciclo {Año}` y una línea compacta con los rangos de fechas de `C1` y `C2`.
  - **Cursos**: card clickeable que navega directamente a `/cursos/[id]` (donde `CursoHeader` ya provee las pestañas *Ausencias*, *Calificaciones* e *Informe Final*), mostrando solo `{Año} {División} — {Materia}` y `{Colegio} · Ciclo {Año}`.

## Out of Scope

- **Vistas internas de curso**: No se modifican las grillas ni el `CursoHeader` dentro de `/cursos/[cursoId]/ausencias`, `/calificaciones` ni `/informe-final`.
- **Pantalla de Inicio (`/`) y Mi Cuenta (`/cuenta`)**: No forman parte de este rediseño CRUD.
- **Lógica de dominio, Server Actions y base de datos**: No se cambian `prisma/schema.prisma`, migraciones, validaciones ni reglas de negocio (como el bloqueo de borrado de colegios/ciclos con cursos asociados).

## Capabilities

### New Capabilities

- `vistas-crud-minimalistas`: Patrón visual minimalista para las vistas CRUD del menú (`Colegios`, `Ciclos Lectivos`, `Cursos` y `Docentes`) con cards de información mínima, acciones solo-ícono (editar/eliminar), cards de cursos clickeables y alta/edición en modal centrado disparado desde el encabezado.

### Modified Capabilities

<!-- Sin capacidades previas registradas en openspec/specs/. -->

## Impact

- **Nuevo componente compartido**: `src/components/CrudModal.tsx` (modal accesible con cierre por `Esc`, backdrop y botón `X`).
- **Vistas cliente**: `src/app/docentes/DocentesClient.tsx`, `src/app/colegios/ColegiosClient.tsx`, `src/app/ciclos/CiclosClient.tsx`, `src/app/cursos/CursosClient.tsx`.
- **Pruebas E2E**: Actualización de `e2e/institutions-and-cycles.spec.ts` (y pruebas relacionadas si interactúan con formularios de alta/edición en esas vistas) en desktop (`1440px`) y mobile (`390px`).
