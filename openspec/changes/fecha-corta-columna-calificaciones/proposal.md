# Proposal

## Why

En la grilla desktop de **Calificaciones** (`/cursos/[cursoId]/calificaciones`), el encabezado de cada columna de contenido muestra únicamente el nombre/descripción del contenido (`c.nombre`), obligando al docente a pasar el cursor por encima para ver la fecha en que se dictó o evaluó. Mostrar la fecha reducida (`dd/mm`) directamente en la columna permite ubicar cronológicamente cada actividad de un vistazo, de forma coherente con la vista mobile y la hoja de Excel exportada.

## What Changes

- **Encabezado de columna en Calificaciones (desktop):** Renderizar debajo del nombre del contenido la fecha reducida en formato `dd/mm` (`formatFechaCorta(c.fechaIso)`) con `tabular-nums` dentro del `<th>` de cada contenido en `CalificacionesClient.tsx`.
- **Verificación de exportación Excel:** Confirmar que la hoja `Calificaciones` en `course-excel.ts` mantiene `dd/mm` en el encabezado de cada contenido (sin requerir cambios funcionales adicionales, cubierto por test).

### Out of Scope

- Modificar el formato de fecha en las tarjetas mobile de Calificaciones (ya muestran `dd/mm`).
- Modificar el popover hover de detalle del contenido (sigue mostrando la fecha completa `dd/mm/aaaa`).
- Cambiar el formato de columnas de Asistencias, Informe Final o Notas.

## Capabilities

### New Capabilities

_(Ninguna)_

### Modified Capabilities

- `contents-and-grading`: Exigir que el encabezado de cada columna de contenido en la grilla desktop de Calificaciones muestre tanto el nombre/descripción como la fecha reducida (`dd/mm`).

## Impact

- **Frontend:** `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx`.
- **Tests:** `e2e/contents-and-grading.spec.ts` (verificación en desktop 1440px y mobile 390px) y `src/lib/services/__tests__/course-excel.test.ts` (verificación de encabezado en Excel).
