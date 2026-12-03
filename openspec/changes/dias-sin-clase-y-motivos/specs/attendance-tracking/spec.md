# Spec Delta

## ADDED Requirements

### Requirement: Marcado y restauración de días sin clase con motivo por curso y fecha
El sistema SHALL permitir marcar cualquier fecha de cursada de un curso como **día sin clase** indicando un motivo (`AUSENCIA_DOCENTE`, `FERIADO`, `PARO`, `JORNADA` u `OTRO`) y una observación breve opcional, así como modificar el motivo o restaurar la clase posteriormente.

#### Scenario: Marcar una fecha como ausencia docente en desktop
- **WHEN** el docente hace clic en el encabezado de una fecha de cursada en `/cursos/[cursoId]/ausencias` en desktop, selecciona el motivo `"Ausencia docente"` (valor por defecto) y confirma
- **THEN** el sistema persiste el día sin clase para ese curso y fecha, bloquea visualmente toda la columna con `"—"`, muestra el indicador corto del motivo en el encabezado y descuenta 1 clase del contador del cuatrimestre

#### Scenario: Gestionar días sin clase desde mobile
- **WHEN** el docente abre `/cursos/[cursoId]/ausencias` en mobile, presiona el botón `"Días sin clase"`, elige una fecha con motivo `"Feriado"` y confirma
- **THEN** el sistema guarda el día sin clase, descuenta 1 clase del contador del cuatrimestre y muestra el chip de esa fecha grisado y deshabilitado con `"—"` en las tarjetas de alumnos

#### Scenario: Restaurar una clase preserva ausencias previas de alumnos
- **WHEN** una fecha tenía una ausencia `"AUSENTE"` registrada para un alumno, el docente la marca como día sin clase (motivo `"Ausencia docente"`) y luego decide restaurar la clase
- **THEN** mientras la fecha está marcada sin clase la ausencia del alumno no suma en los totales del cuatrimestre ni permite edición en esa celda; al restaurar la clase, la ausencia previa vuelve a mostrarse y contabilizarse

#### Scenario: Rechazo de motivo de día sin clase no permitido
- **WHEN** se intenta registrar un día sin clase con un motivo distinto de `"AUSENCIA_DOCENTE"`, `"FERIADO"`, `"PARO"`, `"JORNADA"` u `"OTRO"`
- **THEN** el sistema rechaza la operación por validación de dominio
