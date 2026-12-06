# Tasks

## 1. Esquema Prisma, Migración, Seed y Dependencias de Editor

- [x] 1.1 Instalar `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-task-list` y `@tiptap/extension-task-item`, agregar `notas` (`String?`) y `notasUpdatedAt` (`DateTime?`) en `Curso` dentro de `prisma/schema.prisma`, crear la migración SQL correspondiente y actualizar `prisma/seed.ts`; verificar aplicando `npx prisma migrate deploy`, `npx prisma generate` y `npx prisma db seed`.

## 2. Sanitización de Dominio, Servicio Multi-tenant y Server Action

- [x] 2.1 Implementar `sanitizarHtmlNotasCurso` en `src/lib/domain/notas-curso.ts` y los servicios `obtenerNotasCurso` / `guardarNotasCurso` en `src/lib/services/course-notes.ts` junto a `guardarNotasCursoAction` en `src/app/actions.ts`, con sus pruebas en `src/lib/domain/__tests__/notas-curso.test.ts` y `src/lib/services/__tests__/course-notes.test.ts`; verificar ejecutando `npx vitest run src/lib/domain/__tests__/notas-curso.test.ts src/lib/services/__tests__/course-notes.test.ts`.

## 3. Pestaña Notas, Acceso Rápido en Inicio y Editor WYSIWYG

- [x] 3.1 Agregar la pestaña **Notas** en `src/components/CursoHeader.tsx` y el botón rápido **Notas** en `src/app/InicioClient.tsx`, definir estilos `.notas-editor-content` en `src/app/globals.css`, y construir `src/app/cursos/[cursoId]/notas/page.tsx` y `NotasCursoClient.tsx` con TipTap (`Normal`, `Título 1/2/3`, `Negrita`, `Cursiva`, `Viñetas`, `Lista numerada`, `Lista de tareas` tildable, autoguardado y botón `Guardar`); verificar con `npx tsc --noEmit` sin errores.

## 4. Verificación E2E (Playwright)

- [x] 4.1 Crear `e2e/course-notes.spec.ts` comprobando navegación desde Inicio y pestaña **Notas**, aplicación de títulos, negrita/cursiva, listas y casillas de tareas tildables, persistencia tras recargar y bloqueo `404` ante cursos ajenos, ejecutando `npx playwright test e2e/course-notes.spec.ts` en viewports desktop (`1440×900`) y mobile (`390×844`).
