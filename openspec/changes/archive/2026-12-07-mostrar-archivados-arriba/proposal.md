# Proposal

## Why

En cursos con decenas de estudiantes activos, al pulsar **"Mostrar archivados"** en la solapa **Alumnos** (`/cursos/[cursoId]/alumnos`), el panel de archivados queda renderizado al final de toda la nómina activa y fuera del área visible, obligando al docente a desplazarse hacia abajo para notar que se abrió o para recuperar a un estudiante. Mostrar el bloque de alumnos archivados **arriba** de la lista de alumnos activos ofrece retroalimentación inmediata junto al botón presionado.

## What Changes

- Reubicar en la solapa **Alumnos** del curso (`src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx`) el panel desplegable de estudiantes archivados (`panel-alumnos-archivados`) para que se renderice **arriba** de la lista de estudiantes activos (`lista-alumnos-activos`) inmediatamente debajo de la barra superior y la leyenda explicativa cuando **"Mostrar archivados"** está activo.
- Mantener intactas todas las acciones del panel de archivados (**Recuperar**, **Eliminar** individual con confirmación y **Eliminar archivados** masivo con confirmación) y el orden alfabético interno de cada listado.
- Actualizar/ampliar la verificación E2E con Playwright para comprobar que el panel de archivados aparece por encima del listado de alumnos activos tanto en desktop (`1440×900`) como en mobile (`390×844`).

### Out of Scope

- Cambios en el esquema de base de datos (`prisma/schema.prisma`), migraciones o `prisma/seed.ts`.
- Modificaciones en el criterio de ordenamiento alfabético interno (`Apellido, Nombre`) o en la exclusión de archivados respecto de Asistencias, Calificaciones, Informe Final, PDF y Excel.

## Capabilities

### New Capabilities

- `archivar-estudiantes`: Incorpora el requisito de disposición visual superior del panel de estudiantes archivados por encima de la nómina activa al activar **"Mostrar archivados"** en `/cursos/[cursoId]/alumnos`.

### Modified Capabilities

*(Ninguna capacidad ya archivada en `openspec/specs/` requiere cambios.)*

## Impact

- **Interfaz**: `src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx`.
- **Base de datos y servicios**: Sin cambios en `prisma/` ni en `src/lib/services/`.
- **Pruebas**: Verificación geométrica/DOM de orden vertical (`panel-alumnos-archivados` arriba de `lista-alumnos-activos`) en `e2e/archivar-estudiantes.spec.ts` sobre viewports desktop (`1440×900`) y mobile (`390×844`).
