# contents-and-grading Specification

## Purpose

Gestiona los contenidos evaluables de cada curso (con deducción automática de cuatrimestre por fecha, unidad en números romanos, tipo de actividad único y NAP con descripción), la carga de calificaciones en cuartos de punto (`.00`, `.25`, `.50`, `.75`) y el cálculo de promedio redondeado y aprobación por cuatrimestre.

## Requirements

### Requirement: Gestión de contenidos del curso con deducción automática de cuatrimestre
El sistema SHALL permitir crear contenidos dentro de un curso indicando `nombre`, `fecha` en que se vio, `1 Unidad` en números romanos (`I`, `II`, `III`, `IV` con opción de agregar nuevas como `V`, `VI`), `1 Tipo de actividad` único y `1 NAP` (con código y descripción), deduciendo automáticamente el cuatrimestre (`C1` o `C2`) a partir de la `fecha` y los rangos del `CicloLectivo`.

#### Scenario: Deducción automática de C1 o C2 según fecha del contenido
- **WHEN** el docente registra un contenido con fecha `15/05/2026` en un ciclo donde `C1` va del `01/03/2026` al `01/07/2026`
- **THEN** el sistema clasifica automáticamente el contenido dentro del `1.º Cuatrimestre (C1)` sin requerir selección manual de cuatrimestre

#### Scenario: Alta en el momento de nueva unidad romana, tipo de actividad único y NAP
- **WHEN** al crear un contenido el docente agrega la unidad `"V"`, crea el nuevo tipo de actividad único `"Proyecto grupal"` y registra un nuevo NAP con descripción `"Interpretar mapas temáticos"`
- **THEN** el sistema guarda las tres entidades asociadas (rechazando tipos de actividad duplicados) y vincula el contenido a ellas en el mismo flujo

#### Scenario: Alta de contenido directamente desde la grilla de calificaciones
- **WHEN** el docente presiona `"Agregar contenido"` dentro de la grilla de calificaciones del curso y carga nombre, fecha, unidad romana, tipo de actividad y NAP
- **THEN** el nuevo contenido se agrega de inmediato como una nueva columna evaluable en la grilla del cuatrimestre correspondiente, listo para cargar notas a cada alumno del curso

### Requirement: Calificaciones por alumno y contenido en múltiplos de 0.25
El sistema SHALL presentar una grilla `Alumno × Contenido` por curso (agrupada por cuatrimestre) que permita cargar y actualizar una calificación numérica entre `1.00` y `10.00` por cada combinación de alumno y contenido, aceptando únicamente decimales `.00`, `.25`, `.50` o `.75`.

#### Scenario: Carga de calificación válida con cuartos de punto
- **WHEN** el docente ingresa nota `7.25` o `8.75` para un alumno en un contenido
- **THEN** el sistema guarda la nota exacta y actualiza el promedio del cuatrimestre del alumno

#### Scenario: Rechazo de calificación con decimal no permitido o fuera de rango
- **WHEN** el docente intenta ingresar una nota como `7.30`, `6.10`, `0.50` o `10.25`
- **THEN** el sistema rechaza la calificación e informa que la nota debe estar entre `1` y `10` con decimales `.00`, `.25`, `.50` o `.75`

### Requirement: Cálculo de promedio redondeado y aprobación por cuatrimestre
El sistema SHALL calcular para cada alumno y cuatrimestre (`C1` / `C2`) el promedio de sus contenidos calificados aplicando la regla de redondeo escolar: decimal `<= .49` redondea hacia abajo, `>= .51` redondea hacia arriba, y `= .50` redondea hacia arriba si todos los contenidos del cuatrimestre tienen nota o hacia abajo si falta nota en alguno; nota final `>= 7` es `"Aprobado"` y `< 7` es `"No aprobado"`.

#### Scenario: Redondeo de .50 hacia arriba cuando todos los contenidos tienen nota
- **WHEN** un cuatrimestre tiene 2 contenidos y el alumno obtiene `6.00` y `7.00` (promedio `6.50` con todos los contenidos calificados)
- **THEN** el sistema redondea la nota final a `7` y determina el estado `"Aprobado"`

#### Scenario: Redondeo de .50 hacia abajo cuando falta nota en algún contenido
- **WHEN** un cuatrimestre tiene 3 contenidos y el alumno obtiene `6.00`, `7.00` y el tercero sin nota (promedio `6.50` incompleto)
- **THEN** el sistema redondea la nota final a `6` y determina el estado `"No aprobado"`

#### Scenario: Redondeo estándar para decimales <= .49 y >= .51
- **WHEN** un alumno tiene promedio `6.49` en un cuatrimestre y otro alumno tiene promedio `6.51`
- **THEN** el sistema redondea `6.49` a `6` (`"No aprobado"`) y `6.51` a `7` (`"Aprobado"`)
