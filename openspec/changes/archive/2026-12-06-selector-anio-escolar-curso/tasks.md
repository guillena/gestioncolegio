# Tasks

## 1. Dominio y Selector de Año Escolar en Cursos

- [x] 1.1 Agregar `ANIOS_ESCOLARES` (`1°` a `7°`) y `normalizarAnioEscolar` en `src/lib/domain/materias-secundaria.ts` con pruebas unitarias en `src/lib/domain/__tests__/materias-secundaria.test.ts`, y reemplazar el input `#curso-anio` por un `<select>` en `src/app/cursos/CursosClient.tsx` tanto en alta (`1°` por defecto) como en edición; verificar ejecutando `npx vitest run src/lib/domain/__tests__/materias-secundaria.test.ts` y `npx tsc --noEmit`.

## 2. Actualización y Verificación E2E (Playwright)

- [x] 2.1 Actualizar `e2e/materias-secundaria.spec.ts` y `e2e/institutions-and-cycles.spec.ts` para comprobar las 7 opciones (`1°` a `7°`) y seleccionar el año escolar en creación y edición de cursos, ejecutando `npx playwright test e2e/materias-secundaria.spec.ts e2e/institutions-and-cycles.spec.ts` en viewports desktop (`1440×900`) y mobile (`390×844`).
