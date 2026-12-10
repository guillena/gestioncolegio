# archivar-estudiantes Specification

## Purpose

Proveer una sección dedicada de **Alumnos** dentro de cada curso para gestionar su nómina con archivado reversible sin pérdida de asistencias, calificaciones ni informe final, visualización opcional de estudiantes archivados, recuperación en un clic y eliminación definitiva individual o masiva habilitada únicamente sobre estudiantes archivados.

## Requirements

### Requirement: Sección dedicada "Alumnos" en el curso con explicación breve del archivado
La aplicación SHALL incorporar la pestaña **"Alumnos"** (`/cursos/[cursoId]/alumnos`) en la navegación del curso y el acceso rápido **"Alumnos"** en las tarjetas de Inicio (`/`), exhibiendo la lista alfabética de estudiantes activos del curso (con alta manual, importación desde Excel y edición de apellido, nombre y DNI) junto con un texto breve visible que explique qué es un alumno archivado.

#### Scenario: Acceso a la sección Alumnos y lectura de la explicación breve
- **WHEN** un docente autenticado ingresa a `/cursos/[cursoId]/alumnos` desde la pestaña `"Alumnos"` del curso o desde el acceso rápido en Inicio (`/`)
- **THEN** el sistema muestra la nómina de estudiantes activos ordenada alfabéticamente y una nota breve informando que los alumnos archivados se ocultan de asistencias, calificaciones e informes sin perder su historial y pueden recuperarse en cualquier momento

#### Scenario: Ausencia de botón de eliminación directa sobre alumnos activos
- **WHEN** el docente visualiza la lista de estudiantes activos en `/cursos/[cursoId]/alumnos`
- **THEN** cada alumno activo ofrece la acción `"Archivar"` (y edición de datos), sin exponer ninguna acción de eliminación definitiva directa

### Requirement: Archivado de estudiantes preservando historial y exclusión de vistas activas e informes
El sistema SHALL permitir archivar cualquier estudiante activo de un curso, ocultándolo por defecto de la lista de alumnos, de las grillas de **Asistencias** y **Calificaciones**, del **Informe Final**, del **PDF oficial** y del **Excel descargable**, mientras conserva intactos en la base de datos todos sus registros de asistencias, calificaciones e informe final.

#### Scenario: Alumno archivado desaparece de Asistencias, Calificaciones e Informe Final sin perder datos
- **WHEN** un estudiante activo con inasistencias y calificaciones registradas es archivado por el docente desde `/cursos/[cursoId]/alumnos`
- **THEN** el estudiante deja de mostrarse en la lista activa de `"Alumnos"`, en `"Asistencias"`, en `"Calificaciones"`, en `"Informe Final"` y en las exportaciones PDF y Excel del curso

#### Scenario: Detección de duplicado archivado al importar alumnos desde Excel
- **WHEN** el docente previsualiza una importación de alumnos desde Excel que incluye un estudiante cuyo DNI o combinación Apellido+Nombre coincide con un alumno archivado del mismo curso
- **THEN** el sistema lo marca como duplicado existente (indicando que ya figura archivado en el curso) y lo desmarca por defecto para evitar crear un legajo duplicado

### Requirement: Visualización de archivados y recuperación en un clic
La sección **"Alumnos"** SHALL ofrecer un botón toggle (**"Mostrar archivados"** / **"Ocultar archivados"** con la cantidad de archivados) que permita visualizar en la lista a los estudiantes archivados identificados como `"Archivado"`, y proveer en cada uno la acción **"Recuperar"** para restituirlo al estado activo con todo su historial intacto.

#### Scenario: Mostrar alumnos archivados y recuperar uno a estado activo
- **WHEN** el docente activa el botón `"Mostrar archivados"` en `/cursos/[cursoId]/alumnos` y presiona `"Recuperar"` sobre un estudiante archivado que tenía asistencias y calificaciones previas
- **THEN** el estudiante vuelve inmediatamente a la nómina activa y reaparece en `"Asistencias"`, `"Calificaciones"`, `"Informe Final"`, PDF y Excel con todas sus asistencias y calificaciones previas intactas

### Requirement: Eliminación definitiva individual y masiva exclusiva para alumnos archivados
El sistema SHALL permitir eliminar definitivamente estudiantes **únicamente cuando se encuentren en estado archivado** y tras una confirmación explícita del usuario, ofreciendo tanto la eliminación **individual** de un alumno archivado como la acción **masiva** (**"Eliminar archivados"**) para borrar todos los alumnos archivados del curso, y rechazando en el servidor cualquier intento de eliminación definitiva sobre un alumno activo.

#### Scenario: Eliminación definitiva individual de un alumno archivado con confirmación
- **WHEN** el docente activa `"Mostrar archivados"`, hace clic en `"Eliminar"` sobre un estudiante archivado y confirma la advertencia de borrado definitivo
- **THEN** el estudiante archivado y todos sus registros asociados se eliminan permanentemente del curso

#### Scenario: Eliminación definitiva masiva de todos los alumnos archivados del curso
- **WHEN** un curso tiene uno o más estudiantes archivados, el docente activa `"Mostrar archivados"`, pulsa `"Eliminar archivados"` y confirma la operación definitiva
- **THEN** el sistema elimina permanentemente todos los estudiantes archivados de ese curso dejando intactos a todos los estudiantes activos

#### Scenario: Rechazo en servidor al intentar eliminar definitivamente un alumno activo
- **WHEN** se invoca la operación de eliminación definitiva sobre el identificador de un alumno que no está archivado
- **THEN** el sistema rechaza la operación con un error de validación de dominio sin borrar al estudiante

### Requirement: Aislamiento multi-tenant de operaciones sobre alumnos archivados
El sistema MUST verificar que el curso y el estudiante pertenezcan a una institución de la cuenta autenticada antes de listar, archivar, recuperar o eliminar estudiantes archivados.

#### Scenario: Intento de acceso a la sección Alumnos de un curso ajeno
- **WHEN** un usuario autenticado intenta abrir `/cursos/[cursoId]/alumnos` o ejecutar acciones de archivado, recuperación o eliminación sobre un curso perteneciente a otra cuenta
- **THEN** la aplicación responde con `404` (o rechaza la acción sin modificar datos) y no expone ningún estudiante del curso ajeno

### Requirement: Ubicación superior del panel de alumnos archivados al desplegarse
Cuando el docente active **"Mostrar archivados"** en la sección **"Alumnos"** (`/cursos/[cursoId]/alumnos`), la aplicación SHALL mostrar el panel de estudiantes archivados **arriba** del listado de estudiantes activos (inmediatamente debajo de la barra superior y la leyenda explicativa), de modo que quede visible sin necesidad de desplazarse hasta el final de la nómina activa.

#### Scenario: Panel de alumnos archivados visible arriba de la lista de activos
- **WHEN** un curso tiene estudiantes activos y al menos un estudiante archivado, y el docente presiona `"Mostrar archivados"` en `/cursos/[cursoId]/alumnos`
- **THEN** el panel `"Alumnos archivados"` se renderiza visualmente por encima del listado de alumnos activos tanto en desktop como en mobile, conservando sus acciones `"Recuperar"`, `"Eliminar"` y `"Eliminar archivados"`

#### Scenario: Ocultamiento del panel superior al desactivar "Ocultar archivados"
- **WHEN** el panel `"Alumnos archivados"` está visible arriba de la lista de alumnos activos y el docente presiona `"Ocultar archivados"`
- **THEN** el panel superior desaparece de inmediato y permanece únicamente la lista de alumnos activos
