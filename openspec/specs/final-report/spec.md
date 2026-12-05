# final-report Specification

## Purpose

Genera la vista consolidada y el archivo PDF descargable del **Informe Final** por curso con las 16 columnas oficiales, calculando automáticamente `TEA`/`TEP`, calificación final y definitiva, inasistencias (solo ausentes) y porcentaje de asistencia, y permitiendo editar los campos de cierre e instancias de intensificación.

## Requirements

### Requirement: Campos de soporte en Curso y Alumno para el Informe Final
El sistema SHALL permitir registrar y editar el nombre del `preceptor` (texto opcional) y las `clasesEfectivas` en cada curso (sugiriendo automáticamente la cantidad de clases generadas por sus horarios en C1 + C2 menos los días marcados como sin clase en esos cuatrimestres), así como cargar el `DNI` opcional al dar de alta alumnos.

#### Scenario: Edición de preceptor y clases efectivas en un curso
- **WHEN** el usuario carga `"Edith G."` como preceptor/a y ajusta `clasesEfectivas` en un curso
- **THEN** el sistema persiste ambos valores y los exhibe en el encabezado del Informe Final y en el cálculo de `% ASIST`

#### Scenario: Descuento automático de días sin clase en clases efectivas sugeridas y porcentaje de asistencia
- **WHEN** un curso tiene 36 fechas generadas en C1 + C2, 2 fechas marcadas como día sin clase (una con ausencia previa de un alumno) y no tiene sobrescritura manual de `clasesEfectivas`
- **THEN** el Informe Final y su PDF calculan `clasesEfectivasSugeridas = 34`, excluyen la ausencia registrada en el día sin clase de `INAS 1/2 CUAT` y calculan `% ASIST` sobre `34` clases efectivas

### Requirement: Cálculo automático de valoraciones, calificaciones e inasistencias del Informe Final
El sistema SHALL calcular para cada alumno: `1°` y `2° INF. INTERM` (`"TEA"` si aprobado `>= 7`, `"TEP"` si `< 7`), `CALIF. FINAL` como el promedio `(notaAprobadaC1 + notaC2) / 2` cuando ambos cuatrimestres están aprobados, `CALIF. DEF.` (desde `CALIF. FINAL` o `DICIEMBRE`/`FEBRERO` aprobados), `INAS 1/2 CUAT` contando únicamente `"AUSENTE"`, y `% ASIST`.

#### Scenario: Alumno aprueba 1.º cuatrimestre en intensificación y aprueba 2.º cuatrimestre
- **WHEN** un alumno tiene `1° CUATRIM = 6`, `INTEN 1° CUATRIM = 7` y `2° CUATRIM = 9`
- **THEN** el informe muestra `1° INF. INTERM = "TEP"`, `2° INF. INTERM = "TEA"`, `CALIF. FINAL = 8` y `CALIF. DEF. = 8`

#### Scenario: Inasistencias cuentan solo ausentes y excluyen justificadas y tardes
- **WHEN** un alumno acumula en C1 `2` registros `"AUSENTE"`, `1` `"JUSTIFICADA"` y `3` `"TARDE"`
- **THEN** el informe muestra `INAS 1 CUAT = 2` y descuenta únicamente las `2` ausentes del porcentaje de asistencia

### Requirement: Edición inline y resaltado visual en la vista de Informe Final
El sistema SHALL proveer la vista `/cursos/[cursoId]/informe-final` con edición inline de `INTEN 1° CUATRIM`, `DICIEMBRE`, `FEBRERO` (notas `1..10` en múltiplos de `0.25`), `TRAYECTORIA`, `OBSERVACIONES`, sobrescritura manual de `CALIF. FINAL`/`CALIF. DEF.` y fecha del informe, resaltando en rojo las notas `< 7` y mostrando un guion en `DICIEMBRE`/`FEBRERO` cuando el alumno ya tiene `CALIF. FINAL >= 7`.

#### Scenario: Carga de nota de intensificación y resaltado de desaprobadas
- **WHEN** el docente abre `/cursos/[cursoId]/informe-final` y carga `7` en `INTEN 1° CUATRIM` para un alumno que tenía `6` en `1° CUATRIM` y `9` en `2° CUATRIM`
- **THEN** el sistema guarda la nota, resalta el `6` en rojo, recalcula `CALIF. FINAL = 8` y muestra guion en `DICIEMBRE` y `FEBRERO`

### Requirement: Descarga directa del Informe Final en PDF apaisado
El sistema SHALL proveer un botón **Descargar PDF** que descargue un archivo `.pdf` válido en formato **A4 apaisado** con el encabezado institucional del curso, las 16 columnas oficiales, notas `< 7` en rojo, guiones en `DICIEMBRE`/`FEBRERO` para alumnos aprobados en cursada y espacio para firma del docente al pie.

#### Scenario: Descarga exitosa del archivo PDF del curso
- **WHEN** el docente solicita la descarga del PDF del Informe Final de un curso
- **THEN** el sistema responde con código HTTP `200`, `Content-Type: application/pdf` y un documento PDF descargable con el nombre del curso y ciclo lectivo
