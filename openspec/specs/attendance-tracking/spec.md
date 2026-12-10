# attendance-tracking Specification

## Purpose

Provee la toma rápida de asistencia/ausencias por curso y cuatrimestre mediante una grilla auto-generada según los días de cursada del curso y las fechas de C1/C2 del ciclo lectivo, restringida a los tres tipos de ausencia (`Ausente`, `Justificada`, `Tarde`) y con alta inmediata de alumnos compartidos con Calificaciones.

## Requirements

### Requirement: Generación automática de días de cursada por cuatrimestre
El sistema SHALL generar automáticamente las columnas de fechas de cursada de un curso dentro de un cuatrimestre (`C1` o `C2`) combinando los días de la semana configurados en los horarios del curso con el rango `fechaInicio..fechaFin` del cuatrimestre del ciclo lectivo.

#### Scenario: Generación de grilla de los martes de C1
- **WHEN** el docente abre la vista de Ausencias de un curso que se dicta los martes para el `1.º Cuatrimestre` (`01/03/2026` a `01/07/2026`)
- **THEN** el sistema muestra una grilla con los alumnos del curso en filas y únicamente las fechas correspondientes a los martes dentro de ese rango en columnas

### Requirement: Registro de ausencias en un clic con tres únicos tipos
El sistema SHALL admitir exclusivamente tres tipos de ausencia por alumno y fecha: `"AUSENTE"`, `"JUSTIFICADA"` y `"TARDE"` (ausencia de registro equivale a Presente), permitiendo cambiar el estado con un solo clic por celda y calculando totales por tipo en el cuatrimestre.

#### Scenario: Carga rápida en un clic de Ausente, Justificada y Tarde
- **WHEN** el docente hace clic en una celda vacía de la grilla de ausencias para un alumno y fecha de cursada
- **THEN** el sistema registra `"AUSENTE"` de inmediato, y los clics sucesivos ciclan a `"JUSTIFICADA"`, `"TARDE"` y nuevamente Presente (sin registro), actualizando los totales del alumno

#### Scenario: Rechazo de tipo de ausencia no permitido
- **WHEN** se intenta persistir un tipo de ausencia distinto de `"AUSENTE"`, `"JUSTIFICADA"` o `"TARDE"`
- **THEN** el sistema rechaza la operación por validación de dominio

### Requirement: Alta inmediata de alumnos desde Ausencias compartida con Calificaciones
El sistema SHALL permitir dar de alta un nuevo alumno (apellido y nombre) directamente desde la vista de Ausencias del curso cuando no figura en la nómina, dejándolo disponible automáticamente también en la vista de Calificaciones del mismo curso.

#### Scenario: Alumno agregado al tomar asistencia aparece en Calificaciones
- **WHEN** el docente agrega al alumno `"Gómez, Sofía"` desde la vista de Ausencias del curso
- **THEN** el alumno aparece de inmediato ordenado alfabéticamente en la grilla de Ausencias y queda disponible en la grilla de Calificaciones del curso

### Requirement: Marcado y restauración de días sin clase con motivo por curso y fecha
El sistema SHALL permitir marcar cualquier fecha de cursada de un curso como **día sin clase** indicando un motivo (`AUSENCIA_DOCENTE`, `FERIADO`, `PARO`, `JORNADA` u `OTRO`) y una observación breve opcional, así como modificar el motivo o restaurar la clase posteriormente.

#### Scenario: Marcar una fecha como ausencia docente en desktop
- **WHEN** el docente hace clic en el encabezado de una fecha de cursada en `/cursos/[cursoId]/ausencias` en desktop, selecciona el motivo `"Ausencia docente"` (valor por defecto) y confirma
- **THEN** el sistema persiste el día sin clase para ese curso y fecha, bloquea visualmente toda la columna con `"—"`, muestra el indicador corto del motivo en el encabezado y descuenta 1 clase del contador del cuatrimestre

#### Scenario: Gestionar días sin clase desde mobile
- **WHEN** el docente abre `/cursos/[cursoId]/ausencias` en mobile, presiona el botón `"Días sin clase"`, elige una fecha con motivo `"Feriado"` y confirma
- **THEN** el sistema guarda el día sin clase, descuenta 1 clase del contador del cuatrimestre y muestra el chip de esa fecha grisado y deshabilitado con `"—"` en las tarjetas de alumnos

#### Scenario: Restaurar una clase preserva ausencias previas de alumnos
- **WHEN** una fecha tenía una ausencia `"AUSENTE"` registrada para un alumno, el docente la marca como día sin clase (motivo `"Ausencia docente"`) y luego decide restaurar la clase
- **THEN** mientras la fecha está marcada sin clase la ausencia del alumno no suma en los totales del cuatrimestre ni permite edición en esa celda; al restaurar la clase, la ausencia previa vuelve a mostrarse y contabilizarse

