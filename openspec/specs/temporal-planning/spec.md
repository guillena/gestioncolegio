# temporal-planning Specification

## Purpose

Gestiona la planificación temporal independiente entre los NAPs del programa y los cuatrimestres de un curso en un año lectivo (`NAP ↔ Cuatrimestre`), permitiendo que un NAP se trabaje en el 1.º cuatrimestre, en el 2.º cuatrimestre o parcialmente en ambos con porcentajes y observaciones.

## Requirements

### Requirement: Asignación de NAP a uno o ambos cuatrimestres
El sistema SHALL permitir relacionar cada NAP con el `1.º Cuatrimestre` (`C1`), el `2.º Cuatrimestre` (`C2`) o ambos cuatrimestres simultáneamente dentro del contexto de un curso y año lectivo, de manera independiente a la unidad a la que pertenece el NAP.

#### Scenario: NAP trabajado exclusivamente en un cuatrimestre
- **WHEN** el docente marca que el `"NAP 1"` de la Unidad 1 se trabaja únicamente en el `1.º Cuatrimestre`
- **THEN** el sistema registra la relación `NAP 1 ↔ C1` (con 100% por defecto si no se indica otro valor) y no lo incluye en el `2.º Cuatrimestre`

#### Scenario: NAP trabajado en ambos cuatrimestres
- **WHEN** el docente asigna el `"NAP 2"` de la Unidad 1 tanto al `1.º Cuatrimestre` como al `2.º Cuatrimestre`
- **THEN** el sistema registra ambas relaciones (`NAP 2 ↔ C1` y `NAP 2 ↔ C2`) permitiendo que la misma unidad tenga NAPs distribuidos en distintos cuatrimestres

### Requirement: Registro de porcentaje y observaciones por NAP y cuatrimestre
El sistema SHALL permitir registrar en cada relación `NAP ↔ Cuatrimestre` un porcentaje estimado o real de trabajo (`0` a `100`) y una observación textual sobre el alcance trabajado en ese período.

#### Scenario: Registro de porcentajes parciales entre C1 y C2
- **WHEN** el docente asigna al `"NAP 2"` un `60%` en el `1.º Cuatrimestre` y un `40%` en el `2.º Cuatrimestre` con observaciones de seguimiento
- **THEN** el sistema almacena el porcentaje y la observación de cada cuatrimestre y los exhibe en la matriz de planificación temporal del curso

#### Scenario: Validación de rango de porcentaje
- **WHEN** el usuario intenta guardar un porcentaje menor que `0` o mayor que `100` para un cuatrimestre
- **THEN** el sistema rechaza el valor e informa que el porcentaje debe estar comprendido entre `0` y `100`
