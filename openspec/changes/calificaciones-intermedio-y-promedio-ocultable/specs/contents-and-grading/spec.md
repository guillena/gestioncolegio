# contents-and-grading Spec Delta

## ADDED Requirements

### Requirement: Cálculo y edición manual de Calificación C1 y C2 por cuatrimestre
El sistema SHALL mostrar por cuatrimestre la columna `Calificación C1` o `Calificación C2`: sin notas ni edición manual muestra vacío; con al menos una nota cargada (contando contenidos vacíos como `0`), muestra la nota máxima si todos son `>= 7` o la mínima si alguno es `< 7`. El docente SHALL poder editarla manualmente (`1..10` en pasos de `0.25`), y editar o borrar cualquier nota del cuatrimestre SHALL recalcularla automáticamente.

#### Scenario: Todas las notas aprobadas asignan la nota máxima
- **WHEN** un cuatrimestre tiene 3 contenidos y el alumno posee notas `7.00`, `9.25` y `8.00`
- **THEN** la columna `Calificación C1` (o `Calificación C2`) muestra `9.25` en color azul

#### Scenario: Alguna nota desaprobada o contenido sin nota asigna la nota más baja
- **WHEN** un cuatrimestre tiene 3 contenidos y el alumno posee `8.00`, `9.00` y el tercer contenido sin nota cargada (o posee `8.00`, `5.50` y `9.00`)
- **THEN** la columna `Calificación C1` muestra `0` en rojo cuando falta un contenido (o `5.50` en verde cuando todas están cargadas y la menor es `5.50`)

#### Scenario: Alumno sin ninguna nota cargada ni edición manual muestra vacío
- **WHEN** un alumno no tiene ninguna nota registrada en los contenidos del cuatrimestre ni una calificación manual cargada
- **THEN** la columna `Calificación C1` (o `Calificación C2`) muestra `"—"` en estilo neutro

#### Scenario: Edición manual de Calificación y recálculo automático al modificar una nota
- **WHEN** el docente edita manualmente `Calificación C1` ingresando `6.00` y posteriormente modifica o elimina cualquiera de las notas de contenido de ese alumno en `C1`
- **THEN** al guardar la edición manual la columna muestra `6.00`, y tras editar la nota de contenido descarta el valor manual y vuelve a mostrar el cálculo automático según las notas del cuatrimestre

### Requirement: Columna Intermedio con valoración TED, TEP o TEA
El sistema SHALL mostrar en cada cuatrimestre una columna `Intermedio` calculada a partir del valor efectivo de `Calificación C1` o `Calificación C2`: `"TED"` en rojo cuando `0 <= calificación < 4`, `"TEP"` en verde cuando `4 <= calificación < 7`, `"TEA"` en azul cuando `7 <= calificación <= 10`, y `"—"` neutro cuando no exista calificación.

#### Scenario: Derivación automática de TED, TEP y TEA con su color correspondiente
- **WHEN** tres alumnos tienen en `Calificación C1` los valores `0` (o `3.50`), `6.00` y `8.50` respectivamente
- **THEN** la columna `Intermedio` muestra `"TED"` en rojo para el primero, `"TEP"` en verde para el segundo y `"TEA"` en azul para el tercero

#### Scenario: Actualización de Intermedio ante edición manual de Calificación
- **WHEN** el docente cambia manualmente `Calificación C2` de un alumno a `7.00`
- **THEN** la columna `Intermedio` del `2° Cuatrimestre` se actualiza a `"TEA"` en color azul

### Requirement: Columna Promedio exacto ocultable y orden de columnas por cuatrimestre
Por cada cuatrimestre, el sistema SHALL ordenar las columnas de resumen después de los contenidos como `Calificación C1/C2`, `Intermedio` y `Promedio`. La columna `Promedio` SHALL aparecer oculta por defecto con opción de mostrarla u ocultarla y SHALL exhibir únicamente el promedio exacto en dos decimales con su color por rango, dividiendo la suma de notas (vacíos como `0`) por el total de contenidos del cuatrimestre cuando exista al menos una nota cargada.

