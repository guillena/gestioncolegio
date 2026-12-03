# activities-and-grading Specification

## Purpose

Gestiona las actividades de evaluación dinámicas que el docente define año a año para cada NAP y el registro de calificaciones numéricas (`1..10`) por alumno, determinando automáticamente si cada actividad y cada NAP están aprobados (`>= 7`) o requieren intensificación (`< 7`).

## Requirements

### Requirement: Gestión de actividades de evaluación por NAP y año lectivo
El sistema SHALL permitir al docente crear, editar y eliminar actividades de evaluación asociadas a un NAP y a un año lectivo/curso específico (con descripción/nombre y tipo de actividad, como `"Podcast"`, `"Cortometraje"`, `"Trabajo práctico"`, `"Exposición oral"`, `"Debate"`), sin modificar las actividades de otros años lectivos para el mismo NAP.

#### Scenario: Creación de actividades dinámicas para un NAP en un año lectivo
- **WHEN** el docente crea para el `"NAP 1"` en el año lectivo `2026` las actividades `"Podcast"` y `"Trabajo práctico"`
- **THEN** el sistema vincula ambas actividades al `"NAP 1"` para el año lectivo `2026` y las habilita para calificar a los alumnos del curso

#### Scenario: Independencia de actividades entre años lectivos
- **WHEN** el docente crea para el mismo `"NAP 1"` en el año lectivo `2027` las actividades `"Cortometraje"` y `"Debate"`
- **THEN** el sistema conserva las actividades `"Podcast"` y `"Trabajo práctico"` en `2026` y muestra en `2027` únicamente `"Cortometraje"` y `"Debate"`

### Requirement: Registro de calificación numérica por alumno y actividad
El sistema SHALL permitir registrar y actualizar una calificación numérica entre `1` y `10` para cada combinación de alumno y actividad del curso.

#### Scenario: Carga de calificación válida
- **WHEN** el docente ingresa una nota `8` para el alumno `"Juan Pérez"` en la actividad `"Podcast"` del `"NAP 1"`
- **THEN** el sistema guarda la evaluación con nota `8` y marca el estado individual de esa actividad como `"Aprobado"`

#### Scenario: Rechazo de calificación fuera de escala
- **WHEN** el usuario intenta registrar una nota menor que `1` o mayor que `10`
- **THEN** el sistema rechaza la calificación e indica que la nota debe estar entre `1` y `10`

### Requirement: Cálculo automático de aprobación o intensificación del NAP por alumno
El sistema SHALL calcular automáticamente el estado de cada alumno en cada NAP a partir del promedio de sus calificaciones en las actividades del año lectivo asociadas a ese NAP: `"Aprobado"` cuando el promedio sea `>= 7`, `"Intensificar"` cuando el promedio sea `< 7`, y `"Sin evaluar"` cuando no existan actividades calificadas para ese NAP. Cada actividad individual SHALL clasificarse como `"Aprobado"` con nota `>= 7` e `"Intensificar"` con nota `< 7`.

#### Scenario: NAP aprobado con promedio mayor o igual a 7
- **WHEN** un alumno obtiene nota `8` en `"Podcast"` y nota `7` en `"Trabajo práctico"` dentro del `"NAP 1"`
- **THEN** el sistema calcula un promedio de `7.5` para el `"NAP 1"` y determina su estado como `"Aprobado"`

#### Scenario: NAP que requiere intensificación con promedio menor a 7
- **WHEN** un alumno obtiene nota `5` en `"Cortometraje"` (o un promedio de actividades del `"NAP 2"` igual a `5.0`)
- **THEN** el sistema determina el estado del `"NAP 2"` para ese alumno como `"Intensificar"` y lo destaca en el listado de alumnos que requieren intensificación
