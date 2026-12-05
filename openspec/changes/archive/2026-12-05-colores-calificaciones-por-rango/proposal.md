# Proposal

## Why

En la grilla de **Calificaciones** (`/cursos/[cursoId]/calificaciones`), todas las notas numéricas por contenido y los promedios/notas finales del cuatrimestre se muestran actualmente en texto neutro (`#0F172A`), dificultando distinguir de un vistazo las trayectorias críticas (`< 4`), en proceso (`4` a `< 7`) y aprobadas (`7` a `10`). Incorporar una codificación cromática alineada con la paleta de Sin Planilla permite lectura rápida tanto en escritorio como en móvil.

## What Changes

- **Regla de dominio de color para calificaciones (`obtenerRangoColorCalificacion`)**:
  - Valores mayores a `0` y menores a `4` (`0 < nota < 4`, ej. `1.00` a `3.75`): **rojo**.
  - Valores entre `4` inclusive y `7` no inclusive (`4 <= nota < 7`, ej. `4.00` a `6.75` o promedio `6.99`): **verde**.
  - Valores entre `7` inclusive y `10` inclusive (`7 <= nota <= 10`, ej. `7.00` a `10.00`): **azul**.
  - Celdas vacías o valores fuera de rango / en edición inválida: estilo neutro estándar.
- **Aplicación visual en la vista Calificaciones (desktop y mobile)**:
  - Colorear dinámicamente cada input de nota por contenido (incluyendo previsualización inmediata al tipear en el borrador local), la nota final redondeada del cuatrimestre y el promedio exacto en la grilla desktop y en las tarjetas mobile, usando tonos de alto contraste del kit de marca de Sin Planilla, más referencia breve en el texto de ayuda.
- **Coherencia en la hoja `"Calificaciones"` del Excel (`.xlsx`)**:
  - Aplicar la misma escala de tres colores (rojo, verde, azul) a las notas de contenidos, promedio y nota final de C1 y C2 en la hoja `"Calificaciones"` exportada.

## Out of Scope

- **Cambio en la escala válida de ingreso o regla de aprobación**: Se conserva la validación vigente de notas entre `1.00` y `10.00` en múltiplos de `0.25` y el estado `"Aprobado"` únicamente con nota final `>= 7`.
- **Informe Final oficial (vista web, PDF y hoja `"Informe Final"` del Excel)**: Conservan su regla normativa actual de resaltar en rojo toda calificación `< 7`.
- **Cambios de base de datos**: No se modifican tablas ni migraciones de Prisma.

## Capabilities

### New Capabilities

<!-- Ninguna; se extienden capacidades existentes en openspec/specs/. -->

### Modified Capabilities

- `contents-and-grading`: Incorporar codificación cromática por rango (`(0, 4)` rojo, `[4, 7)` verde, `[7, 10]` azul) en las calificaciones por contenido, promedio exacto y nota final del cuatrimestre en desktop y mobile.
- `exportar-excel`: Aplicar en la hoja `"Calificaciones"` del archivo `.xlsx` la misma codificación cromática de tres tramos para notas de contenidos, promedios y notas finales.

## Impact

- **Dominio**: `src/lib/domain/calificaciones.ts` y sus tests unitarios.
- **UI**: `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx`.
- **Exportación Excel**: `src/lib/services/course-excel.ts` y `src/lib/services/__tests__/course-excel.test.ts`.
- **Pruebas E2E**: `e2e/contents-and-grading.spec.ts` en viewports `desktop` (1440px) y `mobile` (390px).