#### Scenario: Rechazo de motivo de día sin clase no permitido
- **WHEN** se intenta registrar un día sin clase con un motivo distinto de `"AUSENCIA_DOCENTE"`, `"FERIADO"`, `"PARO"`, `"JORNADA"` u `"OTRO"`
- **THEN** el sistema rechaza la operación por validación de dominio

### Requirement: Nomenclatura "Asistencias" y ruta canónica `/cursos/[cursoId]/asistencias`
La aplicación SHALL mostrar la etiqueta **"Asistencias"** en todos los accesos y textos visibles de la sección de toma de asistencia (Inicio, pestañas del curso, listado de cursos, login y metadatos), servir dicha vista en la ruta canónica `/cursos/[cursoId]/asistencias`, y redirigir `/cursos/[cursoId]` y `/cursos/[cursoId]/ausencias` hacia `/cursos/[cursoId]/asistencias`.

#### Scenario: Navegación desde Inicio y desde la tarjeta de curso hacia Asistencias
- **WHEN** un docente autenticado hace clic en `"Asistencias"` desde `/` o hace clic en una tarjeta de curso en `/cursos`
- **THEN** la aplicación navega a `/cursos/[cursoId]/asistencias` y muestra activa la pestaña `"Asistencias"`

#### Scenario: Compatibilidad de ruta previa `/cursos/[cursoId]/ausencias`
- **WHEN** un usuario autenticado abre directamente la URL `/cursos/[cursoId]/ausencias`
- **THEN** el sistema redirige automáticamente a `/cursos/[cursoId]/asistencias` manteniendo la funcionalidad completa de la grilla

### Requirement: Descarga autenticada de planilla de Asistencias en PDF apaisado
El sistema SHALL proveer el endpoint `GET /api/cursos/[cursoId]/asistencias/pdf` que responda `401` sin sesión activa, `404` si el curso es ajeno o inexistente, `400` si el parámetro opcional `cuatrimestre` no es `1` ni `2`, y `200` con un archivo PDF en formato A4 apaisado que incluya ambos cuatrimestres por defecto (o el cuatrimestre indicado), encabezado institucional, alumnos activos, fechas de cursada, marcas `A`/`J`/`T`, días sin clase con motivo, totales y firma.

#### Scenario: Bloqueo de descarga PDF de asistencias sin sesión o sobre curso ajeno
- **WHEN** se solicita `GET /api/cursos/[cursoId]/asistencias/pdf` sin sesión activa o autenticándose con un usuario que no es propietario de ese curso
- **THEN** el sistema responde con código HTTP `401` cuando no hay sesión y `404` cuando el curso pertenece a otra cuenta o no existe

#### Scenario: Descarga exitosa del PDF completo de asistencias con ambos cuatrimestres
- **WHEN** el docente propietario solicita `GET /api/cursos/[cursoId]/asistencias/pdf` sin filtro de cuatrimestre
- **THEN** el sistema responde con HTTP `200`, `Content-Type: application/pdf` y `Content-Disposition: attachment` entregando un PDF válido con el nombre del curso y ciclo lectivo, secciones para `1.º Cuatrimestre` y `2.º Cuatrimestre`, únicamente alumnos activos, marcas `A`/`J`/`T`, días sin clase identificados con `"—"` y su motivo abreviado, totales `Aus.`, `Just.` y `Tar.` y espacio de firma docente

#### Scenario: Filtrado opcional por cuatrimestre y rechazo de parámetro inválido
- **WHEN** el docente solicita `GET /api/cursos/[cursoId]/asistencias/pdf?cuatrimestre=1` y luego se invoca con `?cuatrimestre=3`
- **THEN** la primera solicitud responde HTTP `200` generando únicamente la planilla del `1.º Cuatrimestre`, y la segunda responde HTTP `400` indicando parámetro de cuatrimestre inválido

#### Scenario: Paginación horizontal legible en cuatrimestres con numerosas fechas
- **WHEN** un cuatrimestre del curso posee más fechas de cursada de las que caben legiblemente en una sola tabla A4 apaisada (por ejemplo un curso con múltiples días de cursada por semana)
- **THEN** el PDF divide las columnas de fechas en bloques sucesivos repitiendo la columna de estudiantes y manteniendo legibles los encabezados `DD/MM` y los totales del cuatrimestre

### Requirement: Botón de descarga de PDF en la vista de Asistencias
La vista `/cursos/[cursoId]/asistencias` SHALL mostrar en su barra de herramientas un botón o enlace **"Descargar PDF"** visible tanto en desktop como en mobile que inicie la descarga directa de `/api/cursos/[cursoId]/asistencias/pdf`.

#### Scenario: Acceso al botón Descargar PDF desde Asistencias en desktop y mobile
- **WHEN** el docente abre `/cursos/[cursoId]/asistencias` en viewport desktop (`1440px`) o mobile (`390px`)
- **THEN** visualiza el enlace **"Descargar PDF"** apuntando a `/api/cursos/[cursoId]/asistencias/pdf` y al descargarlo obtiene un documento `.pdf` válido del curso
