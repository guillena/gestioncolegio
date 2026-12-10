# Design

## Context

Cada curso (`Curso`) cuenta hoy con 3 subvistas operativas bajo `/cursos/[cursoId]/` (`asistencias`, `calificaciones`, `informe-final`) renderizadas con `CursoHeader.tsx` y enlazadas desde `InicioClient.tsx`. No existe aún un campo ni editor para apuntes libres del docente por curso. Ver [proposal.md](./proposal.md) y [spec.md](./specs/cuaderno-notas-curso/spec.md).

## Goals / Non-Goals

**Goals:**
- Agregar persistencia simple (`Curso.notas String?` + `notasUpdatedAt DateTime?`) con una migración aditiva sin riesgo para datos existentes.
- Implementar un editor WYSIWYG fluido y estable en desktop y mobile mediante TipTap (`immediatelyRender: false` para SSR en Next.js 15).
- Garantizar seguridad frente a XSS sanitizando el HTML en el servidor con una lista blanca estricta antes de persistir.

**Non-Goals:**
- Colaboración simultánea en tiempo real (cada cuenta tiene un único docente propietario).
- Exportar `Curso.notas` en PDF o Excel.

## Decisions

### 1. Esquema de base de datos y migración (`prisma/schema.prisma`)
Se agregan dos campos opcionales al modelo `Curso`:
- `notas String?` (HTML sanitizado del cuaderno, hasta `50.000` caracteres).
- `notasUpdatedAt DateTime?` (fecha/hora de última edición real de la nota para mostrar `"Guardado"` con hora).
- **Migración SQL** (`prisma/migrations/<timestamp>_cuaderno_notas_curso/migration.sql`): `ALTER TABLE "Curso" ADD COLUMN "notas" TEXT, ADD COLUMN "notasUpdatedAt" TIMESTAMP(3);` (100% no destructiva).
- **`prisma/seed.ts`**: incluye una nota inicial de ejemplo con título, viñetas y checklist en el curso semilla (`2do 2da — Geografía`).

### 2. Editor WYSIWYG con TipTap (`@tiptap/react`)
**Alternativas descartadas**:
- `contentEditable` + `document.execCommand`: API deprecada con comportamientos inconsistentes en listas y títulos sobre Android/iOS.
- Markdown crudo: obliga al docente a recordar sintaxis en vez de ver el formato directo.

**Elección**: `@tiptap/react` + `@tiptap/starter-kit` (habilitando solo `heading` niveles `[1, 2, 3]`, `paragraph`, `bold`, `italic`, `bulletList`, `orderedList`, `listItem`, `hardBreak`, `history` y desactivando `codeBlock`, `blockquote`, `horizontalRule`, `strike`, `code`) + `@tiptap/extension-task-list` + `@tiptap/extension-task-item` (`nested: false`).
- Se configura `immediatelyRender: false` en `useEditor` para evitar hydration mismatches en Next.js 15 / React 19.
- Barra de herramientas compacta y responsive:
  1. `<select aria-label="Formato de texto">` con opciones `Normal`, `Título 1`, `Título 2`, `Título 3`.
  2. Botones con `aria-label` y estado activo: `Negrita`, `Cursiva`, `Lista con viñetas`, `Lista numerada`, `Lista de tareas`.
  3. Indicador de estado (`Sin cambios` / `Cambios sin guardar...` / `Guardando...` / `Guardado`) + botón `Guardar` manual.
- Autoguardado con debounce de `1000ms` tras cambios del usuario (además de guardado inmediato al pulsar `Guardar`).

### 3. Sanitización HTML estricta en dominio (`src/lib/domain/notas-curso.ts`)
Se implementa un sanitizador determinístico sin dependencias nativas pesadas (`sanitizarHtmlNotasCurso(html: string): string`) que:
- Elimina por completo bloques peligrosos (`<script>`, `<style>`, `<iframe>`, `<object>`, `<embed>`, `<svg>`, `<math>`) junto con su contenido.
- Permite únicamente las etiquetas `p`, `h1`, `h2`, `h3`, `strong`, `b` (normalizado a `strong`), `em`, `i` (normalizado a `em`), `ul`, `ol`, `li`, `br`, `label`, `input`, `div`, `span` acotados a la estructura de `taskList` de TipTap — y aún más limpio: conserva solo atributos seguros de lista de tareas (`data-type="taskList"`, `data-type="taskItem"`, `data-checked="true"|"false"`, `<input type="checkbox" checked>`), descartando cualquier `on*`, `style`, `href`, `src` o atributo arbitrario.
- Si el documento resultante no tiene texto visible ni ítems, normaliza a `""`.

### 4. Servicio, Server Action y Aislamiento Multi-tenant
- `src/lib/services/course-notes.ts`:
  - `obtenerNotasCurso(usuarioId, cursoId)` verifica propiedad (`institucion: { usuarioId }`) y retorna `{ notas, notasUpdatedAt }` o `null`.
  - `guardarNotasCurso(usuarioId, cursoId, rawHtml)` valida longitud máxima, invoca `assertCursoOwnership(cursoId, usuarioId)`, sanea con `sanitizarHtmlNotasCurso` y actualiza `notas` y `notasUpdatedAt`.
- `guardarNotasCursoAction(cursoId, html)` en `src/app/actions.ts` exige `requireSession()` y revalida `/cursos/${cursoId}/notas`.

### 5. Estrategia de pruebas (Vitest y Playwright)
- **Vitest**:
  - `src/lib/domain/__tests__/notas-curso.test.ts`: verifica preservación de `h1..h3`, `p`, `strong`, `em`, `ul`, `ol`, `li` y `taskList`/`taskItem` (`data-checked`), y eliminación total de `<script>`, `onerror`, `onclick`, `<iframe>` y etiquetas fuera de lista blanca.
  - `src/lib/services/__tests__/course-notes.test.ts`: verifica guardado, lectura y bloqueo `ForbiddenResourceError` desde otro `usuarioId`.
- **Playwright (`e2e/course-notes.spec.ts`)** en `desktop` (`1440×900`) y `mobile` (`390×844`):
  - Navegar desde Inicio (`/`) mediante el botón rápido **Notas** hacia `/cursos/[cursoId]/notas`.
  - Aplicar **Título 2**, **Negrita**, **Cursiva**, **Viñetas**, **Lista numerada** y **Lista de tareas** tildando una casilla, verificar indicador `"Guardado"`, recargar la página y comprobar que todo el formato y el tilde persisten, además de validar aislamiento `404` desde otra cuenta.

## Risks / Trade-offs

- **Riesgo**: Estilos de listas y encabezados reseteados por Tailwind Preflight dentro del editor → **Mitigación**: Definir estilos dedicados `.notas-editor-content` en `src/app/globals.css` para `h1`, `h2`, `h3`, `p`, `ul`, `ol` y `ul[data-type="taskList"]` con alineación limpia de checkboxes.
- **Riesgo**: Bloqueo de `prisma generate` en Windows si hay otro proceso Node corriendo → **Mitigación**: Aplicar la migración SQL con `npx prisma migrate deploy` y regenerar el cliente deteniendo procesos previos si fuera necesario.
