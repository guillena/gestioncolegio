# importar-alumnos-excel Spec Delta

## MODIFIED Requirements

### Requirement: Acceso al modal de importación con aviso de curso único y plantilla de ejemplo
Las vistas de **Asistencias** (`/cursos/[cursoId]/asistencias`), **Calificaciones** (`/cursos/[cursoId]/calificaciones`) y **Alumnos** (`/cursos/[cursoId]/alumnos`) SHALL mostrar las acciones **"Importar alumnos"** y **"Agregar alumno"** en la barra superior como botones de solo icono con nombre accesible y tooltip visual descriptivo al posarse encima o recibir foco; al accionar **"Importar alumnos"** SHALL abrirse un modal con aviso de que la hoja debe contener alumnos de **un solo curso**, un selector de archivo `.xlsx` y un enlace para descargar una plantilla `.xlsx` de ejemplo.

#### Scenario: Apertura del modal de importación en Asistencias y Calificaciones
- **WHEN** un docente autenticado posa el cursor sobre el icono **"Importar alumnos"** en `/cursos/[cursoId]/asistencias` o `/cursos/[cursoId]/calificaciones` y hace clic en él
- **THEN** visualiza el tooltip `"Importar alumnos"` al posarse sobre el icono y al pulsarlo se abre el modal mostrando el aviso de curso único, el control para cargar un archivo `.xlsx` y el enlace para descargar la plantilla de ejemplo

#### Scenario: Botones de solo icono con tooltip para Importar alumnos y Agregar alumno en Calificaciones
- **WHEN** el docente abre `/cursos/[cursoId]/calificaciones` y posa el cursor sobre los iconos de importar alumnos y agregar alumno
- **THEN** ambos controles se renderizan únicamente con su icono sin texto visible interno y muestran sus respectivos tooltips `"Importar alumnos"` y `"Agregar alumno"`
