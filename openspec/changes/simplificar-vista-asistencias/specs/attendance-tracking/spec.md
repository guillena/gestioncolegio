# attendance-tracking Spec Delta

## ADDED Requirements

### Requirement: Vista resumida por defecto de las últimas 4 fechas del cuatrimestre con opción de ver todas
En `/cursos/[cursoId]/asistencias` (desktop y mobile), el sistema SHALL mostrar por defecto únicamente las últimas 4 fechas calendario de cursada del cuatrimestre hasta la fecha actual (`<= hoy`), incluyendo días sin clase, o las primeras 4 fechas del cuatrimestre si aún no hay fechas `<= hoy`. El usuario SHALL poder alternar con un botón para ver y modificar todas las fechas del cuatrimestre.

#### Scenario: Muestra por defecto las últimas 4 fechas hasta hoy incluyendo días sin clase
- **WHEN** el docente abre `/cursos/[cursoId]/asistencias` en un cuatrimestre que posee 18 fechas de cursada y al menos 4 fechas menores o iguales a la fecha actual (incluyendo una marcada como día sin clase)
- **THEN** la grilla desktop y las tarjetas mobile muestran únicamente esas últimas 4 fechas calendario hasta hoy (incluida la fecha sin clase con `"—"`) ocultando el resto

#### Scenario: Cuatrimestre futuro sin fechas hasta hoy muestra las primeras 4 fechas
- **WHEN** el docente visualiza un cuatrimestre cuyas fechas de cursada son todas posteriores a la fecha actual (`0` fechas `<= hoy`)
- **THEN** el sistema muestra por defecto las primeras 4 fechas de ese cuatrimestre

#### Scenario: Despliegue y edición de todas las fechas del cuatrimestre
- **WHEN** el docente activa la opción para ver todas las fechas en `/cursos/[cursoId]/asistencias`
- **THEN** el sistema despliega la totalidad de las fechas de cursada del cuatrimestre permitiendo registrar o modificar asistencias y días sin clase en cualquiera de ellas, y ofrece volver a la vista resumida de 4 fechas

### Requirement: Columna e indicador de conteo simplificado solo a Ausentes del cuatrimestre
En `/cursos/[cursoId]/asistencias` (desktop y mobile), la columna o indicador de resumen por alumno SHALL mostrar únicamente la suma total de inasistencias de tipo `"AUSENTE"` acumuladas en todo el cuatrimestre (excluyendo días sin clase), omitiendo de la vista el conteo de `"JUSTIFICADA"` y `"TARDE"`.

#### Scenario: Muestra solo la suma total de ausentes del cuatrimestre incluso en vista de 4 fechas
- **WHEN** un alumno registra en el cuatrimestre `2` `"AUSENTE"` (una de ellas en una fecha anterior a las últimas 4 visibles), `1` `"JUSTIFICADA"` y `3` `"TARDE"`
- **THEN** la columna `Ausentes` en desktop y el resumen de la tarjeta en mobile muestran únicamente `2` (sin mostrar los conteos de justificadas ni tardes), mientras que las exportaciones PDF y Excel conservan la planilla completa

## MODIFIED Requirements

### Requirement: Registro de ausencias en un clic con tres únicos tipos
El sistema SHALL admitir exclusivamente tres tipos de ausencia por alumno y fecha: `"AUSENTE"`, `"JUSTIFICADA"` y `"TARDE"` (ausencia de registro equivale a Presente), permitiendo cambiar el estado con un solo clic por celda, actualizando en la vista de Asistencias la suma cuatrimestral de ausentes del alumno y conservando los totales por tipo para reportes y exportaciones.

#### Scenario: Carga rápida en un clic de Ausente, Justificada y Tarde
- **WHEN** el docente hace clic en una celda vacía de la grilla de asistencias para un alumno y fecha de cursada
- **THEN** el sistema registra `"AUSENTE"` de inmediato incrementando la suma de ausentes del alumno, y los clics sucesivos ciclan a `"JUSTIFICADA"`, `"TARDE"` y nuevamente Presente (sin registro), descontando la ausencia cuando deja de ser `"AUSENTE"`

#### Scenario: Rechazo de tipo de ausencia no permitido
- **WHEN** se intenta persistir un tipo de ausencia distinto de `"AUSENTE"`, `"JUSTIFICADA"` o `"TARDE"`
- **THEN** el sistema rechaza la operación por validación de dominio
