## MODIFIED Requirements

### Requirement: Cálculo automático de valoraciones, calificaciones e inasistencias del Informe Final
El sistema SHALL calcular para cada alumno: `1°` y `2° INF. INTERM`, `CALIF. FINAL` como `"CI"` cuando `INTEN 1° CUATRIM` sea `"CI"` o como el promedio exacto en dos decimales entre el 1.º y el 2.º cuatrimestre cuando ambos tengan nota numérica, `CALIF. DEF.` (desde `CALIF. FINAL >= 7` o `DICIEMBRE`/`FEBRERO` aprobados), `INAS 1/2 CUAT` contando solo `"AUSENTE"` y `% ASIST`.

#### Scenario: Alumno aprueba 1.º cuatrimestre en intensificación y aprueba 2.º cuatrimestre
- **WHEN** un alumno tiene `1° CUATRIM = 6`, `INTEN 1° CUATRIM = 7` y `2° CUATRIM = 9`
- **THEN** el informe muestra `1° INF. INTERM = "TEP"`, `2° INF. INTERM = "TEA"`, `CALIF. FINAL = 8,00` (promedio exacto en dos decimales) y `CALIF. DEF. = 8`

#### Scenario: Alumno continúa intensificando el 1.º cuatrimestre con CI
- **WHEN** un alumno tiene `INTEN 1° CUATRIM = "CI"` (incluso si posee nota cargada en `1° CUATRIM` y `2° CUATRIM`)
- **THEN** `CALIF. FINAL` adopta automáticamente el valor `"CI"`, el alumno no se marca como aprobado en cursada y las columnas `DICIEMBRE` y `FEBRERO` permanecen habilitadas

#### Scenario: Promedio exacto en dos decimales de 1.º y 2.º cuatrimestre sin CI
- **WHEN** un alumno no tiene `"CI"` en `INTEN 1° CUATRIM` y registra `1° CUATRIM = 7.25` y `2° CUATRIM = 8`
- **THEN** `CALIF. FINAL` se calcula y formatea con dos decimales exactos (`7,63`)

#### Scenario: Inasistencias cuentan solo ausentes y excluyen justificadas y tardes
- **WHEN** un alumno acumula en C1 `2` registros `"AUSENTE"`, `1` `"JUSTIFICADA"` y `3` `"TARDE"`
- **THEN** el informe muestra `INAS 1 CUAT = 2` y descuenta únicamente las `2` ausentes del porcentaje de asistencia

### Requirement: Edición inline y resaltado visual en la vista de Informe Final
El sistema SHALL proveer `/cursos/[cursoId]/informe-final` con edición inline de `INTEN 1° CUATRIM` admitiendo `"CI"` (Continúa Intensificando) o una nota de `1` a `10` en múltiplos de `0.25` con los colores de Calificaciones (`< 4` rojo, `4 a < 7` verde, `7 a 10` azul), además de `DICIEMBRE`, `FEBRERO`, `TRAYECTORIA`, `OBSERVACIONES` y sobrescrituras manuales, mostrando `CALIF. FINAL` en dos decimales o `"CI"`.

#### Scenario: Carga de nota de intensificación y resaltado de desaprobadas
- **WHEN** el docente abre `/cursos/[cursoId]/informe-final` y carga `7` en `INTEN 1° CUATRIM` para un alumno que tenía `6` en `1° CUATRIM` y `9` en `2° CUATRIM`
- **THEN** el sistema guarda la nota con color azul (`>= 7`), resalta el `6` en rojo, recalcula `CALIF. FINAL` en dos decimales (`8,00`) y muestra guion en `DICIEMBRE` y `FEBRERO`

#### Scenario: Ingreso de CI o rechazo de valor inválido en INTEN 1° CUATRIM
- **WHEN** el docente ingresa `"ci"` o `"CI"` en `INTEN 1° CUATRIM` y guarda la fila
- **THEN** el sistema normaliza y persiste `"CI"` y muestra `"CI"` en `CALIF. FINAL` (también en PDF y Excel)
- **AND** si ingresa un texto distinto de `"CI"` o un número con decimales distintos de `.00`, `.25`, `.50` o `.75`, rechaza el guardado con un mensaje de validación claro
