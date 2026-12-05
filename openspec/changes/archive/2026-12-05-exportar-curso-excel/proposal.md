# Proposal

## Why

Actualmente los docentes solo pueden descargar el Informe Final en PDF, pero necesitan también disponer de los datos completos del curso (Informe Final, Asistencias de ambos cuatrimestres y Calificaciones de ambos cuatrimestres) en una planilla Excel editable (`.xlsx`) para resguardo, auditoría o entrega a directivos y preceptores.

## What Changes

- **Endpoint protegido de exportación Excel**:
  - Incorporar `GET /api/cursos/[cursoId]/excel` protegido por sesión y aislamiento por usuario (`401` sin sesión, `404` si el curso no pertenece al usuario).
  - Generar un libro `.xlsx` con **`exceljs`** estilizado con la paleta de Sin Planilla (`#0A58A8` en encabezados, `#E9EEF4` en subtítulos, notas `< 7` en rojo y días sin clase grisados) y nombre de archivo descriptivo (`{Año}_{División}_{Materia}_{Ciclo}.xlsx`).
- **Libro consolidado de 3 hojas (con ambos cuatrimestres juntos lado a lado)**:
  - **Hoja `Informe Final`**: bloque de metadatos del curso y las 16 columnas oficiales (con guiones `———` en Diciembre/Febrero para alumnos aprobados en cursada y notas `< 7` resaltadas en rojo).
  - **Hoja `Asistencias`**: una sola tabla continua con el **1.º Cuatrimestre** a la izquierda y el **2.º Cuatrimestre** a la derecha (sin repetir los nombres de los estudiantes), con columna `Alumno` fija, días sin clase marcados con `—` y motivo en el encabezado, estados `A`/`J`/`T` y totales por cuatrimestre (`Aus.`, `Just.`, `Tar.`).
  - **Hoja `Calificaciones`**: una sola tabla continua con el **1.º Cuatrimestre** a la izquierda y el **2.º Cuatrimestre** a la derecha (sin repetir los nombres de los estudiantes), con columna `Alumno` fija, contenidos (Fecha, Unidad romana, Tipo y NAP), notas por alumno (`< 7` en rojo), `Prom.`, `Final` y `Estado` de cada cuatrimestre.
- **Botón `Descargar Excel` en la cabecera del curso**:
  - Agregar el botón de descarga directa en `CursoHeader.tsx` para que esté disponible en 1 clic desde *Asistencias*, *Calificaciones* e *Informe Final*.

## Out of Scope

- **Importación desde Excel**: No se implementa carga masiva de alumnos, asistencias ni notas desde `.xlsx`.
- **Exportación multi-curso en un solo archivo**: Cada descarga corresponde a un curso individual.
- **Base de datos**: Sin cambios en `prisma/schema.prisma`, migraciones ni `prisma/seed.ts`.

## Capabilities

### New Capabilities

- `exportar-excel`: Exportación autenticada de un curso completo a un archivo Excel `.xlsx` con tres hojas (`Informe Final`, `Asistencias` C1+C2 y `Calificaciones` C1+C2), accesible desde la cabecera del curso.

### Modified Capabilities

<!-- Sin capacidades existentes modificadas. -->

## Impact

- **Dependencia**: agregar `exceljs` en `package.json`.
- **Backend / API**: nuevo servicio/builder `src/lib/services/course-excel.ts` y endpoint `src/app/api/cursos/[cursoId]/excel/route.ts`.
- **UI**: botón `Descargar Excel` en `src/components/CursoHeader.tsx`.
- **Pruebas**: test unitario/integración validando el `.xlsx` generado (hojas, encabezados y valores) y test E2E en Playwright (`desktop` 1440px y `mobile` 390px) verificando autorización (`401`) y descarga válida.
