# Spec Delta

## Purpose

Completa las operaciones de edición y eliminación segura para colegios, ciclos lectivos, cursos (con sus horarios) y docentes, estandariza el estilo equitativo de los botones de acción en las tarjetas de curso y ubica las tarjetas de creación debajo de los listados de ítems.

## ADDED Requirements

### Requirement: Edición y eliminación de cursos con horarios
El sistema SHALL permitir editar todos los detalles de un curso existente (colegio, ciclo lectivo, año escolar, división, materia, docente y días/horarios de cursada) validando que no duplique otro curso, así como eliminar un curso con confirmación.

#### Scenario: Edición exitosa de detalles y horarios de un curso
- **WHEN** el usuario edita un curso cambiando su materia o agregando/modificando un horario de cursada y guarda
- **THEN** el sistema persiste los cambios y actualiza la tarjeta del curso y las fechas generadas en su grilla de Ausencias

#### Scenario: Eliminación de un curso
- **WHEN** el usuario elimina un curso existente y confirma la acción
- **THEN** el sistema elimina el curso y deja de mostrarlo en el listado de `/cursos`

### Requirement: Estilo visual equitativo entre Ausencias y Calificaciones en tarjetas de curso
El sistema SHALL renderizar los botones **Ausencias** y **Calificaciones** dentro de cada tarjeta de curso con el mismo estilo visual neutro de igual jerarquía, evitando que uno parezca seleccionado o marcado sobre el otro.

#### Scenario: Botones Ausencias y Calificaciones comparten jerarquía visual
- **WHEN** el usuario visualiza el listado de cursos en `/cursos`
- **THEN** los enlaces **Ausencias** y **Calificaciones** de cada tarjeta presentan las mismas clases visuales de fondo, borde y color de texto

### Requirement: Eliminación segura de colegios y ciclos lectivos
El sistema SHALL permitir eliminar un colegio o un ciclo lectivo que no tenga cursos asociados, y SHALL rechazar la eliminación mostrando un mensaje claro cuando existan cursos vinculados a ese colegio o ciclo lectivo.

#### Scenario: Eliminación exitosa de colegio o ciclo sin cursos
- **WHEN** el usuario elimina un colegio o un ciclo lectivo que posee `0` cursos asociados
- **THEN** el sistema elimina el registro y lo quita del listado correspondiente

#### Scenario: Bloqueo de eliminación de colegio o ciclo con cursos asociados
- **WHEN** el usuario intenta eliminar un colegio o un ciclo lectivo que tiene uno o más cursos asociados
- **THEN** el sistema rechaza el borrado e informa que no se puede eliminar porque posee cursos vinculados

### Requirement: Edición y eliminación de docentes
El sistema SHALL permitir editar apellido, nombre, correo (único) y legajo de un docente existente, así como eliminarlo manteniendo sus cursos intactos con docente `"Sin asignar"`.

#### Scenario: Edición y eliminación de un docente
- **WHEN** el usuario edita el nombre de un docente y luego elimina otro docente desde `/docentes`
- **THEN** el sistema actualiza los datos del primer docente y elimina al segundo sin eliminar los cursos que tenía a cargo

### Requirement: Ubicación de tarjetas de creación debajo del listado de ítems
El sistema SHALL ubicar el formulario/tarjeta de creación (**Nuevo colegio**, **Nuevo ciclo lectivo**, **Nuevo curso**, **Nuevo docente**) debajo del listado de tarjetas existentes en `/colegios`, `/ciclos`, `/cursos` y `/docentes`.

#### Scenario: Listado visible antes del formulario de creación
- **WHEN** el usuario accede a `/colegios`, `/ciclos`, `/cursos` o `/docentes`
- **THEN** el listado de ítems existentes se renderiza por encima de la tarjeta de creación en desktop y mobile
