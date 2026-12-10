# Spec Delta: contents-and-grading

## ADDED Requirements

### Requirement: Fecha reducida visible en encabezados de columnas de contenidos
El sistema SHALL mostrar en el encabezado de cada columna de contenido de la grilla de Calificaciones (vista desktop y exportación Excel) tanto la descripción/nombre del contenido como la fecha reducida (`dd/mm`) en que fue visto o evaluado.

#### Scenario: Columna de contenido en grilla desktop muestra descripción y fecha dd/mm
- **WHEN** el docente visualiza la grilla de Calificaciones en `/cursos/[cursoId]/calificaciones` en desktop (1440px) para un contenido con fecha `2026-04-07`
- **THEN** el encabezado de esa columna muestra el nombre del contenido y debajo la fecha reducida `07/04`

#### Scenario: Tarjetas mobile y exportación Excel conservan la fecha dd/mm del contenido
- **WHEN** el docente visualiza Calificaciones en mobile (390px) o descarga el Excel del curso
- **THEN** cada contenido muestra su nombre y su fecha reducida `dd/mm` de forma consistente
