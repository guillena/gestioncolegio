# Spec Delta

## ADDED Requirements

### Requirement: Nomenclatura "Asistencias" y ruta canónica `/cursos/[cursoId]/asistencias`
La aplicación SHALL mostrar la etiqueta **"Asistencias"** en todos los accesos y textos visibles de la sección de toma de asistencia (Inicio, pestañas del curso, listado de cursos, login y metadatos), servir dicha vista en la ruta canónica `/cursos/[cursoId]/asistencias`, y redirigir `/cursos/[cursoId]` y `/cursos/[cursoId]/ausencias` hacia `/cursos/[cursoId]/asistencias`.

#### Scenario: Navegación desde Inicio y desde la tarjeta de curso hacia Asistencias
- **WHEN** un docente autenticado hace clic en `"Asistencias"` desde `/` o hace clic en una tarjeta de curso en `/cursos`
- **THEN** la aplicación navega a `/cursos/[cursoId]/asistencias` y muestra activa la pestaña `"Asistencias"`

#### Scenario: Compatibilidad de ruta previa `/cursos/[cursoId]/ausencias`
- **WHEN** un usuario autenticado abre directamente la URL `/cursos/[cursoId]/ausencias`
- **THEN** el sistema redirige automáticamente a `/cursos/[cursoId]/asistencias` manteniendo la funcionalidad completa de la grilla
