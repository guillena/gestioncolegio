# curriculum-program Specification

## Purpose

Gestiona el programa curricular estable de cada combinación de año escolar y asignatura, estructurado en unidades y Núcleos de Aprendizajes Prioritarios (NAPs), manteniendo el programa desacoplado de los cuatrimestres y de las actividades anuales para permitir su reutilización año tras año.

## Requirements

### Requirement: Gestión de programa curricular por curso o asignatura
El sistema SHALL permitir asociar un programa curricular a un curso (o combinación de año escolar y asignatura) y reutilizar dicha estructura curricular de unidades y NAPs en nuevos años lectivos sin duplicar ni alterar las evaluaciones de años anteriores.

#### Scenario: Creación o vinculación de programa a un curso
- **WHEN** el usuario crea un programa curricular para un curso o selecciona un programa existente de la misma combinación de año escolar y asignatura
- **THEN** el curso queda vinculado al programa y dispone de todas sus unidades y NAPs para la planificación y evaluación del año lectivo

### Requirement: Gestión de unidades del programa sin acoplamiento cuatrimestral
El sistema SHALL permitir crear, editar, ordenar y eliminar unidades dentro de un programa curricular especificando únicamente su número de orden y nombre, sin exigir ni almacenar un cuatrimestre fijo en la entidad Unidad.

#### Scenario: Alta de unidad en un programa
- **WHEN** el usuario agrega una unidad con número `1` y nombre `"Textos audiovisuales y narrativa"` a un programa
- **THEN** el sistema guarda la unidad asociada al programa sin ningún atributo de cuatrimestre y la muestra ordenada por su número

### Requirement: Gestión de NAPs dentro de cada unidad
El sistema SHALL permitir registrar uno o varios Núcleos de Aprendizajes Prioritarios (NAP) dentro de cada unidad del programa, incluyendo código identificador y descripción del objetivo de aprendizaje.

#### Scenario: Creación de un NAP en una unidad
- **WHEN** el usuario registra un NAP con código `"NAP 1"` y descripción `"Comprender y analizar textos audiovisuales"` dentro de la Unidad 1
- **THEN** el sistema persiste el NAP vinculado a la Unidad 1 y lo incluye en la estructura curricular del programa

#### Scenario: Preservación del programa entre años lectivos
- **WHEN** finaliza un año lectivo o se abre un nuevo curso para el año lectivo siguiente con el mismo programa
- **THEN** las unidades y NAPs del programa permanecen intactos sin contener actividades ni calificaciones acopladas directamente a la definición del NAP
