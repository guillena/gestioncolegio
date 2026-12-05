# Spec Delta

## ADDED Requirements

### Requirement: Colores por rango en la hoja Calificaciones del Excel
En la hoja `"Calificaciones"` del archivo `.xlsx` exportado por curso, el sistema SHALL colorear el texto de las notas por contenido, el promedio exacto y la nota final de ambos cuatrimestres aplicando rojo para valores mayores a 0 y menores a 4, verde para valores entre 4 inclusive y 7 no inclusive, y azul para valores entre 7 inclusive y 10 inclusive.

#### Scenario: Celdas de la hoja Calificaciones reflejan los tres tramos de color
- **WHEN** se exporta el archivo `.xlsx` de un curso que posee calificaciones en los tres rangos (por ejemplo `3.00`, `5.50` y `8.00`)
- **THEN** la hoja `"Calificaciones"` aplica fuente roja a los valores entre `0` y `4` no inclusive, fuente verde a los valores entre `4` inclusive y `7` no inclusive, y fuente azul a los valores entre `7` inclusive y `10` inclusive
