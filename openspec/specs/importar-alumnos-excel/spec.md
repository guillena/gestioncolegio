# importar-alumnos-excel Specification

## Purpose

Permitir a los docentes cargar la nómina de alumnos de un curso desde un archivo Excel (`.xlsx`) con comunicación clara de la regla de un solo curso por hoja, selección de hoja en libros multi-hoja, detección de duplicados, vista previa editable antes de persistir y resumen del resultado de la importación.

## Requirements

### Requirement: Acceso al modal de importación con aviso de curso único y plantilla de ejemplo
Las vistas de **Asistencias** (`/cursos/[cursoId]/asistencias`) y **Calificaciones** (`/cursos/[cursoId]/calificaciones`) SHALL mostrar un botón **"Importar alumnos"** junto a **"Agregar alumno"** que abra un modal con un aviso visible indicando que la hoja debe contener alumnos de **un solo curso**, un selector de archivo `.xlsx` y un enlace para descargar una plantilla `.xlsx` de ejemplo.

#### Scenario: Apertura del modal de importación en Asistencias y Calificaciones
- **WHEN** un docente autenticado presiona **"Importar alumnos"** en `/cursos/[cursoId]/asistencias` o `/cursos/[cursoId]/calificaciones` en desktop o mobile
- **THEN** se abre el modal mostrando el aviso de que la hoja debe pertenecer a un solo curso, el control para cargar un archivo `.xlsx` y el enlace para descargar la plantilla de ejemplo

### Requirement: Selección de hoja en archivos multi-hoja y bloqueo si hay más de un curso mezclado
Al analizar un archivo `.xlsx` en vista previa, el sistema SHALL soportar archivos con múltiples hojas permitiendo al docente elegir qué hoja importar para el curso, y SHALL rechazar con un error claro cualquier hoja que contenga más de un curso mezclado (detectado por múltiples valores distintos en columnas como `Curso` o `División`).

#### Scenario: Archivo Excel con varias hojas ofrece selector de hoja
- **WHEN** el docente sube un archivo `.xlsx` que contiene más de una hoja (por ejemplo `"1ro 1ra"` y `"2do 2da"`)
- **THEN** el modal informa que el libro tiene varias hojas, muestra un selector con los nombres de las hojas y actualiza la vista previa al cambiar la hoja seleccionada

#### Scenario: Hoja con más de un curso mezclado es rechazada con error
- **WHEN** el docente sube un archivo `.xlsx` cuya hoja contiene una columna `"Curso"` con valores distintos (por ejemplo `"2do 1ra"` y `"2do 2da"`)
- **THEN** el sistema bloquea la importación y muestra un mensaje de error claro indicando los cursos detectados y recordando que la hoja debe contener un solo curso

### Requirement: Vista previa editable, detección de duplicados y confirmación con resumen
Antes de guardar en base de datos, el sistema SHALL mostrar la lista de alumnos detectados (soportando tanto columnas separadas `Apellido` / `Nombre` / `DNI` como columna única `"APELLIDO, Nombre"`), marcar los alumnos que ya existen en el curso como duplicados destildados por defecto, permitir editar Apellido, Nombre y DNI inline o destildar filas, y al confirmar persistir únicamente los seleccionados mostrando el resumen de cuántos alumnos fueron importados.

#### Scenario: Previsualización, edición inline de un alumno y confirmación exitosa
- **WHEN** el docente sube un `.xlsx` válido con alumnos nuevos y un alumno ya existente en el curso, edita el nombre de una fila en la vista previa y presiona **"Confirmar importación"**
- **THEN** el alumno duplicado aparece marcado como ya existente y destildado por defecto, los alumnos seleccionados se guardan con la edición aplicada en una transacción, el modal muestra el resumen con la cantidad importada y los nuevos alumnos quedan visibles en Asistencias y Calificaciones

#### Scenario: Bloqueo de endpoints de importación sin sesión
- **WHEN** se realiza una solicitud sin sesión válida a `POST /api/cursos/[cursoId]/alumnos/importar/preview` o `POST /api/cursos/[cursoId]/alumnos/importar`
- **THEN** el sistema responde con código HTTP `401`
