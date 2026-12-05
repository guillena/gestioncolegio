# exportar-excel Specification

## Purpose

Permitir a los docentes descargar un archivo Excel (`.xlsx`) consolidado por curso que incluya en tres hojas el Informe Final, las Asistencias de ambos cuatrimestres y las Calificaciones de ambos cuatrimestres, protegido por autenticación y aislamiento por usuario.

## Requirements

### Requirement: Descarga autenticada del libro Excel `.xlsx` de un curso
El sistema SHALL proveer el endpoint `GET /api/cursos/[cursoId]/excel` que responda `401` si no existe sesión activa, `404` si el curso no pertenece al usuario autenticado, y `200` con `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` y `Content-Disposition: attachment` con un archivo `.xlsx` válido cuando el usuario está autorizado.

#### Scenario: Bloqueo de descarga Excel sin sesión activa
- **WHEN** se solicita `GET /api/cursos/[cursoId]/excel` sin cookie de sesión válida
- **THEN** el sistema responde con código HTTP `401`

#### Scenario: Descarga exitosa de archivo Excel válido por el propietario del curso
- **WHEN** el docente autenticado solicita `GET /api/cursos/[cursoId]/excel` para un curso de su cuenta
- **THEN** el sistema responde con HTTP `200`, `Content-Type` de planilla `.xlsx` y un libro descargable cuyo nombre incluye el curso y el ciclo lectivo

### Requirement: Estructura de tres hojas con ambos cuatrimestres en la misma hoja
El libro Excel generado SHALL contener exactamente tres hojas: `"Informe Final"`, `"Asistencias"` y `"Calificaciones"`, consolidando tanto el 1.º como el 2.º cuatrimestre dentro de la misma hoja de `"Asistencias"` y dentro de la misma hoja de `"Calificaciones"`.

#### Scenario: Hoja Informe Final con metadatos y 16 columnas oficiales
- **WHEN** se abre la hoja `"Informe Final"` del archivo `.xlsx` descargado
- **THEN** contiene los metadatos del curso (institución, asignatura, docente, año/división, clases efectivas, ciclo y preceptor) y la tabla con las 16 columnas oficiales, mostrando guiones en Diciembre/Febrero para alumnos aprobados en cursada

#### Scenario: Hoja Asistencias con C1 y C2 juntos horizontalmente sin repetir alumnos
- **WHEN** se abre la hoja `"Asistencias"` del archivo `.xlsx` descargado
- **THEN** presenta una única tabla donde cada estudiante aparece una sola vez en la columna `Alumno` (fija), seguida por las columnas y totales del `1.º Cuatrimestre` y a continuación a la derecha por las columnas y totales del `2.º Cuatrimestre`, con días sin clase marcados con `"—"` y motivo en el encabezado

#### Scenario: Hoja Calificaciones con C1 y C2 juntos horizontalmente sin repetir alumnos
- **WHEN** se abre la hoja `"Calificaciones"` del archivo `.xlsx` descargado
- **THEN** presenta una única tabla donde cada estudiante aparece una sola vez en la columna `Alumno` (fija), seguida por los contenidos, promedio, nota final y estado del `1.º Cuatrimestre` y a continuación a la derecha por los del `2.º Cuatrimestre`

### Requirement: Botón "Descargar Excel" accesible desde la cabecera del curso
La interfaz del curso (`CursoHeader`) SHALL mostrar un botón o enlace **"Descargar Excel"** visible en desktop y mobile desde cualquiera de las tres pestañas del curso (*Asistencias*, *Calificaciones* e *Informe Final*) que inicie la descarga directa de `/api/cursos/[cursoId]/excel`.

#### Scenario: Acceso al botón Descargar Excel desde las pestañas del curso
- **WHEN** el docente abre `/cursos/[cursoId]/asistencias`, `/cursos/[cursoId]/calificaciones` o `/cursos/[cursoId]/informe-final` en desktop o mobile
- **THEN** visualiza el enlace **"Descargar Excel"** apuntando a `/api/cursos/[cursoId]/excel` y al presionarlo obtiene el archivo `.xlsx` del curso

### Requirement: Colores por rango en la hoja Calificaciones del Excel
En la hoja `"Calificaciones"` del archivo `.xlsx` exportado por curso, el sistema SHALL colorear el texto de las notas por contenido, el promedio exacto y la nota final de ambos cuatrimestres aplicando rojo para valores mayores a 0 y menores a 4, verde para valores entre 4 inclusive y 7 no inclusive, y azul para valores entre 7 inclusive y 10 inclusive.

#### Scenario: Celdas de la hoja Calificaciones reflejan los tres tramos de color
- **WHEN** se exporta el archivo `.xlsx` de un curso que posee calificaciones en los tres rangos (por ejemplo `3.00`, `5.50` y `8.00`)
- **THEN** la hoja `"Calificaciones"` aplica fuente roja a los valores entre `0` y `4` no inclusive, fuente verde a los valores entre `4` inclusive y `7` no inclusive, y fuente azul a los valores entre `7` inclusive y `10` inclusive
