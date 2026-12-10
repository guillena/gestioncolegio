# Design

## Context

En `src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx`, el bloque condicional `{mostrarArchivados && (<section data-testid="panel-alumnos-archivados">...)}` se renderiza actualmente **después** de `<section data-testid="lista-alumnos-activos">`. En cursos con 25–35 alumnos activos esto empuja a los alumnos archivados debajo del pliegue de la pantalla cuando se pulsa el botón **"Mostrar archivados"** ubicado en la barra superior (ver `proposal.md - Why`).

## Goals / Non-Goals

**Goals:**
- Renderizar `panel-alumnos-archivados` inmediatamente encima de `lista-alumnos-activos` (debajo de la barra de herramientas, la nota explicativa y las alertas de error, si las hubiera) cuando `mostrarArchivados` es `true`.
- Verificar geométricamente en Playwright que la coordenada vertical (`boundingBox().y`) de `panel-alumnos-archivados` sea menor que la de `lista-alumnos-activos` en viewports desktop (`1440×900`) y mobile (`390×844`).

**Non-Goals:**
- No requiere modificaciones de base de datos, migraciones Prisma ni cambios en `prisma/seed.ts`.
- No altera endpoints, Server Actions ni servicios de dominio.

## Decisions

1. **Orden de bloques en `AlumnosCursoClient.tsx`**:
   - *Decisión*: Ubicar `{mostrarArchivados && (<section data-testid="panel-alumnos-archivados">...</section>)}` justo antes del bloque `{activos.length === 0 ? (...) : (<section data-testid="lista-alumnos-activos">...</section>)}`.
   - *Racional*: Mantiene la proximidad espacial entre el botón toggle `btn-toggle-archivados` de la barra superior y el panel que dicho botón controla, respetando además el orden natural de tabulación por teclado y lectura en móvil.
   - *Alternativa descartada*: Hacer scroll programático hacia el final de la página al pulsar `Mostrar archivados` — desorienta al usuario y lo aleja de la barra superior donde está el botón `Ocultar archivados`.

## Risks / Trade-offs

- **[Risk] Desplazamiento hacia abajo de la lista activa mientras el panel de archivados está abierto** → *Mitigation*: El panel está oculto por defecto (`mostrarArchivados = false`) y solo ocupa espacio cuando el docente pide explícitamente ver los archivados, pudiendo cerrarse en un clic desde `Ocultar archivados`.

## Migration Plan

1. **Impacto en base de datos y migraciones**: Nulo (sin cambios en `prisma/schema.prisma`, migraciones ni `prisma/seed.ts`).
2. **Estrategia de pruebas E2E con Playwright**:
   - Actualizar `e2e/archivar-estudiantes.spec.ts` para verificar, al pulsar `btn-toggle-archivados`, que `panel-alumnos-archivados` y `lista-alumnos-activos` son visibles y que `archBox.y < activosBox.y` tanto en el proyecto `desktop` (`1440×900`) como en `mobile` (`390×844`), además de comprobar que al pulsar `Ocultar archivados` el panel superior se cierra.
