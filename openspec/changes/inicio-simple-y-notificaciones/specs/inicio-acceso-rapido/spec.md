## REMOVED Requirements

### Requirement: Sección "Clases de hoy" según horarios de cursada del día actual
**Reason**: Se reemplaza el listado operativo denso de cursos en `/` por un Inicio minimalista de 4 accesos principales; la sección "Clases de hoy" pasa al selector de curso por tarea (`/asistencias`, `/calificaciones`, `/informe-final`).
**Migration**: Usar los selectores de curso en `/asistencias`, `/calificaciones` e `/informe-final` que destacan automáticamente las clases de hoy arriba.

### Requirement: Acceso rápido por curso filtrado por ciclo lectivo y colegio
**Reason**: El listado completo de cursos con filtros y múltiples botones por fila en `/` resulta complejo para usuarios que manejan pocos sistemas; se reemplaza por 4 tarjetas grandes en `/` y navegación simplificada por tarea.
**Migration**: Acceder a cada tarea desde los 4 botones del Inicio o el menú lateral simplificado, y administrar cursos/colegios/ciclos/docentes desde `/configuracion`.

### Requirement: Estado vacío para cuentas sin cursos configurados
**Reason**: En el nuevo Inicio minimalista siempre se muestran los 4 botones principales; el estado vacío de 0 cursos se presenta al ingresar a una tarea por curso (`/asistencias`, `/calificaciones`, `/informe-final`).
**Migration**: Al acceder a `/asistencias`, `/calificaciones` o `/informe-final` sin cursos creados, el sistema invita a crear el primer curso en `/cursos`.

## ADDED Requirements

### Requirement: Inicio minimalista con 4 accesos principales y menú lateral por tarea
La pantalla de Inicio (`/`) SHALL presentar únicamente **4 botones principales grandes** (**Asistencias**, **Calificaciones**, **Informe Final** y **Configuración**) junto con el card de **Notificaciones** debajo. El menú lateral (`AppShell`) SHALL mostrar las 5 secciones diarias (**Inicio**, **Asistencias**, **Calificaciones**, **Informe Final** y **Configuración**) resaltando el ítem activo tanto en las rutas puente como en sus subrutas.

#### Scenario: Navegación desde el Inicio simplificado hacia las 4 áreas principales
- **WHEN** un docente autenticado abre `/`
- **THEN** visualiza los 4 botones principales (**Asistencias**, **Calificaciones**, **Informe Final** y **Configuración**) sin tablas ni listados densos de cursos
- **AND** al hacer clic en **Configuración** navega a `/configuracion` donde encuentra accesos directos a **Cursos**, **Colegios**, **Ciclos Lectivos**, **Docentes** y **Notificaciones**

#### Scenario: Estado activo en el menú lateral simplificado
- **WHEN** el docente navega a `/cursos/[id]/asistencias`, `/cursos/[id]/calificaciones`, `/cursos/[id]/informe-final` o a las rutas administrativas (`/configuracion`, `/cursos`, `/colegios`, `/ciclos`, `/docentes`)
- **THEN** el menú lateral resalta el ítem correspondiente (**Asistencias**, **Calificaciones**, **Informe Final** o **Configuración**)

### Requirement: Selector guiado de curso por tarea destacando clases de hoy
Las rutas `/asistencias`, `/calificaciones` e `/informe-final` SHALL guiar al docente al curso correspondiente según la cantidad de cursos que tenga: redirección directa con 1 curso, selector con sección **"Clases de hoy"** arriba cuando tenga más de 1 curso, y estado vacío con enlace a `/cursos` cuando tenga 0 cursos.

#### Scenario: Visualización de cursos con clase hoy en el selector de tarea
- **WHEN** un docente autenticado con más de un curso ingresa a `/asistencias`, `/calificaciones` o `/informe-final` en un día con clases programadas
- **THEN** visualiza la sección **"Clases de hoy"** arriba ordenada por hora de inicio y debajo el resto de sus cursos
- **AND** al seleccionar un curso navega directamente a `/cursos/[id]/asistencias`, `/cursos/[id]/calificaciones` o `/cursos/[id]/informe-final`

#### Scenario: Redirección directa cuando el docente tiene un solo curso
- **WHEN** un docente autenticado con exactamente 1 curso ingresa a `/asistencias`, `/calificaciones` o `/informe-final`
- **THEN** el sistema lo redirige directamente a `/cursos/[id]/asistencias`, `/cursos/[id]/calificaciones` o `/cursos/[id]/informe-final`

#### Scenario: Estado vacío al seleccionar una tarea sin cursos creados
- **WHEN** un usuario autenticado con 0 cursos ingresa a `/asistencias`, `/calificaciones` o `/informe-final`
- **THEN** visualiza un estado vacío claro con un enlace directo hacia `/cursos` para crear su primer curso
