# Spec Delta: institutions-and-cycles

## MODIFIED Requirements

### Requirement: Edición y eliminación de docentes
El sistema SHALL permitir dar de alta y editar apellido, nombre y correo (único) de un docente sin solicitar ni almacenar número de legajo, así como eliminarlo manteniendo sus cursos intactos con docente `"Sin asignar"`.

#### Scenario: Alta y edición de un docente sin legajo
- **WHEN** el usuario abre el modal de creación o edición de docente en `/docentes`
- **THEN** el formulario solicita únicamente apellido, nombre y correo opcional (sin campo de legajo) y guarda los datos correctamente

#### Scenario: Edición y eliminación de un docente
- **WHEN** el usuario edita el nombre de un docente y luego elimina otro docente desde `/docentes`
- **THEN** el sistema actualiza los datos del primer docente y elimina al segundo sin eliminar los cursos que tenía a cargo

## ADDED Requirements

### Requirement: Preselección de docente único al crear un curso
El sistema SHALL preseleccionar automáticamente al único docente del usuario en el selector `"Docente"` al abrir el modal de creación de un nuevo curso en `/cursos`.

#### Scenario: Preselección automática cuando el usuario posee un único docente
- **WHEN** el usuario posee exactamente un docente registrado y abre el modal **Nuevo curso** en `/cursos`
- **THEN** el selector `"Docente"` aparece preseleccionado con ese docente, permitiendo igualmente cambiarlo a `"Sin asignar"` antes de guardar

#### Scenario: Sin preselección automática cuando hay cero o múltiples docentes
- **WHEN** el usuario posee cero o más de un docente registrado y abre el modal **Nuevo curso** en `/cursos`
- **THEN** el selector `"Docente"` permanece en `"Sin asignar"` por defecto
