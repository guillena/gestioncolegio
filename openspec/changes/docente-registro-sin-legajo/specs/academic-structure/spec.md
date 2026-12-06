# Spec Delta: academic-structure

## MODIFIED Requirements

### Requirement: Gestión de docentes
El sistema SHALL permitir dar de alta, editar y listar docentes con su nombre, apellido y correo electrónico opcional, y vincularlos como responsables de uno o más cursos.

#### Scenario: Asignación de docente a un curso
- **WHEN** el usuario selecciona un docente existente y lo asocia a un curso
- **THEN** el curso queda vinculado al docente y aparece en el listado de cursos a cargo de dicho docente
