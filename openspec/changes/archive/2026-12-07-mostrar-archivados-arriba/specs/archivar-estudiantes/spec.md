# archivar-estudiantes Specification

## Purpose

Proveer una sección dedicada de **Alumnos** dentro de cada curso para gestionar su nómina con archivado reversible sin pérdida de asistencias, calificaciones ni informe final, visualización opcional de estudiantes archivados en la parte superior de la vista, recuperación en un clic y eliminación definitiva individual o masiva habilitada únicamente sobre estudiantes archivados.

## ADDED Requirements

### Requirement: Ubicación superior del panel de alumnos archivados al desplegarse
Cuando el docente active **"Mostrar archivados"** en la sección **"Alumnos"** (`/cursos/[cursoId]/alumnos`), la aplicación SHALL mostrar el panel de estudiantes archivados **arriba** del listado de estudiantes activos (inmediatamente debajo de la barra superior y la leyenda explicativa), de modo que quede visible sin necesidad de desplazarse hasta el final de la nómina activa.

#### Scenario: Panel de alumnos archivados visible arriba de la lista de activos
- **WHEN** un curso tiene estudiantes activos y al menos un estudiante archivado, y el docente presiona `"Mostrar archivados"` en `/cursos/[cursoId]/alumnos`
- **THEN** el panel `"Alumnos archivados"` se renderiza visualmente por encima del listado de alumnos activos tanto en desktop como en mobile, conservando sus acciones `"Recuperar"`, `"Eliminar"` y `"Eliminar archivados"`

#### Scenario: Ocultamiento del panel superior al desactivar "Ocultar archivados"
- **WHEN** el panel `"Alumnos archivados"` está visible arriba de la lista de alumnos activos y el docente presiona `"Ocultar archivados"`
- **THEN** el panel superior desaparece de inmediato y permanece únicamente la lista de alumnos activos
