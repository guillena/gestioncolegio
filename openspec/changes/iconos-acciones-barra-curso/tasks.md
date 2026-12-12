# Tasks

## 1. Componente Reutilizable de Botón de Icono con Tooltip

- [x] 1.1 Crear `src/components/TooltipIconButton.tsx` con renderizado exclusivo de icono, `aria-label` accesible, variantes visuales (`default`, `outline-primary`, `solid-primary`, `active`), soporte `aria-pressed` y tooltip flotante (`role="tooltip"`) posicionado dentro de los límites de la ventana al hacer hover o recibir foco, verificando tipado con `npx tsc --noEmit`
- [x] 1.2 Extender `src/components/TooltipIconButton.tsx` para soportar también enlaces descargables (`href` y `download`) con el mismo estilo de solo icono y tooltip flotante, verificando tipado con `npx tsc --noEmit`

## 2. Actualización de Barras de Herramientas en Asistencias, Calificaciones y Alumnos + E2E

- [x] 2.1 Reemplazar en `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` los botones de `Ver todas las fechas` / `Ver últimas fechas`, `Días sin clase`, `Importar alumnos` y `Agregar alumno` por `TooltipIconButton`, y actualizar/ejecutar `e2e/attendance-tracking.spec.ts` y `e2e/dias-sin-clase.spec.ts` verificando solo-icono, tooltips en hover y acciones en viewports desktop `1440px` y mobile `390px`
- [x] 2.2 Reemplazar en `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` y `src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx` los botones `Importar alumnos` y `Agregar alumno` por `TooltipIconButton`, y verificar en Playwright (`e2e/importar-alumnos-excel.spec.ts` y `e2e/archivar-estudiantes.spec.ts`) la visualización de solo icono, aparición de tooltips en hover y ejecución de cada acción en desktop `1440px` y mobile `390px`
- [ ] 2.3 Convertir a `TooltipIconButton` el enlace `Descargar PDF` en `AusenciasClient.tsx`, los botones `Mostrar promedio` / `Ocultar promedio` y `Ver estructura` en `CalificacionesClient.tsx`, y el botón `Mostrar archivados` / `Ocultar archivados` en `AlumnosCursoClient.tsx`, actualizando y ejecutando en desktop `1440px` y mobile `390px` las pruebas E2E `e2e/exportar-asistencias-pdf.spec.ts`, `e2e/contents-and-grading.spec.ts`, `e2e/estructura-contenidos.spec.ts` y `e2e/archivar-estudiantes.spec.ts`

## 3. Verificación Integral

- [x] 3.1 Ejecutar `npm test`, `npm run build` y las suites E2E afectadas (`npx playwright test e2e/attendance-tracking.spec.ts e2e/dias-sin-clase.spec.ts e2e/importar-alumnos-excel.spec.ts e2e/archivar-estudiantes.spec.ts e2e/contents-and-grading.spec.ts`) verificando cero regresiones
- [ ] 3.2 Ejecutar `npm test`, `npm run build` y las suites E2E completas afectadas (`npx playwright test e2e/attendance-tracking.spec.ts e2e/exportar-asistencias-pdf.spec.ts e2e/contents-and-grading.spec.ts e2e/estructura-contenidos.spec.ts e2e/archivar-estudiantes.spec.ts e2e/importar-alumnos-excel.spec.ts`) verificando cero regresiones
