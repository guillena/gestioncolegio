# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y el alcance. Actualmente parte de la UI (`CursoHeader.tsx`, `login/page.tsx`, `layout.tsx`, `CursosClient.tsx`) ya utiliza el término **"Asistencias"**, mientras que `InicioClient.tsx`, los mensajes de error en `AusenciasClient.tsx`, las rutas (`/cursos/[cursoId]/ausencias`) y los tests E2E todavía usan **"Ausencias"** / `/ausencias`.

## Goals / Non-Goals

**Goals:**
- Unificar todos los textos visibles de la sección a **"Asistencias"** / **"asistencias"**.
- Mover la página canónica a `src/app/cursos/[cursoId]/asistencias/page.tsx` manteniendo una redirección limpia en `src/app/cursos/[cursoId]/ausencias/page.tsx` para compatibilidad hacia atrás.
- Actualizar todos los enlaces internos, `revalidatePath` en Server Actions y aserciones E2E sin tocar la base de datos.

**Non-Goals:**
- No se renombran modelos ni enums de Prisma (`Ausencia`, `TipoAusencia`, `MotivoSinClase.AUSENCIA_DOCENTE`) ni las funciones internas de dominio/servicios para evitar migraciones y refactors sin valor para el usuario.
- No se cambian las etiquetas `"Ausente"` (`A`) ni `"Ausencia docente"`.

## Decisions

### 1. Ruta canónica `/cursos/[cursoId]/asistencias` + redirect en `/ausencias`
- **Decisión**: Crear `src/app/cursos/[cursoId]/asistencias/page.tsx` (reutilizando `AusenciasClient` o re-exportando desde `AsistenciasClient.tsx`), actualizar `src/app/cursos/[cursoId]/page.tsx` para redirigir a `/cursos/${cursoId}/asistencias`, y convertir `src/app/cursos/[cursoId]/ausencias/page.tsx` en un `redirect(\`/cursos/${cursoId}/asistencias\`)`.
- **Alternativa considerada**: Mantener la URL `/ausencias` y cambiar solo etiquetas de texto. Se optó por migrar también la URL con redirect porque la URL es visible en la barra del navegador y el redirect evita cualquier 404 en enlaces guardados.

### 2. Revalidación y enlaces internos
- **Decisión**: Actualizar todos los `href` (`CursoHeader.tsx`, `InicioClient.tsx`) y todos los `revalidatePath` en `src/app/actions.ts` de `/cursos/${cursoId}/ausencias` a `/cursos/${cursoId}/asistencias`.

### 3. Impacto en esquema de base de datos y migraciones
- **Ninguno**: No se modifica `prisma/schema.prisma`, no hay migraciones ni cambios en `prisma/seed.ts`.

### 4. Estrategia de pruebas E2E con Playwright
- Actualizar las aserciones de URL (`/\/asistencias$/`) y enlaces (`"Asistencias"`) en `e2e/attendance-tracking.spec.ts`, `e2e/contents-and-grading.spec.ts`, `e2e/dias-sin-clase.spec.ts`, `e2e/final-report.spec.ts`, `e2e/inicio-acceso-rapido.spec.ts`, `e2e/institutions-and-cycles.spec.ts` y `e2e/multi-tenant.spec.ts`.
- Agregar verificación explícita de que navegar a `/cursos/[id]/ausencias` redirige a `/cursos/[id]/asistencias` en desktop (`1440px`) y mobile (`390px`).

## Risks / Trade-offs

- **[Tests E2E o revalidaciones que sigan apuntando a `/ausencias`]** → Mitigación: buscar exhaustivamente `/ausencias` y `"Ausencias"` en `src/` y `e2e/` antes de cerrar la implementación y ejecutar Playwright en desktop y mobile.
