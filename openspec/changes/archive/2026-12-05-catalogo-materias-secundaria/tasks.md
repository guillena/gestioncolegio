# Tasks

## 1. Catálogo de Dominio y Filtrado sin Tildes

- [x] 1.1 Crear `src/lib/domain/materias-secundaria.ts` con `MATERIAS_SECUNDARIA_ARGENTINA` y `filtrarMateriasSecundaria(query)` (normalización NFD insensible a mayúsculas y tildes) junto con sus pruebas unitarias en `src/lib/domain/__tests__/materias-secundaria.test.ts`; verificar ejecutando `npx vitest run src/lib/domain/__tests__/materias-secundaria.test.ts`.

## 2. Combobox de Materia en Alta y Edición de Cursos

- [x] 2.1 Actualizar el campo **`Materia *`** en `src/app/cursos/CursosClient.tsx` para ofrecer el desplegable autocompletable de materias comunes y entrada de texto libre tanto en creación como en edición de cursos; verificar con `npx tsc --noEmit` sin errores.

## 3. Verificación E2E (Playwright)

- [x] 3.1 Crear `e2e/materias-secundaria.spec.ts` comprobando despliegue del catálogo, filtrado sin tildes, selección en un clic y guardado de una materia personalizada en edición, y verificar ejecutando `npx playwright test e2e/materias-secundaria.spec.ts e2e/institutions-and-cycles.spec.ts` en viewports desktop (`1440×900`) y mobile (`390×844`).
