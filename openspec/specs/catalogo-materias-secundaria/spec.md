# catalogo-materias-secundaria Specification

## Purpose

Ofrecer en el alta y edición de cursos un catálogo seleccionable y filtrable con las materias más comunes de la escuela secundaria en la República Argentina, manteniendo soporte completo para escribir materias personalizadas.

## Requirements

### Requirement: Catálogo de materias comunes de secundaria argentina en alta y edición de cursos

El sistema SHALL presentar en el campo **Materia** del formulario de creación y edición de cursos un listado desplegable con las asignaturas troncales y orientadas más comunes de la educación secundaria en la República Argentina, permitiendo seleccionar cualquiera de ellas en un clic.

#### Scenario: Listado disponible con asignaturas comunes de secundaria argentina
- **WHEN** un usuario abre el modal **Nuevo curso** en `/cursos` y despliega las sugerencias del campo **Materia**
- **THEN** visualiza el catálogo de asignaturas comunes de secundaria argentina (*Biología*, *Ciencias Naturales*, *Ciencias Sociales*, *Construcción de la Ciudadanía*, *Economía*, *Educación Artística*, *Educación Cívica*, *Educación Física*, *Filosofía*, *Física*, *Fisicoquímica*, *Geografía*, *Historia*, *Inglés*, *Lengua y Literatura*, *Matemática*, *NTICx / Informática*, *Política y Ciudadanía*, *Prácticas del Lenguaje*, *Psicología*, *Química*, *Salud y Adolescencia*, *Sociología* y *Trabajo y Ciudadanía*)

#### Scenario: Selección directa de una materia del catálogo al crear un curso
- **WHEN** un usuario abre el modal **Nuevo curso** en `/cursos`, despliega el listado de materias sugeridas y selecciona una asignatura del catálogo (por ejemplo, **Biología**)
- **THEN** el campo **Materia** adopta el valor seleccionado con su ortografía oficial y permite guardar el curso mostrando esa materia en su tarjeta

#### Scenario: Edición de curso cambiando a otra materia del catálogo
- **WHEN** un usuario edita un curso existente en `/cursos` y elige otra materia desde el listado sugerido
- **THEN** el curso actualiza su materia correctamente

### Requirement: Filtrado insensible a mayúsculas y tildes sobre el catálogo de materias

El sistema SHALL filtrar dinámicamente las opciones visibles del catálogo a medida que el usuario escribe en el campo **Materia**, ignorando diferencias de mayúsculas/minúsculas y tildes (diacríticos).

#### Scenario: Búsqueda sin tildes encuentra materias acentuadas
- **WHEN** un usuario escribe `"matematica"` o `"fisicoquimica"` (sin tildes) en el campo **Materia** del modal de curso
- **THEN** el listado sugerido muestra **Matemática** o **Fisicoquímica** respectivamente para poder seleccionarla en un clic

### Requirement: Soporte de materias personalizadas fuera del catálogo

El sistema SHALL permitir guardar cualquier nombre de materia no vacío escrito manualmente por el usuario aunque no coincida con ninguna opción del catálogo predefinido.

#### Scenario: Creación de curso con materia específica fuera del catálogo
- **WHEN** un usuario ingresa manualmente una materia personalizada (por ejemplo, `"Sistemas Tecnológicos III"`) en el campo **Materia** y confirma el formulario
- **THEN** el sistema crea el curso con el nombre de materia personalizado sin exigir que pertenezca al catálogo sugerido
