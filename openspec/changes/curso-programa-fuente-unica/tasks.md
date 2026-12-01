# Tasks

## 1. Esquema de Base de Datos, Migración y Seed

- [x] 1.1 Actualizar `prisma/schema.prisma` eliminando `anioEscolar` y `asignatura` de `Curso`, haciendo `programaId` obligatorio (`onDelete: Restrict`) y definiendo `@@unique([programaId, division, anioLectivo])`, aplicando la migración sobre PostgreSQL con `npx prisma migrate dev --name curso_programa_fuente_unica` y verificando la generación del cliente Prisma.
- [x] 1.2 Actualizar `prisma/seed.ts` para crear los cursos 2026 y 2027 referenciando únicamente `programaId`, `division` y `anioLectivo`, verificando su ejecución idempotente con `npx prisma db seed`.

## 2. Validaciones, Servicios y Pruebas de Integración

- [x] 2.1 Actualizar `cursoSchema` en `src/lib/validations/schemas.ts`, los servicios en `src/lib/services/academic-structure.ts` y las Server Actions en `src/app/actions.ts` para derivar `anioEscolar` y `asignatura` desde `Curso.programa` y rechazar cursos sin `programaId` o duplicados por `(programaId, division, anioLectivo)`.
- [x] 2.2 Actualizar las pruebas de integración en `src/lib/services/__tests__/` (`academic-structure.test.ts`, `curriculum-program.test.ts`, `temporal-planning.test.ts` y `activities-and-grading.test.ts`) y verificar que toda la suite pase con `npx vitest run`.

## 3. Interfaz de Cursos y Pruebas E2E (Playwright)

- [x] 3.1 Actualizar las vistas y componentes de cursos (`src/app/cursos/page.tsx`, `src/app/cursos/CursosClient.tsx`, `src/app/cursos/[cursoId]/page.tsx`, `src/app/cursos/[cursoId]/CursoProgramaClient.tsx`, `src/components/CursoHeader.tsx` y `src/app/docentes/DocentesClient.tsx`) para eliminar los inputs redundantes de `Año escolar` y `Asignatura` en el alta de curso, requerir la selección de un `Programa` y mostrar siempre el año escolar y asignatura derivados del programa.
- [x] 3.2 Actualizar las pruebas E2E en `e2e/academic-structure.spec.ts` y `e2e/curriculum-program.spec.ts` cubriendo el flujo `Programa → Curso`, el rechazo de duplicados y la ausencia de campos redundantes en viewports desktop (`1440×900`) y mobile (`390×844`), verificando que toda la suite pase con `npx playwright test` y que `npm run build` compile sin errores.
