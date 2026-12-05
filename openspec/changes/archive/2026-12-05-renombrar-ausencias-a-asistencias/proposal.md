# Proposal

## Why

La aplicación utiliza actualmente el término **"Ausencias"** en enlaces, textos visibles y en la ruta `/cursos/[cursoId]/ausencias`, aunque parte de la interfaz (`CursoHeader`, `login`, `layout`, `Cursos`) ya fue migrada a **"Asistencias"**. Unificar toda la nomenclatura visible y la ruta hacia **"Asistencias"** alinea la terminología con el vocabulario docente habitual y elimina inconsistencias en la experiencia de usuario.

## What Changes

- **Unificación de textos visibles en la UI**:
  - Reemplazar `"Ausencias"` / `"ausencias"` por `"Asistencias"` / `"asistencias"` en los botones, subtítulos y mensajes de `src/app/InicioClient.tsx` y en el mensaje de error de `AusenciasClient.tsx` (`"No se pudo guardar la asistencia."`).
  - Confirmar consistencia en `CursoHeader.tsx`, `login/page.tsx`, `layout.tsx` y `CursosClient.tsx`.
- **Ruta canónica `/cursos/[cursoId]/asistencias` con redirección compatible**:
  - Exponer la vista de toma de asistencia en `/cursos/[cursoId]/asistencias` y actualizar todos los enlaces internos (`InicioClient.tsx`, `CursoHeader.tsx`, `cursos/[cursoId]/page.tsx` y `revalidatePath` en `src/app/actions.ts`).
  - Mantener `/cursos/[cursoId]/ausencias` como redirección directa a `/cursos/[cursoId]/asistencias` para no romper enlaces ni marcadores previos.
- **Actualización de pruebas E2E**:
  - Actualizar los selectores y aserciones de URL/texto en `e2e/` (`attendance-tracking.spec.ts`, `contents-and-grading.spec.ts`, `dias-sin-clase.spec.ts`, `final-report.spec.ts`, `inicio-acceso-rapido.spec.ts`, `institutions-and-cycles.spec.ts`, `multi-tenant.spec.ts`).

## Out of Scope

- **Modelo de base de datos y nombres internos de Prisma**: No se renombra la tabla `Ausencia` ni el enum `TipoAusencia` en `prisma/schema.prisma` (evita migraciones destructivas innecesarias).
- **Estados individuales de celda y motivos**: Se mantienen sin cambios `"Ausente"` (`A`) como estado de falta del alumno y `"Ausencia docente"` como motivo de día sin clase.

## Capabilities

### New Capabilities

<!-- Ninguna; se actualiza la capacidad existente `attendance-tracking`. -->

### Modified Capabilities

- `attendance-tracking`: Renombrar la terminología visible de la sección de **"Ausencias"** a **"Asistencias"** y establecer `/cursos/[cursoId]/asistencias` como ruta canónica con redirección compatible desde `/cursos/[cursoId]/ausencias`.

## Impact

- **Rutas y componentes UI**: `src/app/cursos/[cursoId]/asistencias/page.tsx`, `src/app/cursos/[cursoId]/ausencias/page.tsx` (redirect), `src/app/cursos/[cursoId]/page.tsx`, `src/app/InicioClient.tsx`, `src/components/CursoHeader.tsx`, `src/app/actions.ts`.
- **Pruebas E2E**: Suite de Playwright en `e2e/` verificando desktop (`1440px`) y mobile (`390px`).
