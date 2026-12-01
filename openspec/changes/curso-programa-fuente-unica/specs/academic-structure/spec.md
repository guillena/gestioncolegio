# Spec Delta

## Purpose

Garantiza que el `Programa` curricular sea la única fuente de verdad de `Año escolar` y `Asignatura`, haciendo que cada `Curso` de un año lectivo se cree obligatoriamente a partir de un `Programa` existente sin duplicar ni permitir inconsistencias entre el año escolar/asignatura del curso y su programa.

## ADDED Requirements

### Requirement: Creación de curso derivada obligatoriamente de un Programa
El sistema SHALL exigir seleccionar un `Programa` curricular existente al crear un `Curso`, derivando automáticamente el `Año escolar` y la `Asignatura` desde dicho `Programa` sin solicitar ni almacenar esos dos campos de forma independiente en el `Curso`.

#### Scenario: Alta exitosa de curso seleccionando un programa
- **WHEN** el usuario crea un curso seleccionando un programa existente (ej. `"3.º Año — Comunicación Audiovisual"`), una división `"B"`, un año lectivo `2026` y un docente opcional
- **THEN** el sistema persiste el curso vinculado a ese programa y muestra su `Año escolar` y `Asignatura` derivados directamente del programa

#### Scenario: Rechazo de creación de curso sin programa
- **WHEN** el usuario intenta registrar un curso sin especificar un `Programa` válido
- **THEN** el sistema rechaza la operación e informa que debe seleccionar un programa curricular

#### Scenario: Prevención de curso duplicado para el mismo programa, división y año lectivo
- **WHEN** el usuario intenta crear un curso con la misma combinación de `programaId`, `division` y `anioLectivo` que ya existe
- **THEN** el sistema rechaza la operación e informa que el curso ya está registrado para ese año lectivo

### Requirement: Consistencia permanente entre Curso y Programa
El sistema SHALL impedir que un curso quede desvinculado de un programa o exhiba un `Año escolar` o `Asignatura` diferente al del programa asociado, manteniendo al `Programa` reutilizable entre múltiples años lectivos y divisiones.

#### Scenario: Reutilización de un programa en distintos años lectivos o divisiones
- **WHEN** el usuario crea un curso para el año lectivo `2026` (división `"A"`) y otro para `2027` (división `"A"`) seleccionando el mismo `Programa`
- **THEN** ambos cursos comparten el mismo `Año escolar`, `Asignatura`, unidades y NAPs del programa manteniendo independientes sus alumnos, planificaciones cuatrimestrales y actividades anuales
