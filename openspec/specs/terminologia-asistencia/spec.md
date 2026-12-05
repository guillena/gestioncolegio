# terminologia-asistencia Specification

## Purpose

Garantizar que la sección de control de asistencia dentro de los cursos y sus referencias visibles en la interfaz utilicen la denominación **Asistencias** en lugar de **Ausencias**.

## Requirements

### Requirement: Etiqueta Asistencias en la navegación y vistas de cursos

El sistema SHALL mostrar la pestaña principal del curso con la etiqueta **"Asistencias"** en el encabezado del curso y actualizar las referencias visibles en `/cursos`, Calificaciones, Inicio y `/login` para referirse a **"Asistencias"** en lugar de **"Ausencias"**, manteniendo operativa la ruta `/cursos/[cursoId]/ausencias`.

#### Scenario: Pestaña Asistencias visible y navegable dentro de un curso
- **WHEN** un usuario autenticado ingresa a un curso desde `/cursos` en desktop o mobile
- **THEN** visualiza la pestaña **"Asistencias"** en el encabezado del curso (junto a **"Calificaciones"** e **"Informe Final"**) y no aparece ninguna pestaña etiquetada **"Ausencias"**

#### Scenario: Referencias cruzadas actualizadas en Calificaciones, Cursos e Inicio
- **WHEN** un usuario autenticado navega por el inicio (`/`), `/cursos` y la pestaña **Calificaciones** de un curso
- **THEN** los textos de guía y tarjetas muestran **"Asistencias"** (por ejemplo, **"Cursos y Asistencias"** y la referencia de alta compartida de alumnos en **Asistencias**)
