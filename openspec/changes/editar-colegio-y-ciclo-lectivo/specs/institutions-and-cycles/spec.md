# Spec Delta

## Purpose

Permite editar el nombre de un colegio/institución existente y modificar el año o las fechas de inicio y fin de los cuatrimestres (`C1` y `C2`) de un ciclo lectivo, preservando las validaciones de unicidad y consistencia de rangos y propagando los cambios a los cursos vinculados.

## ADDED Requirements

### Requirement: Edición de colegio o institución existente
El sistema SHALL permitir modificar el nombre de un colegio o institución existente desde la vista de Colegios, rechazando nombres vacíos o duplicados respecto de otra institución y reflejando el nuevo nombre en todos sus cursos vinculados.

#### Scenario: Edición exitosa del nombre de un colegio
- **WHEN** el usuario edita el colegio `"EES N.º 12"` cambiando su nombre a `"EES N.º 12 — Sede Centro"` y guarda
- **THEN** el sistema persiste el nuevo nombre y lo muestra actualizado tanto en `/colegios` como en los cursos asociados

#### Scenario: Rechazo de nombre duplicado al editar un colegio
- **WHEN** el usuario intenta renombrar un colegio usando el nombre exacto de otra institución ya registrada
- **THEN** el sistema rechaza el cambio e informa que ya existe una institución con ese nombre

### Requirement: Edición de ciclo lectivo y fechas de cuatrimestres
El sistema SHALL permitir editar el año y las fechas de inicio y fin del `1.º Cuatrimestre (C1)` y `2.º Cuatrimestre (C2)` de un ciclo lectivo existente, validando que `c1Inicio < c1Fin < c2Inicio < c2Fin` y que el año no colisione con otro ciclo lectivo.

#### Scenario: Edición exitosa de fechas de un ciclo lectivo
- **WHEN** el usuario modifica las fechas de `C1` o `C2` de un ciclo lectivo (por ejemplo, extendiendo `c1Fin` al `10/07/2026`) y guarda
- **THEN** el sistema guarda las nuevas fechas y las grillas de Ausencias y Contenidos de los cursos de ese ciclo utilizan el rango actualizado

#### Scenario: Rechazo de fechas inválidas o superpuestas al editar un ciclo lectivo
- **WHEN** el usuario intenta guardar una edición donde `c1Inicio >= c1Fin` o donde `c1Fin >= c2Inicio`
- **THEN** el sistema rechaza la edición y muestra un mensaje de error indicando la inconsistencia del rango
