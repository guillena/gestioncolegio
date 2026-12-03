# academic-structure Specification

## Purpose

Gestiona la estructura académica institucional: años lectivos, cursos (definidos por año escolar, asignatura y año lectivo), docentes responsables y matrícula de alumnos asociados a cada curso.

## Requirements

### Requirement: Gestión de cursos por año lectivo
El sistema SHALL permitir registrar y consultar cursos compuestos por un año escolar (ej. "1.º Año", "2.º Año"), una asignatura (ej. "Lengua y Literatura", "Comunicación Audiovisual"), un año lectivo (ej. `2026`) y un docente asignado opcional.

#### Scenario: Creación exitosa de un curso
- **WHEN** el usuario registra un curso indicando año escolar, asignatura y año lectivo válidos
- **THEN** el sistema persiste el curso y lo lista dentro del año lectivo correspondiente

#### Scenario: Prevención de curso duplicado en el mismo año lectivo
- **WHEN** el usuario intenta crear un curso con la misma combinación de año escolar, asignatura y año lectivo (y división, si aplica) que ya existe
- **THEN** el sistema rechaza la operación e informa que el curso ya está registrado para ese año lectivo

### Requirement: Gestión de docentes
El sistema SHALL permitir dar de alta, editar y listar docentes con su nombre, apellido y correo o legajo institucional, y vincularlos como responsables de uno o más cursos.

#### Scenario: Asignación de docente a un curso
- **WHEN** el usuario selecciona un docente existente y lo asocia a un curso
- **THEN** el curso queda vinculado al docente y aparece en el listado de cursos a cargo de dicho docente

### Requirement: Gestión de alumnos por curso
El sistema SHALL permitir registrar alumnos (con apellido, nombre y documento/identificador opcional) y asociarlos a un curso de un año lectivo para habilitar su seguimiento y evaluación en los NAPs del programa.

#### Scenario: Alta de alumno en un curso
- **WHEN** el usuario registra un alumno con apellido y nombre en un curso determinado
- **THEN** el alumno queda matriculado en el curso y disponible en la nómina de evaluación de todas las actividades del curso

#### Scenario: Listado ordenado de alumnos del curso
- **WHEN** el docente consulta la nómina de alumnos de un curso
- **THEN** el sistema devuelve los alumnos del curso ordenados alfabéticamente por apellido y nombre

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
