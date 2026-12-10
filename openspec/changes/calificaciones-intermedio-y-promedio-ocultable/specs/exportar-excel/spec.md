# exportar-excel Spec Delta

## MODIFIED Requirements

### Requirement: Estructura de tres hojas con ambos cuatrimestres en la misma hoja
El libro Excel generado SHALL contener exactamente tres hojas: `"Informe Final"`, `"Asistencias"` y `"Calificaciones"`, consolidando tanto el 1.º como el 2.º cuatrimestre dentro de la misma hoja de `"Asistencias"` y dentro de la misma hoja de `"Calificaciones"`.

#### Scenario: Hoja Informe Final con metadatos y 16 columnas oficiales
- **WHEN** se abre la hoja `"Informe Final"` del archivo `.xlsx` descargado
- **THEN** contiene los metadatos del curso (institución, asignatura, docente, año/división, clases efectivas, ciclo y preceptor) y la tabla con las 16 columnas oficiales reflejando `Calificación C1/C2` y valoraciones `TED`/`TEP`/`TEA`, mostrando guiones en Diciembre/Febrero para alumnos aprobados en cursada

#### Scenario: Hoja Asistencias con C1 y C2 juntos horizontalmente sin repetir alumnos
- **WHEN** se abre la hoja `"Asistencias"` del archivo `.xlsx` descargado
- **THEN** presenta una única tabla donde cada estudiante aparece una sola vez en la columna `Alumno` (fija), seguida por las columnas y totales del `1.º Cuatrimestre` y a continuación a la derecha por las columnas y totales del `2.º Cuatrimestre`, con días sin clase marcados con `"—"` y motivo en el encabezado

#### Scenario: Hoja Calificaciones con C1 y C2 juntos horizontalmente sin repetir alumnos
- **WHEN** se abre la hoja `"Calificaciones"` del archivo `.xlsx` descargado
- **THEN** presenta una única tabla donde cada estudiante aparece una sola vez en la columna `Alumno` (fija), seguida por los contenidos, `Calificación C1`, `Intermedio C1` y `Promedio C1` del `1.º Cuatrimestre`, y a continuación a la derecha por los contenidos, `Calificación C2`, `Intermedio C2` y `Promedio C2` del `2.º Cuatrimestre`

### Requirement: Colores por rango en la hoja Calificaciones del Excel
En la hoja `"Calificaciones"` del archivo `.xlsx` exportado por curso, el sistema SHALL colorear el texto de las notas por contenido, `Calificación C1/C2`, `Intermedio C1/C2` (`TED`, `TEP`, `TEA`) y `Promedio C1/C2` aplicando rojo para valores entre `0` inclusive y `4` no inclusive (`TED`), verde para valores entre `4` inclusive y `7` no inclusive (`TEP`), y azul para valores entre `7` inclusive y `10` inclusive (`TEA`).

#### Scenario: Celdas de la hoja Calificaciones reflejan los tres tramos de color
- **WHEN** se exporta el archivo `.xlsx` de un curso que posee calificaciones y valoraciones en los tres rangos (por ejemplo `0` o `3.00` con `TED`, `5.50` con `TEP` y `8.00` con `TEA`)
- **THEN** la hoja `"Calificaciones"` aplica fuente roja a los valores `[0, 4)` y `"TED"`, fuente verde a los valores `[4, 7)` y `"TEP"`, y fuente azul a los valores `[7, 10]` y `"TEA"`
