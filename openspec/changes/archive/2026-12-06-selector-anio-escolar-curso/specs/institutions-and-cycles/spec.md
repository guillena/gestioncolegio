# Spec Delta

## ADDED Requirements

### Requirement: Selector de año escolar de 1° a 7° en alta y edición de cursos

El sistema SHALL presentar el campo **Año escolar** del formulario de creación y edición de cursos como una lista desplegable con las opciones **`1°`**, **`2°`**, **`3°`**, **`4°`**, **`5°`**, **`6°`** y **`7°`**, preseleccionando **`1°`** al crear un nuevo curso y mapeando valores equivalentes existentes (como `"2do"` → `"2°"`) al editar.

#### Scenario: Opciones de 1° a 7° disponibles al crear un curso
- **WHEN** un usuario abre el modal **Nuevo curso** en `/cursos`
- **THEN** el campo **Año escolar** se muestra como una lista seleccionable con las opciones exactas **`1°`**, **`2°`**, **`3°`**, **`4°`**, **`5°`**, **`6°`** y **`7°`**

#### Scenario: Selección y edición del año escolar con símbolo de grado
- **WHEN** un usuario crea un curso eligiendo **`3°`** en **Año escolar** y luego edita ese curso cambiándolo a **`7°`**
- **THEN** el sistema guarda primero **`3°`** y tras la edición actualiza la tarjeta y encabezado del curso a **`7°`**
