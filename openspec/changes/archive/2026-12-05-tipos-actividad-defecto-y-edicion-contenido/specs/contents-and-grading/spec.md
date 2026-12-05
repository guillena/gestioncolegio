# Spec Delta

## ADDED Requirements

### Requirement: Tipos de actividad por defecto disponibles en alta y edición de contenidos

El sistema SHALL garantizar que el selector de **Tipo de actividad** en los formularios de alta y edición de contenidos incluya siempre por defecto las opciones **Actividad de clase**, **TP individual**, **TP Grupal**, **Lección**, **Evaluación** y **Otros**, permitiendo además agregar nuevos tipos de actividad únicos en el momento.

#### Scenario: Los 6 tipos de actividad por defecto aparecen cargados en alta y edición
- **WHEN** un usuario abre el formulario de **Agregar contenido** o de **Editar contenido** dentro de la pestaña **Calificaciones** de un curso
- **THEN** el selector **Tipo de actividad** muestra cargadas las opciones **Actividad de clase**, **TP individual**, **TP Grupal**, **Lección**, **Evaluación** y **Otros**, dejando habilitado el botón **+ Nuevo tipo de actividad** para registrar opciones adicionales

#### Scenario: Alta de un tipo de actividad personalizado al crear o editar contenido
- **WHEN** un usuario está creando o editando un contenido, presiona **+ Nuevo tipo de actividad**, ingresa un nombre no duplicado y lo guarda
- **THEN** el nuevo tipo queda disponible y seleccionado en el formulario de contenido

### Requirement: Edición de contenidos existentes preservando calificaciones

El sistema SHALL permitir editar un contenido existente del curso desde la vista de **Calificaciones** (en desktop y mobile), actualizando su `nombre`, `fecha`, `unidad`, `tipo de actividad` y `NAP`, recalificando automáticamente su cuatrimestre (`C1` o `C2`) si cambia la `fecha` y conservando todas las notas ya registradas para ese contenido.

#### Scenario: Edición exitosa de nombre y tipo de actividad de un contenido con notas
- **WHEN** un usuario selecciona editar un contenido existente que ya posee notas cargadas, cambia su nombre y su **Tipo de actividad** (por ejemplo, a **TP Grupal**) y guarda los cambios
- **THEN** la grilla actualiza el encabezado y metadatos del contenido y mantiene intactas las notas y promedios de los alumnos
