# institutions-and-cycles Specification

## Purpose

Gestiona los colegios/instituciones, los ciclos lectivos con fechas de inicio y fin de cada cuatrimestre (`C1` y `C2`) y los cursos identificados por colegio, ciclo lectivo, año escolar, división, materia y días/horarios de cursada.

## Requirements

### Requirement: Gestión de colegios o instituciones
El sistema SHALL permitir registrar, editar y listar colegios o instituciones educativas para organizar todos los cursos por institución.

#### Scenario: Alta de un colegio
- **WHEN** el usuario registra una institución con nombre `"EES N.º 12"`
- **THEN** el sistema persiste la institución y la ofrece al crear o filtrar cursos

### Requirement: Gestión de ciclos lectivos con fechas de cuatrimestres
El sistema SHALL permitir registrar ciclos lectivos (por año, ej. `2026`) definiendo `fechaInicio` y `fechaFin` para el `1.º Cuatrimestre (C1)` y para el `2.º Cuatrimestre (C2)`, compartidos por todos los colegios dentro de ese ciclo lectivo y configurables por año.

#### Scenario: Creación de ciclo lectivo con rangos C1 y C2 válidos
- **WHEN** el usuario crea el ciclo lectivo `2026` con `C1` del `01/03/2026` al `01/07/2026` y `C2` del `01/08/2026` al `01/12/2026`
- **THEN** el sistema guarda el ciclo lectivo con ambos rangos y los utiliza automáticamente para ausencias y contenidos de sus cursos

#### Scenario: Rechazo de fechas de cuatrimestre inválidas
- **WHEN** el usuario intenta guardar un cuatrimestre donde la fecha de inicio es posterior o igual a la fecha de fin, o donde `C1` y `C2` se superponen
- **THEN** el sistema rechaza el guardado e informa el error de rango de fechas

### Requirement: Gestión de cursos con año escolar, división, materia y horarios de cursada
El sistema SHALL permitir crear cursos vinculados a un `Colegio` y a un `CicloLectivo` indicando `año escolar` (ej. `"2do"`), `división` (ej. `"2da"`), `materia` (ej. `"Geografía"`) y uno o más bloques de `días y horarios de cursada` (ej. `"Martes 15:15 a 17:15"`), sin exigir un programa previo.

#### Scenario: Alta de curso con horarios de cursada
- **WHEN** el usuario crea el curso `"2do"` `"2da"` de `"Geografía"` en `"EES N.º 12"` para el ciclo `2026` con horario `Martes 15:15 a 17:15`
- **THEN** el sistema guarda el curso con su horario y habilita sus dos secciones principales: **Ausencias** y **Calificaciones**

#### Scenario: Prevención de curso duplicado en el mismo colegio y ciclo lectivo
- **WHEN** el usuario intenta crear un curso con la misma combinación de colegio, ciclo lectivo, año escolar, división y materia
- **THEN** el sistema rechaza la operación e informa que el curso ya existe para ese colegio y ciclo lectivo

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
El sistema SHALL permitir dar de alta y editar apellido, nombre y correo (único) de un docente sin solicitar ni almacenar número de legajo, así como eliminarlo manteniendo sus cursos intactos con docente `"Sin asignar"`.

#### Scenario: Alta y edición de un docente sin legajo
- **WHEN** el usuario abre el modal de creación o edición de docente en `/docentes`
- **THEN** el formulario solicita únicamente apellido, nombre y correo opcional (sin campo de legajo) y guarda los datos correctamente

#### Scenario: Edición y eliminación de un docente
- **WHEN** el usuario edita el nombre de un docente y luego elimina otro docente desde `/docentes`
- **THEN** el sistema actualiza los datos del primer docente y elimina al segundo sin eliminar los cursos que tenía a cargo

### Requirement: Ubicación de tarjetas de creación debajo del listado de ítems
El sistema SHALL ubicar el formulario/tarjeta de creación (**Nuevo colegio**, **Nuevo ciclo lectivo**, **Nuevo curso**, **Nuevo docente**) debajo del listado de tarjetas existentes en `/colegios`, `/ciclos`, `/cursos` y `/docentes`.

#### Scenario: Listado visible antes del formulario de creación
- **WHEN** el usuario accede a `/colegios`, `/ciclos`, `/cursos` o `/docentes`
- **THEN** el listado de ítems existentes se renderiza por encima de la tarjeta de creación en desktop y mobile

### Requirement: Selector de año escolar de 1° a 7° en alta y edición de cursos
El sistema SHALL presentar el campo **Año escolar** del formulario de creación y edición de cursos como una lista desplegable con las opciones **`1°`**, **`2°`**, **`3°`**, **`4°`**, **`5°`**, **`6°`** y **`7°`**, preseleccionando **`1°`** al crear un nuevo curso y mapeando valores equivalentes existentes (como `"2do"` → `"2°"`) al editar.

#### Scenario: Opciones de 1° a 7° disponibles al crear un curso
- **WHEN** un usuario abre el modal **Nuevo curso** en `/cursos`
- **THEN** el campo **Año escolar** se muestra como una lista seleccionable con las opciones exactas **`1°`**, **`2°`**, **`3°`**, **`4°`**, **`5°`**, **`6°`** y **`7°`**

#### Scenario: Selección y edición del año escolar con símbolo de grado
- **WHEN** un usuario crea un curso eligiendo **`3°`** en **Año escolar** y luego edita ese curso cambiándolo a **`7°`**
- **THEN** el sistema guarda primero **`3°`** y tras la edición actualiza la tarjeta y encabezado del curso a **`7°`**

### Requirement: Preselección de docente único al crear un curso
El sistema SHALL preseleccionar automáticamente al único docente del usuario en el selector `"Docente"` al abrir el modal de creación de un nuevo curso en `/cursos`.

#### Scenario: Preselección automática cuando el usuario posee un único docente
- **WHEN** el usuario posee exactamente un docente registrado y abre el modal **Nuevo curso** en `/cursos`
- **THEN** el selector `"Docente"` aparece preseleccionado con ese docente, permitiendo igualmente cambiarlo a `"Sin asignar"` antes de guardar

#### Scenario: Sin preselección automática cuando hay cero o múltiples docentes
- **WHEN** el usuario posee cero o más de un docente registrado y abre el modal **Nuevo curso** en `/cursos`
- **THEN** el selector `"Docente"` permanece en `"Sin asignar"` por defecto
