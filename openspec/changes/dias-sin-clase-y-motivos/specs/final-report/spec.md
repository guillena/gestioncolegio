# Spec Delta

## MODIFIED Requirements

### Requirement: Campos de soporte en Curso y Alumno para el Informe Final
El sistema SHALL permitir registrar y editar el nombre del `preceptor` (texto opcional) y las `clasesEfectivas` en cada curso (sugiriendo automáticamente la cantidad de clases generadas por sus horarios en C1 + C2 menos los días marcados como sin clase en esos cuatrimestres), así como cargar el `DNI` opcional al dar de alta alumnos.

#### Scenario: Edición de preceptor y clases efectivas en un curso
- **WHEN** el usuario carga `"Edith G."` como preceptor/a y ajusta `clasesEfectivas` en un curso
- **THEN** el sistema persiste ambos valores y los exhibe en el encabezado del Informe Final y en el cálculo de `% ASIST`

#### Scenario: Descuento automático de días sin clase en clases efectivas sugeridas y porcentaje de asistencia
- **WHEN** un curso tiene 36 fechas generadas en C1 + C2, 2 fechas marcadas como día sin clase (una con ausencia previa de un alumno) y no tiene sobrescritura manual de `clasesEfectivas`
- **THEN** el Informe Final y su PDF calculan `clasesEfectivasSugeridas = 34`, excluyen la ausencia registrada en el día sin clase de `INAS 1/2 CUAT` y calculan `% ASIST` sobre `34` clases efectivas
