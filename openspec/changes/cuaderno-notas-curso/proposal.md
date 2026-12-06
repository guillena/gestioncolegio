# Proposal

## Why

Los docentes necesitan un espacio propio dentro de cada curso para anotar recordatorios, pendientes para la próxima clase, acuerdos pedagógicos o notas de concepto sin depender de papeles sueltos ni aplicaciones externas. Un cuaderno único por curso con formato básico y listas de tareas tildables resuelve esa necesidad sin sumar pasos de gestión.

## What Changes

- Agregar un campo opcional `notas` (`String?`) en el modelo `Curso` de PostgreSQL (con su migración Prisma y actualización de `prisma/seed.ts`).
- Incorporar la 4.ª pestaña **`Notas`** (`/cursos/[cursoId]/notas`) en `CursoHeader` y el botón de acceso rápido **`Notas`** en las tarjetas de Inicio (`/`).
- Proveer un editor WYSIWYG minimalista por curso (basado en TipTap) con barra de herramientas acotada a:
  - Tipo de bloque: **Normal**, **Título 1**, **Título 2**, **Título 3**.
  - Énfasis: **Negrita**, **Cursiva**.
  - Listas: **Viñetas**, **Lista numerada** y **Lista de tareas con casillas tildables `[x]`**.
- Soportar autoguardado automático tras pausar la escritura más botón de guardado manual con indicador de estado (`"Guardando..."` / `"Guardado"`), saneando el HTML en el servidor con una lista blanca estricta y validando pertenencia del curso a la cuenta autenticada.

### Out of Scope

- Múltiples notas separadas tipo tarjetas o historial de versiones por curso.
- Inserción de imágenes, tablas, enlaces externos, colores de fuente o adjuntos.
- Inclusión de las notas internas en la exportación a PDF o Excel del curso.

## Capabilities

### New Capabilities

- `cuaderno-notas-curso`: Cuaderno único de notas enriquecidas por curso con formato básico (títulos 1-3, normal, negrita, cursiva, viñetas, lista numerada y checklist tildable), autoguardado, sanitización HTML en servidor y aislamiento por cuenta.

### Modified Capabilities

*(Sin capacidades modificadas en `openspec/specs/`.)*

## Impact

- **Base de datos**: `prisma/schema.prisma` (`Curso.notas String?`), nueva migración SQL y `prisma/seed.ts`.
- **Dependencias**: `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-task-list`, `@tiptap/extension-task-item`.
- **Dominio, Servicios y Actions**: sanitizador HTML puro (`src/lib/domain/notas-curso.ts`), servicio `obtenerNotasCurso` / `guardarNotasCurso` (`src/lib/services/course-notes.ts`) y `guardarNotasCursoAction` (`src/app/actions.ts`).
- **Interfaz**: `src/app/cursos/[cursoId]/notas/page.tsx`, `NotasCursoClient.tsx`, `src/components/CursoHeader.tsx` y `src/app/InicioClient.tsx`.
- **Pruebas**: Vitest (sanitización + persistencia y aislamiento) y Playwright E2E (`e2e/course-notes.spec.ts` en desktop `1440×900` y mobile `390×844`).
