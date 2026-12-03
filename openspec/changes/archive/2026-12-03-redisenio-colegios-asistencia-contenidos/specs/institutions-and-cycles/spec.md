# Spec Delta

## Purpose

Gestiona los colegios/instituciones, los ciclos lectivos con fechas de inicio y fin de cada cuatrimestre (`C1` y `C2`) y los cursos identificados por colegio, ciclo lectivo, año escolar, división, materia y días/horarios de cursada.

## ADDED Requirements

### Requirement: Gestión de colegios o instituciones
El sistema SHALL permitir registrar, editar y listar colegios o instituciones educativas para organizar todos los cursos por institución.

#### Scenario: Alta de un colegio
- **WHEN** el usuario registra una institución con nombre `"EES N.º 12"`
- **THEN** el sistema persiste la institución y la ofrece al crear o filtrar cursos

### Requirement: Gestión de ciclos lectivos con fechas de cuatrimestres
El sistema SHALL permitir registrar ciclos lectivos (por año, ej. `2026`) definiendo `fechaInicio` y `fechaFin` para el `1.º Cuatrimestre (C1)` y para el `2.º Cuatrimestre (C2)`, compartidos por todos los colegios dentro de ese ciclo lectivo y configurables por año.

#### Scenario: Creación de ciclo lectivo con rangos C1 y C2 válidos
- **WHEN** el usuario crea el ciclo lectivo `2026` con `C1` del `01/03/2026` al `01/07/2026` y `C2` del `01/08/2026` al `01/12/2026`
- **THEN** el sistema guarda el ciclo lectivo con ambos rangos y los utiliza automáticamente para ausencias y contenidos de sus cursos

#### Scenario: Rechazo de fechas de cuatrimestre inválidas
- **WHEN** el usuario intenta guardar un cuatrimestre donde la fecha de inicio es posterior o igual a la fecha de fin, o donde `C1` y `C2` se superponen
- **THEN** el sistema rechaza el guardado e informa el error de rango de fechas

### Requirement: Gestión de cursos con año escolar, división, materia y horarios de cursada
El sistema SHALL permitir crear cursos vinculados a un `Colegio` y a un `CicloLectivo` indicando `año escolar` (ej. `"2do"`), `división` (ej. `"2da"`), `materia` (ej. `"Geografía"`) y uno o más bloques de `días y horarios de cursada` (ej. `"Martes 15:15 a 17:15"`), sin exigir un programa previo.

#### Scenario: Alta de curso con horarios de cursada
- **WHEN** el usuario crea el curso `"2do"` `"2da"` de `"Geografía"` en `"EES N.º 12"` para el ciclo `2026` con horario `Martes 15:15 a 17:15`
- **THEN** el sistema guarda el curso con su horario y habilita sus dos secciones principales: **Ausencias** y **Calificaciones**

#### Scenario: Prevención de curso duplicado en el mismo colegio y ciclo lectivo
- **WHEN** el usuario intenta crear un curso con la misma combinación de colegio, ciclo lectivo, año escolar, división y materia
- **THEN** el sistema rechaza la operación e informa que el curso ya existe para ese colegio y ciclo lectivo
