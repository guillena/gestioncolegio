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
