## ADDED Requirements

### Requirement: Acceso a Trayectoria en Inicio y Configuración como icono con tooltip junto al título
En la pantalla de Inicio (`/`), el sistema SHALL presentar como los 4 botones principales a **Asistencias**, **Calificaciones**, **Trayectoria** e **Informe Final**, y ubicar el acceso a **Configuración** como un botón de solo icono de rueda a la altura del título principal con tooltip **`"Configuración"`**. El menú lateral (`AppShell`) SHALL incluir también el ítem **Trayectoria**.

#### Scenario: Visualización del botón Trayectoria y rueda de Configuración con tooltip en Inicio
- **WHEN** un docente autenticado abre `/`
- **THEN** visualiza las 4 tarjetas principales **Asistencias**, **Calificaciones**, **Trayectoria** e **Informe Final**
- **AND** a la altura del título visualiza el botón icono de rueda que al posar el cursor o recibir foco muestra el tooltip **`"Configuración"`** y al accionarlo navega a `/configuracion`

### Requirement: Buscador de alumnos para consultar Trayectoria desde el Inicio
Al ingresar a `/trayectoria`, el sistema SHALL mostrar un buscador de alumnos activos de los cursos del docente que permita filtrar instantáneamente por apellido, nombre o DNI (además de ciclo lectivo y colegio), mostrando en cada resultado el apellido y nombre del alumno junto con su curso, año lectivo y colegio, y navegando al seleccionarlo a su vista de Trayectoria.

#### Scenario: Búsqueda de un alumno por apellido o nombre en `/trayectoria`
- **WHEN** el docente ingresa a `/trayectoria` y escribe parte del apellido, nombre o DNI de un alumno activo
- **THEN** la lista filtra instantáneamente los alumnos coincidentes mostrando `Apellido, Nombre`, `Curso`, `Ciclo` y `Colegio`
- **AND** al hacer clic sobre el alumno navega a `/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria`

### Requirement: Acceso directo a la Trayectoria desde la lista de alumnos del curso
En la pestaña **Alumnos** de un curso (`/cursos/[cursoId]/alumnos`), cada fila de alumno activo SHALL incluir una acción directa **"Trayectoria"** que navegue a `/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria`.

#### Scenario: Ingreso a Trayectoria desde la nómina del curso
- **WHEN** el docente abre `/cursos/[cursoId]/alumnos` y hace clic en **"Trayectoria"** en la fila de un alumno activo
- **THEN** navega directamente a `/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria` mostrando el resumen de ese alumno

### Requirement: Ficha de Trayectoria por cuatrimestre con encabezado y detalle de Adeuda, Desaprobó y Aprobado
La vista `/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria` SHALL mostrar en el encabezado el apellido y nombre del alumno, curso, año lectivo y colegio, y debajo el detalle de `1.º Cuatrimestre` y `2.º Cuatrimestre`. En cada cuatrimestre SHALL exhibir su resumen y clasificar todos sus contenidos en **Adeuda** (sin nota), **Desaprobó** (`< 7`) y **Aprobado** (`>= 7`), mostrando nombre, unidad, tipo de actividad, fecha y nota.

#### Scenario: Clasificación de contenidos adeudados, desaprobados y aprobados por cuatrimestre
- **WHEN** un alumno tiene en un cuatrimestre un contenido sin nota (incluso con fecha futura), uno con nota `5.50` y otro con nota `8.00`
- **THEN** la vista de Trayectoria muestra en el encabezado el nombre del alumno, curso, año lectivo y colegio
- **AND** dentro de ese cuatrimestre lista el contenido sin nota bajo **Adeuda**, el de `5.50` bajo **Desaprobó** y el de `8.00` bajo **Aprobado**, cada uno con su unidad, tipo de actividad y fecha

### Requirement: Descarga de Trayectoria del alumno en PDF
La vista de Trayectoria SHALL incluir un botón o enlace **"Descargar PDF"** que invoque `GET /api/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/pdf`. Dicho endpoint SHALL responder `401` sin sesión activa, `404` si el alumno o curso no pertenece al docente autenticado, y `200` con un archivo `application/pdf` A4 que contenga el encabezado del alumno (apellido y nombre, curso, año lectivo y colegio) y el detalle por cuatrimestre de contenidos que adeuda, desaprobó y aprobó.

#### Scenario: Descarga autenticada y bloqueo sobre alumno ajeno
- **WHEN** el docente propietario descarga `GET /api/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/pdf`
- **THEN** recibe HTTP `200` con `Content-Type: application/pdf` y un documento PDF válido con la trayectoria del alumno
- **AND** si otro usuario intenta descargar ese mismo endpoint recibe HTTP `404`
