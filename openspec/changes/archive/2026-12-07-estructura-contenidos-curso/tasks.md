## 1. Dominio de estructura de contenidos

- [x] 1.1 Crear `src/lib/domain/estructura-contenidos.ts` con tipos (`AgrupacionEstructura`, `AlcanceEstructura`, `NodoGrupoEstructura`, `NodoSubgrupoEstructura`, `HojaContenidoEstructura`, `ResumenEstructura`) y la función pura `construirEstructuraContenidos` que arma las 3 jerarquías (`unidad`, `nap`, `tipo`), aplica el filtro de alcance (`todos`, `1`, `2`), calcula el resumen y conserva entidades con `0 contenidos`.
- [x] 1.2 Agregar tests unitarios en `src/lib/domain/__tests__/estructura-contenidos.test.ts` cubriendo las 3 agrupaciones, filtrado por cuatrimestre, ordenamiento, resumen de cobertura y nodos con `0 contenidos`.

## 2. Componente modal e integración en Calificaciones

- [x] 2.1 Crear `src/components/EstructuraContenidosModal.tsx` reutilizando `CrudModal` (`maxWidthClass="max-w-4xl"`), con selector de agrupación (`Por Unidad`, `Por NAP`, `Por Tipo de actividad`), selector de alcance (`Todo el año`, `1.º C`, `2.º C`), botón `Expandir todo / Colapsar todo`, barra de resumen y árbol colapsable de solo consulta (incluyendo nodos con `0 contenidos`) responsive en desktop y mobile.
- [x] 2.2 Integrar el botón **"Ver estructura"** y `EstructuraContenidosModal` en `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` pasando los contenidos (`contenidosC1`, `contenidosC2`), `unidades`, `naps` y `tipos` ya cargados.

## 3. Verificación y pruebas E2E

- [x] 3.1 Crear prueba E2E `e2e/estructura-contenidos.spec.ts` que verifique apertura/cierre del modal, cambio entre las 3 agrupaciones, filtro de cuatrimestre, colapso/expansión, ausencia de controles de edición y visibilidad de entidades con `0 contenidos` en desktop (`1440px`) y mobile (`390px`).
- [x] 3.2 Ejecutar `npx tsc --noEmit`, `npm test` y `npx playwright test e2e/estructura-contenidos.spec.ts` verificando que todo pase sin errores.
