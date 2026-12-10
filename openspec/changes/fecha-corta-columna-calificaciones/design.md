# Design

## Context

`CalificacionesClient.tsx` ya importa `formatFechaCorta` desde `@/lib/domain/ciclo-lectivo` y lo utiliza en las tarjetas mobile y en el acordeón, mientras que `course-excel.ts` ya formatea cada columna de contenido en la hoja `Calificaciones` con `${c.nombre}\n${formatFechaCorta(c.fechaIso)} · U.${c.unidadRomano} · ${c.tipoActividadNombre} · ${c.napCodigo}`. Solo el `<th>` de la tabla desktop en `CalificacionesClient.tsx` omitía `c.fechaIso`. Ver `proposal.md` para la motivación.

## Goals / Non-Goals

**Goals:**
- Mostrar `c.nombre` y debajo `formatFechaCorta(c.fechaIso)` (`dd/mm`) en cada `<th>` de contenido de `CalificacionesClient.tsx`.
- Verificar con tests que tanto la grilla desktop/mobile como la exportación a Excel muestren la fecha `dd/mm`.

**Non-Goals:**
- No se modifica el esquema de base de datos ni se requieren migraciones de Prisma.
- No se modifica la lógica de cálculo de notas ni el popover hover.

## Decisions

1. **Presentación en dos líneas dentro del `<th>`:**
   - *Decisión:* Dentro de `th[data-testid="contenido-col-header-${c.id}"]`, mantener `<span className="block truncate leading-snug">{c.nombre}</span>` y agregar `<span className="mt-0.5 block text-[11px] font-normal text-[#475569] tabular-nums">{formatFechaCorta(c.fechaIso)}</span>`.
   - *Alternativa descartada:* Concatenar `"07/04 — Nombre"` en una sola línea, porque `truncate` cortaría el nombre mucho antes en columnas de `130px–200px`.

## Impacto en Base de Datos y Migraciones

- Sin impacto en `prisma/schema.prisma` ni migraciones.

## Estrategia de Pruebas E2E con Playwright

- En `e2e/contents-and-grading.spec.ts` (ejecutado en `desktop` 1440px y `mobile` 390px), verificar que el encabezado `contenido-col-header-<id>` en desktop contiene tanto el nombre del contenido como su fecha reducida `dd/mm`, y que en mobile la tarjeta/acordeón también muestra `dd/mm`.
- En `src/lib/services/__tests__/course-excel.test.ts`, verificar que el encabezado de la hoja `Calificaciones` incluye `dd/mm` junto al nombre del contenido.

## Risks / Trade-offs

- [Aumento mínimo de altura del `<thead>` en desktop] → Mitigación: La segunda línea usa `text-[11px]` compacto y `tabular-nums`, manteniendo el ancho controlado (`min-w-[130px] max-w-[200px]`) sin desbordes.