#### Scenario: Promedio oculto por defecto y visible mediante acción del usuario
- **WHEN** el docente ingresa a `/cursos/[cursoId]/calificaciones`
- **THEN** visualiza por cuatrimestre las columnas de contenidos seguidas de `Calificación C1` (o `Calificación C2`) e `Intermedio` con `Promedio` oculta, y al activar la opción de mostrar promedio aparece la columna `Promedio` a la derecha de `Intermedio`

#### Scenario: Cálculo del promedio exacto sobre el total de contenidos incluyendo vacíos como cero
- **WHEN** el docente muestra la columna `Promedio` en un cuatrimestre con 4 contenidos donde un alumno tiene notas `8.00` y `7.00` y 2 contenidos sin nota cargada
- **THEN** la celda `Promedio` muestra únicamente `3.75` en color rojo (resultado de `(8 + 7 + 0 + 0) / 4`), sin nota redondeada ni etiquetas adicionales

## MODIFIED Requirements

### Requirement: Codificación cromática de calificaciones por rango
En la vista de Calificaciones del curso (desktop y mobile), el sistema SHALL aplicar codificación cromática a cada nota de contenido, a `Calificación C1/C2`, a `Intermedio` (`TED`/`TEP`/`TEA`) y a `Promedio` según el valor numérico correspondiente: rojo para valores entre `0` inclusive y `4` no inclusive, verde para valores entre `4` inclusive y `7` no inclusive, azul para valores entre `7` inclusive y `10` inclusive, y estilo neutro cuando no exista calificación (`null`).

#### Scenario: Nota menor a 4 se visualiza en rojo
- **WHEN** un alumno registra una nota de contenido entre `1.00` y `3.75`, una `Calificación` entre `0` y `3.75` (con `Intermedio = "TED"`) o un `Promedio` menor a `4` en `/cursos/[cursoId]/calificaciones`
- **THEN** el sistema renderiza ese valor y `"TED"` con color semántico rojo tanto en la grilla desktop como en las tarjetas mobile

#### Scenario: Nota entre 4 inclusive y 7 no inclusive se visualiza en verde
- **WHEN** un alumno registra una nota entre `4.00` y `6.75`, una `Calificación` entre `4.00` y `6.75` (con `Intermedio = "TEP"`) o un `Promedio` como `5.67`
- **THEN** el sistema renderiza ese valor y `"TEP"` con color semántico verde en desktop y mobile

#### Scenario: Nota entre 7 inclusive y 10 inclusive se visualiza en azul
- **WHEN** un alumno registra una nota entre `7.00` y `10.00`, una `Calificación` entre `7.00` y `10.00` (con `Intermedio = "TEA"`) o un `Promedio` entre `7.00` y `10.00`
- **THEN** el sistema renderiza ese valor y `"TEA"` con color semántico azul en desktop y mobile

#### Scenario: Celda sin calificación conserva estilo neutro
- **WHEN** un contenido aún no posee nota cargada para un alumno o el alumno no tiene ninguna nota ni calificación manual en el cuatrimestre
- **THEN** las celdas vacías y el marcador `"—"` se muestran con estilo neutro sin aplicar rojo, verde ni azul

## REMOVED Requirements

### Requirement: Cálculo de promedio redondeado y aprobación por cuatrimestre
**Reason**: Reemplazado por la nueva columna `Calificación C1/C2` (regla de máxima/mínima con vacíos = `0` y edición manual invalidable), la columna `Intermedio` (`TED`/`TEP`/`TEA`) y la columna `Promedio` ocultable que solo exhibe el promedio exacto en dos decimales sobre el total de contenidos.
**Migration**: Utilizar `Calificación C1/C2` como calificación cuatrimestral efectiva e `Intermedio` para la valoración pedagógica cuatrimestral.
