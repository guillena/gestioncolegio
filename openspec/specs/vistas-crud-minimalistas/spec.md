# vistas-crud-minimalistas Specification

## Purpose

Definir el comportamiento de las vistas CRUD principales del menú (`Colegios`, `Ciclos Lectivos`, `Cursos` y `Docentes`) con diseño minimalista, alta y edición en modal centrado disparado bajo demanda, acciones solo-ícono y acceso directo al curso al hacer clic en su tarjeta.

## Requirements

### Requirement: Alta bajo demanda mediante botón en cabecera y modal centrado

Las vistas `/colegios`, `/ciclos`, `/cursos` y `/docentes` MUST ocultar el formulario de creación al cargar la página y MUST mostrar un botón de alta en la cabecera superior derecha (`Nuevo colegio`, `Nuevo ciclo`, `Nuevo curso`, `Nuevo docente`) que abra un modal centrado (`role="dialog"`) con el formulario correspondiente.

#### Scenario: Ingreso inicial sin formulario de alta visible
- **WHEN** un usuario autenticado abre `/docentes`, `/colegios`, `/ciclos` o `/cursos` en desktop o mobile
- **THEN** el formulario de creación NO es visible en la página y el botón de alta correspondiente está visible en la cabecera

#### Scenario: Apertura, envío exitoso y cierre del modal de alta
- **WHEN** el usuario presiona el botón de alta en la cabecera, completa los campos requeridos y envía el formulario
- **THEN** se abre el modal centrado, se crea el registro, el modal se cierra automáticamente y el nuevo ítem aparece en el listado

#### Scenario: Cierre del modal sin guardar
- **WHEN** el usuario abre el modal de alta o edición y presiona el botón de cierre, Cancelar o la tecla `Escape`
- **THEN** el modal se cierra sin crear ni modificar registros

#### Scenario: Estado vacío con acceso rápido al alta
- **WHEN** una vista CRUD no tiene registros visibles
- **THEN** se muestra un mensaje de estado vacío con un botón que abre el modal de alta

### Requirement: Edición en el mismo modal centrado y borrado con ícono + confirmación compacta

Cada tarjeta en `/colegios`, `/ciclos`, `/cursos` y `/docentes` MUST presentar las acciones de edición y eliminación únicamente mediante botones de ícono (lápiz y tacho con `aria-label` descriptivo y `title`), abriendo la edición en el mismo modal centrado y solicitando una confirmación compacta antes de eliminar.

#### Scenario: Edición de un ítem desde el modal
- **WHEN** el usuario presiona el botón ícono de editar de un docente, colegio, ciclo o curso
- **THEN** se abre el modal centrado precargado con los datos del ítem, permite guardar los cambios, cierra el modal y refleja la actualización en la tarjeta sin deformar el listado

#### Scenario: Confirmación y eliminación de un ítem
- **WHEN** el usuario presiona el botón ícono de eliminar de una tarjeta
- **THEN** se muestra una confirmación compacta (`¿Eliminar?` con opciones de confirmar o cancelar) y al confirmar se elimina el registro (o se muestra la alerta correspondiente si tiene dependencias asociadas)

### Requirement: Tarjetas minimalistas en Docentes, Colegios y Ciclos Lectivos

Las tarjetas de `/docentes`, `/colegios` y `/ciclos` MUST limitarse a la información esencial para identificar cada registro junto a los íconos de editar y eliminar.

#### Scenario: Tarjeta minimalista de Docentes
- **WHEN** se renderiza la lista de docentes en `/docentes`
- **THEN** cada tarjeta muestra únicamente `Apellido, Nombre` y los botones ícono de editar y eliminar (sin listado de cursos ni texto de email/legajo en la tarjeta)

#### Scenario: Tarjeta minimalista de Colegios
- **WHEN** se renderiza la lista de colegios en `/colegios`
- **THEN** cada tarjeta muestra únicamente el nombre del colegio y los botones ícono de editar y eliminar

#### Scenario: Tarjeta minimalista de Ciclos Lectivos
- **WHEN** se renderiza la lista de ciclos lectivos en `/ciclos`
- **THEN** cada tarjeta muestra el título `Ciclo Lectivo {Año}` (o `Ciclo {Año}`), una línea compacta con las fechas de `C1` y `C2` y los botones ícono de editar y eliminar

### Requirement: Tarjeta minimalista y clickeable en Cursos

Las tarjetas de `/cursos` MUST mostrar únicamente el título del curso (`{Año} {División} — {Materia}`), el contexto compacto (`{Colegio} · Ciclo {Año}`) y los botones ícono de editar y eliminar, permitiendo ingresar directamente al curso al hacer clic en la tarjeta sin mostrar botones separados de Ausencias, Calificaciones e Informe Final.

#### Scenario: Ingreso directo al curso desde su tarjeta
- **WHEN** el usuario hace clic en la tarjeta de un curso en `/cursos`
- **THEN** la aplicación navega a `/cursos/[id]` (redirigiendo a `/cursos/[id]/ausencias`), donde quedan disponibles las pestañas de Ausencias, Calificaciones e Informe Final

#### Scenario: Acciones de editar y eliminar sin disparar la navegación del curso
- **WHEN** el usuario presiona el ícono de editar o eliminar en una tarjeta de curso
- **THEN** se ejecuta la acción correspondiente (abrir modal de edición o confirmación de borrado) sin navegar fuera de `/cursos`
