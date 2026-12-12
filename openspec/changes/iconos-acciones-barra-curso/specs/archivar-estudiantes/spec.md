# archivar-estudiantes Spec Delta

## ADDED Requirements

### Requirement: Acciones de barra superior como iconos con tooltip en la sección Alumnos
En `/cursos/[cursoId]/alumnos`, las opciones de la barra superior para mostrar u ocultar alumnos archivados, importar alumnos desde planilla y agregar un nuevo alumno SHALL presentarse como botones compactos de solo icono sin etiqueta de texto visible en el botón, mostrando al posarse encima o recibir foco un tooltip visual descriptivo (`"Mostrar archivados (N)"` / `"Ocultar archivados (N)"`, `"Importar alumnos"` y `"Agregar alumno"`).

#### Scenario: Tooltip y ejecución de Mostrar archivados, Importar alumnos y Agregar alumno en Alumnos
- **WHEN** el docente ingresa a `/cursos/[cursoId]/alumnos`, posa el cursor sobre los iconos de mostrar archivados, importar alumnos y agregar alumno y hace clic en cada uno
- **THEN** cada botón se muestra solo con su icono, exhibe su tooltip descriptivo al posarse encima (actualizándose a `"Ocultar archivados (N)"` al desplegar el panel) y ejecuta su acción correspondiente

## MODIFIED Requirements

### Requirement: Visualización de archivados y recuperación en un clic
La sección **"Alumnos"** SHALL ofrecer un botón toggle de **solo icono** con nombre accesible y tooltip dinámico (**"Mostrar archivados (N)"** / **"Ocultar archivados (N)"**) que permita visualizar en la lista a los estudiantes archivados identificados como `"Archivado"`, y proveer en cada uno la acción **"Recuperar"** para restituirlo al estado activo con todo su historial intacto.

#### Scenario: Mostrar alumnos archivados y recuperar uno a estado activo
- **WHEN** el docente activa el botón icono `"Mostrar archivados"` en `/cursos/[cursoId]/alumnos` y presiona `"Recuperar"` sobre un estudiante archivado que tenía asistencias y calificaciones previas
- **THEN** el estudiante vuelve inmediatamente a la nómina activa y reaparece en `"Asistencias"`, `"Calificaciones"`, `"Informe Final"`, PDF y Excel con todas sus asistencias y calificaciones previas intactas
