# Design

## Context

En `src/app/cursos/CursosClient.tsx`, el campo **Año escolar** (`#curso-anio`) dentro del modal compartido de creación y edición de cursos es actualmente un `<input>` libre. Ver [proposal.md](./proposal.md) y [spec.md](./specs/institutions-and-cycles/spec.md).

## Goals / Non-Goals

**Goals:**
- Ofrecer únicamente la lista cerrada de `1°` a `7°` en el selector de **Año escolar** de alta y edición de cursos.
- Soportar sin fricción la edición de cursos ya cargados en base de datos con formatos anteriores (`"1ro"`, `"2do"`, `"3ro"`, `"1º"`, etc.) normalizándolos al valor equivalente con `°`.

**Non-Goals:**
- Cambios en `prisma/schema.prisma`, migraciones SQL ni modificación de datos semilla existentes.

## Decisions

### 1. Constante de dominio `ANIOS_ESCOLARES` y helper `normalizarAnioEscolar`
En `src/lib/domain/materias-secundaria.ts` (módulo de catálogos curriculares de secundaria):
- `export const ANIOS_ESCOLARES = ["1°", "2°", "3°", "4°", "5°", "6°", "7°"] as const;`
- `export function normalizarAnioEscolar(valor: string): string`: extrae el dígito inicial `1..7` si coincide con `^([1-7])\s*(?:ro|do|to|mo|er|º|°)?$` (case-insensitive) y devuelve `${digito}°`; si está vacío devuelve `"1°"`.

### 2. Reemplazo por `<select id="curso-anio">` en `CursosClient.tsx`
- Al abrir modal en modo creación (`openCreateModal`): inicializa `anioEscolar` en `"1°"`.
- Al abrir modal en modo edición (`openEditModal`): inicializa `anioEscolar` con `normalizarAnioEscolar(curso.anioEscolar)`. Si un curso histórico tuviera un texto atípico que no mapea a `1°..7°`, se incluye dinámicamente como `<option>` temporal para no perder su valor hasta que el usuario elija uno de `1°..7°`.

### 3. Impacto en base de datos y estrategia de pruebas
- **Base de datos y `prisma/seed.ts`**: sin cambios en esquema ni migraciones (`Curso.anioEscolar` permanece `String`).
- **Vitest (`src/lib/domain/__tests__/materias-secundaria.test.ts`)**: validar `ANIOS_ESCOLARES` (`1°`..`7°`) y `normalizarAnioEscolar` (`"2do"` → `"2°"`, `"7mo"` → `"7°"`, `""` → `"1°"`).
- **Playwright** en `desktop` (`1440×900`) y `mobile` (`390×844`): actualizar `e2e/institutions-and-cycles.spec.ts` y `e2e/materias-secundaria.spec.ts` para usar `selectOption` sobre **Año escolar \***, verificando la presencia exacta de las 7 opciones (`1°` a `7°`) tanto en alta como en edición.

## Risks / Trade-offs

- **Riesgo**: Tests E2E previos que usaban `.fill("2do")` o `.fill("3ro")` sobre `<input id="curso-anio">` fallarían al pasar a `<select>` → **Mitigación**: Actualizar ambos tests E2E identificados (`e2e/institutions-and-cycles.spec.ts` y `e2e/materias-secundaria.spec.ts`) en este cambio.
