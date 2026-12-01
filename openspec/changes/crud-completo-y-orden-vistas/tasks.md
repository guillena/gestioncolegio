# Tasks

## 1. Servicios, Server Actions y Pruebas de Integración (Vitest)

- [x] 1.1 Implementar `actualizarCurso`, `eliminarCurso`, `eliminarInstitucion`, `eliminarCicloLectivo`, `actualizarDocente` y `eliminarDocente` en `src/lib/services/institutions-and-cycles.ts` (bloqueando borrado de colegio/ciclo con cursos asociados) y exponer sus Server Actions en `src/app/actions.ts`, ampliando `src/lib/services/__tests__/institutions-and-cycles.test.ts` y verificando que pasen con `npx vitest run`.

## 2. Vistas Responsive, Edición/Borrado y Orden de Tarjetas

- [x] 2.1 Actualizar `src/app/colegios/ColegiosClient.tsx`, `src/app/ciclos/CiclosClient.tsx`, `src/app/docentes/DocentesClient.tsx` y `src/app/cursos/CursosClient.tsx` para: mover las tarjetas de creación debajo del listado de ítems en las 4 vistas, igualar el estilo de los botones `Ausencias` y `Calificaciones` en las tarjetas de curso, agregar edición inline y borrado con confirmación en Cursos y Docentes, y agregar borrado seguro con confirmación en Colegios y Ciclos Lectivos.

## 3. Pruebas E2E (Playwright) y Build de Producción

- [x] 3.1 Ampliar `e2e/institutions-and-cycles.spec.ts` cubriendo orden de tarjetas (listado arriba, creación abajo), edición/borrado de docentes y cursos, estilo igualado de botones `Ausencias`/`Calificaciones` y borrado bloqueado/permitido de colegios y ciclos en viewports desktop (`1440×900`) y mobile (`390×844`), verificando todo con `npx vitest run`, `npx playwright test` y `npm run build` sin errores.
