# Spec Delta

## ADDED Requirements

### Requirement: Descarga autenticada de planilla de Asistencias en PDF apaisado
El sistema SHALL proveer el endpoint `GET /api/cursos/[cursoId]/asistencias/pdf` que responda `401` sin sesión activa, `404` si el curso es ajeno o inexistente, `400` si el parámetro opcional `cuatrimestre` no es `1` ni `2`, y `200` con un archivo PDF en formato A4 apaisado que incluya ambos cuatrimestres por defecto (o el cuatrimestre indicado), encabezado institucional, alumnos activos, fechas de cursada, marcas `A`/`J`/`T`, días sin clase con motivo, totales y firma.

#### Scenario: Bloqueo de descarga PDF de asistencias sin sesión o sobre curso ajeno
- **WHEN** se solicita `GET /api/cursos/[cursoId]/asistencias/pdf` sin sesión activa o autenticándose con un usuario que no es propietario de ese curso
- **THEN** el sistema responde con código HTTP `401` cuando no hay sesión y `404` cuando el curso pertenece a otra cuenta o no existe

#### Scenario: Descarga exitosa del PDF completo de asistencias con ambos cuatrimestres
- **WHEN** el docente propietario solicita `GET /api/cursos/[cursoId]/asistencias/pdf` sin filtro de cuatrimestre
- **THEN** el sistema responde con HTTP `200`, `Content-Type: application/pdf` y `Content-Disposition: attachment` entregando un PDF válido con el nombre del curso y ciclo lectivo, secciones para `1.º Cuatrimestre` y `2.º Cuatrimestre`, únicamente alumnos activos, marcas `A`/`J`/`T`, días sin clase identificados con `"—"` y su motivo abreviado, totales `Aus.`, `Just.` y `Tar.` y espacio de firma docente

#### Scenario: Filtrado opcional por cuatrimestre y rechazo de parámetro inválido
- **WHEN** el docente solicita `GET /api/cursos/[cursoId]/asistencias/pdf?cuatrimestre=1` y luego se invoca con `?cuatrimestre=3`
- **THEN** la primera solicitud responde HTTP `200` generando únicamente la planilla del `1.º Cuatrimestre`, y la segunda responde HTTP `400` indicando parámetro de cuatrimestre inválido

#### Scenario: Paginación horizontal legible en cuatrimestres con numerosas fechas
- **WHEN** un cuatrimestre del curso posee más fechas de cursada de las que caben legiblemente en una sola tabla A4 apaisada (por ejemplo un curso con múltiples días de cursada por semana)
- **THEN** el PDF divide las columnas de fechas en bloques sucesivos repitiendo la columna de estudiantes y manteniendo legibles los encabezados `DD/MM` y los totales del cuatrimestre

### Requirement: Botón de descarga de PDF en la vista de Asistencias
La vista `/cursos/[cursoId]/asistencias` SHALL mostrar en su barra de herramientas un botón o enlace **"Descargar PDF"** visible tanto en desktop como en mobile que inicie la descarga directa de `/api/cursos/[cursoId]/asistencias/pdf`.

#### Scenario: Acceso al botón Descargar PDF desde Asistencias en desktop y mobile
- **WHEN** el docente abre `/cursos/[cursoId]/asistencias` en viewport desktop (`1440px`) o mobile (`390px`)
- **THEN** visualiza el enlace **"Descargar PDF"** apuntando a `/api/cursos/[cursoId]/asistencias/pdf` y al descargarlo obtiene un documento `.pdf` válido del curso
