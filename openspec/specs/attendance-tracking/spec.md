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
