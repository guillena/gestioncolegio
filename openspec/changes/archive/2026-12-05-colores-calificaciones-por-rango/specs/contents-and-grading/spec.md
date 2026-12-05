# Spec Delta

## ADDED Requirements

### Requirement: Codificación cromática de calificaciones por rango
En la vista de Calificaciones del curso (desktop y mobile), el sistema SHALL aplicar codificación cromática a cada nota de contenido, al promedio exacto y a la nota final redondeada del cuatrimestre según su valor numérico: rojo para valores mayores a 0 y menores a 4, verde para valores entre 4 inclusive y 7 no inclusive, azul para valores entre 7 inclusive y 10 inclusive, y estilo neutro cuando no exista calificación.

#### Scenario: Nota menor a 4 se visualiza en rojo
- **WHEN** un alumno registra una calificación entre `1.00` y `3.75` (por ejemplo `2.50` o `3.75`) o un promedio/nota final menor a `4` en `/cursos/[cursoId]/calificaciones`
- **THEN** el sistema renderiza ese valor numérico con color semántico rojo tanto en la grilla desktop como en las tarjetas mobile

#### Scenario: Nota entre 4 inclusive y 7 no inclusive se visualiza en verde
- **WHEN** un alumno registra una calificación entre `4.00` y `6.75` (por ejemplo `4.00` o `6.50`), un promedio exacto como `6.50` o una nota final `4`, `5` o `6`
- **THEN** el sistema renderiza ese valor numérico con color semántico verde en desktop y mobile, conservando el estado `"No aprobado"` mientras la nota final sea `< 7`

#### Scenario: Nota entre 7 inclusive y 10 inclusive se visualiza en azul
- **WHEN** un alumno registra una calificación entre `7.00` y `10.00` (por ejemplo `7.00`, `8.25` o `10.00`) o alcanza un promedio/nota final entre `7` y `10`
- **THEN** el sistema renderiza ese valor numérico con color semántico azul en desktop y mobile

#### Scenario: Celda sin calificación conserva estilo neutro
- **WHEN** un contenido aún no posee nota cargada para un alumno o el alumno tiene `0` contenidos evaluados en el cuatrimestre
- **THEN** la celda vacía y el marcador `"—"` se muestran con estilo neutro sin aplicar rojo, verde ni azul
