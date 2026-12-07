# Proposal

## Why

Actualmente los docentes pueden descargar en PDF únicamente el **Informe Final** del curso, mientras que el detalle fecha por fecha de **Asistencias** (`Ausente`, `Justificada`, `Tarde` y días sin clase) solo está disponible dentro de la hoja `"Asistencias"` del libro Excel completo. Contar con una exportación directa a PDF desde la sección de Asistencias permite imprimir, archivar o entregar en secretaría/preceptoría la planilla de presentismo del curso lista para firmar en formato A4 apaisado.

## What Changes

- **Generación de planilla de Asistencias en PDF (`GET /api/cursos/[cursoId]/asistencias/pdf`)**:
  - Endpoint autenticado con aislamiento multiusuario (`401` sin sesión, `404` si el curso no pertenece al usuario autenticado, `400` si el parámetro opcional `cuatrimestre` no es `1` ni `2`).
  - Documento PDF en formato **A4 apaisado** generado con `jsPDF` + `jspdf-autotable` (sin nuevas dependencias externas), incluyendo por defecto ambos cuatrimestres (`1.º Cuatrimestre` y `2.º Cuatrimestre` en secciones/páginas separadas) o únicamente el cuatrimestre solicitado mediante `?cuatrimestre=1|2`.
  - Encabezado institucional del curso (institución, asignatura, docente, año/división, ciclo lectivo, horarios, cuatrimestre, clases efectivas y fecha de emisión), grilla de alumnos activos con marcas `A` (rojo), `J` (azul), `T` (ámbar), columnas de días sin clase sombreadas con `—` y motivo abreviado, totales `Aus.`, `Just.` y `Tar.` por estudiante, referencia de códigos/días sin clase y espacio de firma del docente.
  - Paginación horizontal automática en bloques legibles cuando un cuatrimestre supere el máximo de columnas de fechas por ancho de hoja A4.
- **Acción directa en la interfaz de Asistencias**:
  - Incorporar el botón/enlace **"Descargar PDF"** en la barra superior de `/cursos/[cursoId]/asistencias`, accesible tanto en `desktop` como en `mobile`.

## Out of Scope

- **Exportación PDF de la grilla de Calificaciones o del cuaderno de Notas**: Este cambio abarca exclusivamente la planilla de Asistencias.
- **Incluir alumnos archivados en el PDF de Asistencias**: La planilla refleja la nómina activa del curso (`archivadoAt = null`), consistente con la vista de Asistencias e Informe Final.
- **Cambios en el esquema de base de datos**: No requiere modificaciones en `prisma/schema.prisma` ni migraciones.

## Capabilities

### New Capabilities

<!-- Ninguna; se extiende la capacidad existente attendance-tracking. -->

### Modified Capabilities

- `attendance-tracking`: Agregar descarga autenticada del PDF de Asistencias en formato A4 apaisado (`GET /api/cursos/[cursoId]/asistencias/pdf`) y botón **"Descargar PDF"** en la vista `/cursos/[cursoId]/asistencias` (desktop y mobile).

## Impact

- **Servicios**: Nuevo servicio `src/lib/services/attendance-pdf.ts` y pruebas de integración `src/lib/services/__tests__/attendance-pdf.test.ts`.
- **API**: Nueva ruta `src/app/api/cursos/[cursoId]/asistencias/pdf/route.ts`.
- **UI**: `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx`.
- **Pruebas E2E**: Escenarios Playwright en `desktop` (`1440px`) y `mobile` (`390px`).
