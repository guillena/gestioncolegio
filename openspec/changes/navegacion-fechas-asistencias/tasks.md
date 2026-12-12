## 1. Dominio de ventana deslizante de fechas

- [x] 1.1 Implementar `calcularVentanaFechasAsistencia` y `desplazarIndiceVentanaAsistencia` (ventana de 4 fechas, posición inicial en las últimas `<= hoy` con fallback a las primeras 4 si no inició, desplazamiento de paso `2` con clamp en bordes y conteo de `anteriores`/`siguientes`) en `src/lib/domain/ciclo-lectivo.ts`.
- [x] 1.2 Agregar tests unitarios en `src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts` cubriendo posición inicial, retroceso y avance de a 2 fechas, bordes (clamp en 0 y final), inicio de cuatrimestre y cuatrimestre futuro.

## 2. Interfaz intuitiva en Asistencias (Desktop y Mobile)

- [x] 2.1 Actualizar `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx`: quitar el botón ícono de ojo del toolbar superior, agregar las columnas laterales `◀` (anteriores) y `▶` (siguientes) con contadores en la tabla desktop, y agregar la barra contextual encima de la grilla con rango visible, botones `◀ Ant.` / `Sig. ▶` en mobile, acción `"Ir a hoy"` y botón con texto `"Ver todas (N)"` / `"Ver 4 fechas"`.

## 3. Verificación y pruebas E2E

- [x] 3.1 Actualizar las pruebas E2E (`e2e/attendance-tracking.spec.ts` y `e2e/iconos-acciones-barra-curso.spec.ts` si corresponde) para verificar la ausencia del ojito en el toolbar, el desplazamiento de a 2 fechas con `◀` y `▶`, la acción `"Ir a hoy"` y el botón `"Ver todas"` en desktop (`1440px`) y mobile (`390px`).
- [x] 3.2 Ejecutar `npx tsc --noEmit`, `npm test` y Playwright E2E en desktop y mobile verificando que todo pase sin errores.
