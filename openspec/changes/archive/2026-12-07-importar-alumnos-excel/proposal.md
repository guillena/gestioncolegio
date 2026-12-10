# Proposal

## Why

Cargar uno por uno los 25 a 35 alumnos de cada curso al inicio del ciclo lectivo resulta lento y propenso a errores de tipeo. Permitir importar la nómina de estudiantes desde un archivo Excel (`.xlsx`) con vista previa editable y validación previa ahorra tiempo en la puesta en marcha de cada curso y evita cargar datos erróneos o mezclados de otros cursos.

## What Changes

- **Botón y modal `Importar alumnos` en Asistencias y Calificaciones**:
  - Incorporar el botón `Importar alumnos` junto a `Agregar alumno` en `AusenciasClient.tsx` y `CalificacionesClient.tsx`, abriendo un modal reutilizable (`ImportarAlumnosModal.tsx`).
  - Comunicar explícitamente antes de subir el archivo que **la hoja seleccionada debe contener alumnos de un solo curso** e incluir un enlace para descargar una **plantilla `.xlsx` de ejemplo** (`Apellido | Nombre | DNI`).
- **Previsualización, selección de hoja y validación antes de guardar**:
  - Endpoint `POST /api/cursos/[cursoId]/alumnos/importar/preview` (autenticado, sin persistir cambios) que lee el `.xlsx` con `exceljs`:
    - Si el libro tiene más de una hoja, devuelve la lista de hojas y permite al docente elegir cuál importar para el curso.
    - Si la hoja seleccionada contiene una columna `Curso` / `División` con más de un curso distinto mezclado, bloquea con un error claro listando los cursos encontrados.
    - Detecta columnas separadas (`Apellido`, `Nombre`, `DNI`) o columna única (`Alumno`/`Estudiante` con formato `"APELLIDO, Nombre"`).
    - Detecta alumnos duplicados contra el curso actual (por DNI o por `Apellido + Nombre` normalizado) y los marca como *"Ya existe en el curso"*, destildados por defecto.
  - En la vista previa, el docente puede **editar inline** Apellido, Nombre y DNI de cualquier fila, tildar/destildar alumnos y ver el estado de validación en tiempo real.
- **Confirmación atómica y resumen**:
  - Endpoint `POST /api/cursos/[cursoId]/alumnos/importar` (o Server Action) que inserta los alumnos seleccionados en una transacción Prisma y devuelve el resumen claro de cuántos alumnos se importaron, refrescando automáticamente Asistencias y Calificaciones.

## Out of Scope

- **Importación de notas o asistencias históricas**: Solo se importa la nómina de alumnos (`apellido`, `nombre`, `documento`).
- **Importación masiva de múltiples cursos a la vez**: Cada importación corresponde a un único curso destino.
- **Formatos antiguos `.xls` o `.csv`**: Se soporta `.xlsx` (Excel moderno).
- **Base de datos**: Sin cambios en `prisma/schema.prisma`, migraciones ni `prisma/seed.ts`.

## Capabilities

### New Capabilities

- `importar-alumnos-excel`: Importación de alumnos de un curso desde archivos Excel `.xlsx` con aviso de curso único, selector de hoja en libros multi-hoja, validación de curso único por hoja, detección de duplicados, vista previa editable y confirmación con resumen de resultado.

### Modified Capabilities

<!-- Sin capacidades existentes modificadas. -->

## Impact

- **Servicios**: nuevo `src/lib/services/student-import.ts` (parser/validador `.xlsx` con `exceljs`, generador de plantilla y persistencia transaccional).
- **API**: `src/app/api/cursos/[cursoId]/alumnos/importar/preview/route.ts`, `src/app/api/cursos/[cursoId]/alumnos/importar/route.ts`, y `src/app/api/plantillas/alumnos/route.ts` (plantilla `.xlsx`).
- **UI**: nuevo `src/components/ImportarAlumnosModal.tsx` integrado en `AusenciasClient.tsx` y `CalificacionesClient.tsx`.
- **Pruebas**: tests unitarios/integración en Vitest y E2E en Playwright (`desktop` 1440px y `mobile` 390px).
