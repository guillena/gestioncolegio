# cuaderno-notas-curso Specification

## Purpose

Proveer un cuaderno único de notas enriquecidas por curso (accesible desde la pestaña **Notas** y desde Inicio) con formato básico, listas de tareas tildables, autoguardado y aislamiento estricto por cuenta.

## Requirements

### Requirement: Acceso al cuaderno único de notas desde el curso y desde Inicio

El sistema SHALL mostrar la pestaña **Notas** (`/cursos/[cursoId]/notas`) en el encabezado del curso (junto a **Asistencias**, **Calificaciones** e **Informe Final**) y el acceso rápido **Notas** en cada tarjeta de curso en Inicio (`/`), abriendo el cuaderno único perteneciente a ese curso.

#### Scenario: Navegación a la pestaña Notas desde el curso y desde Inicio
- **WHEN** un docente autenticado ingresa a un curso y pulsa la pestaña **Notas** (o pulsa **Notas** en la tarjeta del curso desde `/`)
- **THEN** accede a `/cursos/[cursoId]/notas` visualizando el editor del cuaderno de ese curso en desktop y mobile

### Requirement: Formato enriquecido básico y lista de tareas tildables

El editor del cuaderno de notas SHALL ofrecer controles para aplicar **Normal** (párrafo), **Título 1**, **Título 2**, **Título 3**, **Negrita**, **Cursiva**, **Viñetas**, **Lista numerada** y **Lista de tareas con casillas tildables**, reflejando el formato visualmente mientras el docente escribe.

#### Scenario: Creación de títulos, texto enfatizado, listas y casillas de tareas
- **WHEN** el docente selecciona **Título 2**, aplica **Negrita** o **Cursiva**, inserta una lista con **Viñetas** o **Lista numerada** y agrega una **Lista de tareas** marcando una casilla como completada
- **THEN** el editor aplica cada formato visualmente y conserva el estado marcado/desmarcado de cada tarea

### Requirement: Autoguardado, guardado manual y sanitización segura por cuenta

El sistema SHALL persistir el contenido del cuaderno del curso de forma automática tras una breve pausa de edición y también mediante el botón **Guardar**, saneando el HTML en el servidor para permitir únicamente etiquetas seguras del editor y bloqueando el acceso desde otras cuentas.

#### Scenario: Persistencia tras recargar la página
- **WHEN** el docente redacta contenido con títulos, listas y tareas en `/cursos/[cursoId]/notas`, aguarda la confirmación `"Guardado"` (o presiona **Guardar**) y recarga la página
- **THEN** el cuaderno vuelve a mostrar exactamente el mismo contenido, formato y casillas tildadas

#### Scenario: Sanitización de etiquetas no permitidas y aislamiento entre usuarios
- **WHEN** se intenta guardar HTML con scripts o atributos peligrosos, o un usuario distinto intenta acceder a `/cursos/[cursoId]/notas` de un curso ajeno
- **THEN** el servidor elimina cualquier etiqueta/atributo fuera de la lista blanca permitida y responde `404` o error de permisos ante cuentas ajenas
