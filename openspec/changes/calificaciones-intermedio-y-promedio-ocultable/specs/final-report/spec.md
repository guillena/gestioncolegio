# final-report Spec Delta

## MODIFIED Requirements

### Requirement: Cálculo automático de valoraciones, calificaciones e inasistencias del Informe Final
El sistema SHALL calcular para cada alumno en el Informe Final (web y PDF): `1° CUATRIM` y `2° CUATRIM` tomando el valor efectivo de `Calificación C1` y `Calificación C2` (incluyendo ediciones manuales vigentes o el cálculo automático por máxima/mínima con vacíos como `0`), `1°` y `2° INF. INTERM` (`"TED"` si `0 <= nota < 4`, `"TEP"` si `4 <= nota < 7`, `"TEA"` si `7 <= nota <= 10`, o vacío si no hay calificación), `CALIF. FINAL` como `(notaAprobadaC1 + notaC2) / 2` cuando ambos cuatrimestres están aprobados (`>= 7`), `CALIF. DEF.` (desde `CALIF. FINAL` o `DICIEMBRE`/`FEBRERO` aprobados), `INAS 1/2 CUAT` contando únicamente `"AUSENTE"`, y `% ASIST`.

#### Scenario: Alumno aprueba 1.º cuatrimestre en intensificación y aprueba 2.º cuatrimestre
- **WHEN** un alumno tiene `Calificación C1 = 6` (`1° CUATRIM = 6`), `INTEN 1° CUATRIM = 7` y `Calificación C2 = 9` (`2° CUATRIM = 9`)
- **THEN** el informe muestra `1° INF. INTERM = "TEP"`, `2° INF. INTERM = "TEA"`, `CALIF. FINAL = 8` y `CALIF. DEF. = 8`

#### Scenario: Alumno con calificación menor a 4 o contenido vacío refleja TED en el Informe Final
- **WHEN** un alumno tiene en `C1` una `Calificación C1` menor a `4` (por ejemplo `3` o `0` por tener contenidos aún sin nota junto a notas cargadas)
- **THEN** el Informe Final y su PDF muestran ese valor en `1° CUATRIM` y `"TED"` en `1° INF. INTERM`

#### Scenario: Inasistencias cuentan solo ausentes y excluyen justificadas y tardes
- **WHEN** un alumno acumula en C1 `2` registros `"AUSENTE"`, `1` `"JUSTIFICADA"` y `3` `"TARDE"`
- **THEN** el informe muestra `INAS 1 CUAT = 2` y descuenta únicamente las `2` ausentes del porcentaje de asistencia
