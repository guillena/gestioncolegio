## ADDED Requirements

### Requirement: Card de Notificaciones en el Inicio
La pantalla de Inicio (`/`) SHALL mostrar debajo de los 4 accesos principales un card de **Notificaciones** que liste las alertas activas del docente con el nombre del alumno, el curso, el motivo y un enlace directo a la vista correspondiente (**Asistencias** o **Calificaciones**), además de un acceso directo a configurar las alertas en `/configuracion`. Cuando no existan alertas activas, el card MUST mostrar un mensaje claro indicando que no hay alertas pendientes.

#### Scenario: Visualización de alertas activas con acceso directo al curso
- **WHEN** un docente abre `/` y tiene alumnos que cumplen alguna regla de alerta activa
- **THEN** el card de **Notificaciones** muestra cada alerta indicando alumno, curso y cantidad detectada
- **AND** hacer clic en una alerta de ausencias navega a `/cursos/[cursoId]/asistencias` y en una de calificaciones navega a `/cursos/[cursoId]/calificaciones`

#### Scenario: Estado sin alertas pendientes
- **WHEN** ningún alumno cumple los umbrales configurados (o ambas alertas están desactivadas)
- **THEN** el card de **Notificaciones** informa claramente que no hay notificaciones pendientes

### Requirement: Alerta de ausencias consecutivas recientes
Cuando la alerta de ausencias esté activa, el sistema SHALL alertar sobre alumnos activos cuya racha actual de `AUSENTE` en las últimas clases efectivas hasta hoy sea mayor o igual al umbral configurado (por defecto `4`). Los días marcados como *Sin clase* MUST ignorarse sin sumar ni cortar la racha, mientras que `PRESENTE`, `JUSTIFICADA` o `TARDE` MUST cortarla.

#### Scenario: Alumno con 4 ausentes seguidos en las últimas clases efectivas
- **WHEN** un alumno activo tiene 4 registros `AUSENTE` consecutivos en las últimas 4 fechas efectivas de clase hasta hoy (incluso con un feriado o día sin clase intercalado) y el umbral configurado es `4`
- **THEN** aparece una notificación de ausencias consecutivas para ese alumno y curso en el Inicio

#### Scenario: Alumno cuya racha se interrumpe con una asistencia o justificación reciente
- **WHEN** un alumno tuvo 4 ausentes seguidos en semanas anteriores pero en la clase efectiva más reciente figura presente, tarde o justificada
- **THEN** no se muestra una alerta de ausencias consecutivas para ese alumno

#### Scenario: Alumno archivado excluido de notificaciones
- **WHEN** un alumno cumple el umbral de ausencias seguidas o calificaciones pendientes pero está marcado como archivado
- **THEN** no se genera ninguna notificación para ese alumno

### Requirement: Alerta de calificaciones pendientes
Cuando la alerta de calificaciones esté activa, el sistema SHALL detectar para cada curso del ciclo activo a todos los alumnos **no archivados** que tengan una cantidad mayor o igual al umbral mínimo configurado (por defecto `3`) de contenidos con `fecha <= hoy` sin calificación registrada. Los contenidos con fecha posterior a hoy SHALL NO contabilizarse como pendientes.

#### Scenario: Alumno con 3 o más contenidos dictados sin nota
- **WHEN** un curso tiene 3 contenidos con fecha menor o igual a hoy sin nota cargada para un alumno activo y el umbral configurado es `3`
- **THEN** aparece una notificación de calificaciones pendientes para ese alumno y curso en el Inicio

#### Scenario: Contenidos futuros no disparan alerta
- **WHEN** un curso tiene contenidos cargados con fecha posterior a hoy sin nota
- **THEN** esos contenidos futuros no se cuentan para la alerta de calificaciones pendientes

### Requirement: Configuración persistida de notificaciones por usuario
La pantalla de **Configuración** (`/configuracion`) SHALL incluir una sección **Notificaciones** donde el docente pueda activar o desactivar independientemente las alertas de ausencias seguidas y de calificaciones pendientes, y modificar el umbral mínimo entero (entre `1` y `30`) de cada una. Los cambios MUST persistirse por usuario y aplicarse inmediatamente al volver al Inicio (`/`).

#### Scenario: Cambio de umbrales y desactivación de una alerta desde Configuración
- **WHEN** el docente cambia el mínimo de ausentes seguidos o desactiva la alerta de calificaciones en `/configuracion` y guarda
- **THEN** las preferencias quedan guardadas en base de datos para su cuenta
- **AND** al volver a `/`, el card de **Notificaciones** recalcula las alertas respetando la nueva configuración
