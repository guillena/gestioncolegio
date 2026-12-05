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

### Requirement: Codificación cromática de calificaciones por rango
En la vista de Calificaciones del curso (desktop y mobile), el sistema SHALL aplicar codificación cromática a cada nota de contenido, al promedio exacto y a la nota final redondeada del cuatrimestre según su valor numérico: rojo para valores mayores a 0 y menores a 4, verde para valores entre 4 inclusive y 7 no inclusive, azul para valores entre 7 inclusive y 10 inclusive, y estilo neutro cuando no exista calificación.

#### Scenario: Nota menor a 4 se visualiza en rojo
- **WHEN** un alumno registra una calificación entre `1.00` y `3.75` (por ejemplo `2.50` o `3.75`) o un promedio/nota final menor a `4` en `/cursos/[cursoId]/calificaciones`
- **THEN** el sistema renderiza ese valor numérico con color semántico rojo tanto en la grilla desktop como en las tarjetas mobile

#### Scenario: Nota entre 4 inclusive y 7 no inclusive se visualiza en verde
- **WHEN** un alumno registra una calificación entre `4.00` y `6.75` (por ejemplo `4.00` o `6.50`), un promedio exacto como `6.50` o una nota final `4`, `5` o `6`
- **THEN** el sistema renderiza ese valor numérico con color semántico verde en desktop y mobile, conservando el estado `"No aprobado"` mientras la nota final sea `< 7`

#### Scenario: Nota entre 7 inclusive y 10 inclusive se visualiza en azul
- **WHEN** un alumno registra una calificación entre `7.00` y `10.00` (por ejemplo `7.00`, `8.25` o `10.00`) o alcanza un promedio/nota final entre `7` y `10`
- **THEN** el sistema renderiza ese valor numérico con color semántico azul en desktop y mobile

#### Scenario: Celda sin calificación conserva estilo neutro
- **WHEN** un contenido aún no posee nota cargada para un alumno o el alumno tiene `0` contenidos evaluados en el cuatrimestre
- **THEN** la celda vacía y el marcador `"—"` se muestran con estilo neutro sin aplicar rojo, verde ni azul

### Requirement: Tipos de actividad por defecto disponibles en alta y edición de contenidos
El sistema SHALL garantizar que el selector de **Tipo de actividad** en los formularios de alta y edición de contenidos incluya siempre por defecto las opciones **Actividad de clase**, **TP individual**, **TP Grupal**, **Lección**, **Evaluación** y **Otros**, permitiendo además agregar nuevos tipos de actividad únicos en el momento.

#### Scenario: Los 6 tipos de actividad por defecto aparecen cargados en alta y edición
- **WHEN** un usuario abre el formulario de **Agregar contenido** o de **Editar contenido** dentro de la pestaña **Calificaciones** de un curso
- **THEN** el selector **Tipo de actividad** muestra cargadas las opciones **Actividad de clase**, **TP individual**, **TP Grupal**, **Lección**, **Evaluación** y **Otros**, dejando habilitado el botón **+ Nuevo tipo de actividad** para registrar opciones adicionales

#### Scenario: Alta de un tipo de actividad personalizado al crear o editar contenido
- **WHEN** un usuario está creando o editando un contenido, presiona **+ Nuevo tipo de actividad**, ingresa un nombre no duplicado y lo guarda
- **THEN** el nuevo tipo queda disponible y seleccionado en el formulario de contenido

### Requirement: Edición de contenidos existentes preservando calificaciones
El sistema SHALL permitir editar un contenido existente del curso desde la vista de **Calificaciones** (en desktop y mobile), actualizando su `nombre`, `fecha`, `unidad`, `tipo de actividad` y `NAP`, recalificando automáticamente su cuatrimestre (`C1` o `C2`) si cambia la `fecha` y conservando todas las notas ya registradas para ese contenido.

#### Scenario: Edición exitosa de nombre y tipo de actividad de un contenido con notas
- **WHEN** un usuario selecciona editar un contenido existente que ya posee notas cargadas, cambia su nombre y su **Tipo de actividad** (por ejemplo, a **TP Grupal**) y guarda los cambios
- **THEN** la grilla actualiza el encabezado y metadatos del contenido y mantiene intactas las notas y promedios de los alumnos
