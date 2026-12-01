# Spec Delta

## Purpose

Gestiona la estructura académica institucional: años lectivos, cursos (definidos por año escolar, asignatura y año lectivo), docentes responsables y matrícula de alumnos asociados a cada curso.

## ADDED Requirements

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
