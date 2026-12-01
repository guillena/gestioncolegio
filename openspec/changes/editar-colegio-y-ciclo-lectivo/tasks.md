# Tasks

## 1. Servicios, Server Actions y Pruebas de Integración

- [x] 1.1 Implementar `actualizarInstitucion` y `actualizarCicloLectivo` en `src/lib/services/institutions-and-cycles.ts` y exponer `actualizarInstitucionAction` y `actualizarCicloLectivoAction` en `src/app/actions.ts` con revalidación de `/colegios`, `/ciclos` y `/cursos` (`"layout"`), ampliando `src/lib/services/__tests__/institutions-and-cycles.test.ts` para verificar edición exitosa, rechazo de duplicados y rechazo de rangos de fechas inválidos con `npx vitest run`.

## 2. Interfaz de Edición Inline (`/colegios` y `/ciclos`)

- [x] 2.1 Agregar edición inline responsive en `src/app/colegios/ColegiosClient.tsx` (botón Editar, formulario inline con Guardar/Cancelar y manejo de error de duplicado) y en `src/app/ciclos/CiclosClient.tsx` (botón Editar, formulario inline de año y fechas C1/C2 con Guardar/Cancelar y validación de rangos), verificando que los cambios se reflejen inmediatamente en `/colegios`, `/ciclos` y `/cursos`.

## 3. Pruebas E2E (Playwright) y Build de Verificación

- [x] 3.1 Ampliar `e2e/institutions-and-cycles.spec.ts` para cubrir edición de nombre de colegio y edición de fechas de ciclo lectivo (incluyendo validación de rango inválido) en viewports desktop (`1440×900`) y mobile (`390×844`), y verificar todo con `npx vitest run`, `npx playwright test` y `npm run build` sin errores.
