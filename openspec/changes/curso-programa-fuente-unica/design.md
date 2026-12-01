# Design

## Context

En la implementación inicial, `Curso` duplicaba `anioEscolar` y `asignatura` respecto de `Programa` y permitía `programaId` nulo o de un año escolar distinto. Ver `proposal.md` para la motivación.

## Goals / Non-Goals

**Goals:**
- Establecer `Programa` como única fuente de verdad para `anioEscolar` y `asignatura`.
- Simplificar el formulario de alta de cursos (`/cursos`) eliminando los inputs redundantes de `Año escolar` y `Asignatura`.
- Mantener la invariante de dominio: `Programa → Unidad → NAP` sigue desacoplado de cuatrimestres y actividades anuales.

**Non-Goals:**
- Permitir cursos huérfanos sin programa asociado.
- Introducir versionado de programas o autenticación.

## Decisions

### 1. Cambio en el esquema de Base de Datos y Migración Prisma
- **Modelo `Curso` (`prisma/schema.prisma`)**:
  - Eliminar las columnas `anioEscolar` y `asignatura`.
  - Cambiar `programaId String?` → `programaId String` (`NOT NULL`) con `onDelete: Restrict` (para impedir borrar un programa que ya tiene cursos dictándose).
  - Reemplazar `@@unique([anioEscolar, asignatura, division, anioLectivo])` por `@@unique([programaId, division, anioLectivo])`.
- **Migración segura**:
  - Crear una migración Prisma (`prisma migrate dev --name curso_programa_fuente_unica`). Si en la base de desarrollo existieran cursos antiguos sin `programaId` (ej. de ejecuciones previas de tests), la migración o el paso previo elimina/normaliza registros sin programa antes de aplicar `NOT NULL`, y luego se ejecuta `npx prisma db seed` actualizado.

### 2. Ajustes en Servicios, Validación y UI
- **`cursoSchema` (`src/lib/validations/schemas.ts`)**: exigir `programaId` (no vacío), `division` (default `""`), `anioLectivo` (`2000..2100`) y `docenteId` opcional.
- **`academic-structure.ts`**:
  - `listarCursos` y `obtenerCursoDetalle` incluyen siempre `programa` y ordenan por `anioLectivo desc`, `programa.anioEscolar asc`, `programa.asignatura asc`, `division asc`.
  - `asignarProgramaACurso` deja de aceptar `null` (solo permite cambiar a otro `programaId` válido).
- **UI (`/cursos`, `/cursos/[cursoId]`, `CursoHeader`)**:
  - El formulario de `/cursos` muestra un selector obligatorio de **Programa curricular** (mostrando `Año escolar · Asignatura — Nombre`), junto con **División**, **Año lectivo** y **Docente**.
  - Si no hay programas cargados, muestra un aviso con enlace directo a `/programas`.
  - `CursoHeader` y las tarjetas de curso renderizan `curso.programa.anioEscolar` y `curso.programa.asignatura`.

### 3. Estrategia de Pruebas (Vitest + Playwright E2E)
- **Vitest**: actualizar pruebas de integración en `src/lib/services/__tests__/` para crear cursos a partir de `programaId`, verificar el rechazo de curso sin `programaId` y la prevención de duplicados por `(programaId, division, anioLectivo)`.
- **Playwright E2E**: actualizar `e2e/academic-structure.spec.ts` y `e2e/curriculum-program.spec.ts` para verificar el flujo natural `Programa → Curso` (sin campos duplicados) y el rechazo de duplicados tanto en viewport desktop (`1440×900`) como mobile (`390×844`).

## Risks / Trade-offs

- **[Riesgo] Usuarios que intentan crear un curso antes de crear el programa** → **Mitigación**: Mostrar en `/cursos` un enlace claro `"Crear nuevo programa"` junto al selector de programas para que el flujo sea inmediato e intuitivo.
- **[Riesgo] `onDelete: Restrict` en `Curso.programa`** → **Mitigación**: Protege la integridad referencial evitando que la eliminación accidental de un programa deje cursos sin año escolar ni asignatura.
