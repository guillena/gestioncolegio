# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y [specs/contents-and-grading/spec.md](./specs/contents-and-grading/spec.md) junto con [specs/exportar-excel/spec.md](./specs/exportar-excel/spec.md) para el contrato de comportamiento. Actualmente:
- `CalificacionesClient.tsx` muestra los `<input>` de notas por contenido y el resumen del cuatrimestre (`notaFinal` y `promedioExacto`) en color fijo neutro (`#0F172A` / `#475569`).
- `buildCalificacionesSheet` en `src/lib/services/course-excel.ts` aplica rojo (`FFDC2626`) a toda nota `< 7` y deja en negro las `>= 7`, sin distinguir los tres tramos requeridos en Calificaciones.
- `src/app/globals.css` ya define los tokens oficiales del Kit de Marca de Sin Planilla con variantes de texto accesibles (`brand-alert-text: #991b1b`, `brand-support-text: #2f5d0a`, `brand-primary: #0a58a8`).

## Goals / Non-Goals

**Goals:**
- Centralizar en una única función pura de dominio la clasificación cromática `(0, 4)` rojo, `[4, 7)` verde y `[7, 10]` azul para evitar duplicación de umbrales entre UI y Excel.
- Garantizar contraste legible WCAG AA en inputs y textos de `CalificacionesClient.tsx` tanto en `desktop` (`1440px`) como en `mobile` (`390px`), con feedback visual inmediato mientras el docente edita una nota.
- Reflejar los mismos tres colores en la hoja `"Calificaciones"` del archivo `.xlsx`.

**Non-Goals:**
- No alterar la validación `esNotaCuartoValida` (`1..10` en cuartos de punto) ni el cálculo de `EstadoAprobacion` (`>= 7` `"APROBADO"`).
- No modificar `InformeFinalClient.tsx`, el endpoint PDF ni la hoja `"Informe Final"` del Excel.

## Decisions

### 1. Impacto en esquema de base de datos, migraciones y seed
- **Decisión**: Cero cambios en `prisma/schema.prisma`, cero migraciones nuevas y cero modificaciones requeridas en `prisma/seed.ts`.
- **Justificación**: El color depende exclusivamente del valor numérico ya almacenado (`CalificacionContenido.nota`) o calculado (`promedioExacto` / `notaFinal`). Persistir el color en base de datos introduciría redundancia y riesgo de desincronización.

### 2. Función pura compartida en `src/lib/domain/calificaciones.ts`
- **Decisión**: Exportar el tipo `RangoColorCalificacion = "ROJO" | "VERDE" | "AZUL" | "NEUTRO"` y la función `obtenerRangoColorCalificacion(nota: number | null | undefined): RangoColorCalificacion`:
  - `nota === null || nota === undefined || !Number.isFinite(nota)` → `"NEUTRO"`
  - `nota > 0 && nota < 4` → `"ROJO"`
  - `nota >= 4 && nota < 7` → `"VERDE"`
  - `nota >= 7 && nota <= 10` → `"AZUL"`
  - Cualquier valor fuera de `(0, 10]` → `"NEUTRO"`
- **Alternativa considerada**: Evaluar condiciones `< 4` / `< 7` directamente en JSX y en `course-excel.ts`. Se descartó para asegurar un único punto de verdad en los límites inclusivos/exclusivos (`0`, `4`, `7`, `10`).

### 3. Tokens visuales y contraste en `CalificacionesClient.tsx` y `course-excel.ts`
- **Decisión en UI (`CalificacionesClient.tsx`)**:
  - Reutilizar los tokens del tema en `globals.css` para asegurar legibilidad sobre fondo claro:
    - `"ROJO"`: `text-brand-alert-text` (`#991B1B`), y en inputs además `bg-brand-alert-soft/60 border-brand-alert/40 font-semibold`.
    - `"VERDE"`: `text-brand-support-text` (`#2F5D0A`), y en inputs además `bg-brand-support-soft/70 border-brand-support/50 font-semibold` (evitando usar `#7CCB2B` directo como color de fuente por insuficiente contraste sobre blanco).
    - `"AZUL"`: `text-brand-primary` (`#0A58A8`), y en inputs además `bg-brand-primary-soft/70 border-brand-primary/40 font-semibold`.
    - `"NEUTRO"`: clases neutras actuales (`text-[#0F172A]`, `bg-white`, `border-[#E2E8F0]`).
  - Para los inputs controlados por `notaDraft`, parsear el texto actual (`raw.trim().replace(",", ".")`); si es vacío o no numérico se muestra `"NEUTRO"`, y si es numérico en `(0, 10]` muestra el color correspondiente al instante.
  - Exponer `data-grade-color={rango.toLowerCase()}` en inputs y en los valores de resumen (`notaFinal` y `promedioExacto`) en desktop y mobile para facilitar pruebas determinísticas.
  - Actualizar el texto breve de ayuda sobre la grilla para documentar la referencia de colores (`< 4` rojo, `4 a < 7` verde, `7 a 10` azul).
- **Decisión en Excel (`src/lib/services/course-excel.ts`)**:
  - En `buildCalificacionesSheet`, colorear las celdas de cada contenido, `"Prom. C1/C2"` y `"Final C1/C2"` según `obtenerRangoColorCalificacion`:
    - `"ROJO"` → `ALERT_RED_ARGB` (`FFDC2626`, `bold: true`)
    - `"VERDE"` → `SUPPORT_GREEN_TEXT` (`FF2F5D0A`, `bold: true`)
    - `"AZUL"` → `BRAND_PRIMARY_ARGB` (`FF0A58A8`, `bold: true`)

### 4. Estrategia de pruebas unitarias, integración y E2E con Playwright
- **Unitarias (Vitest)**: En `src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts`, verificar `obtenerRangoColorCalificacion` en todos los valores límite (`null`, `NaN`, `0`, `0.25`, `1`, `3.75`, `3.99`, `4`, `6.75`, `6.99`, `7`, `10`, `10.25`).
- **Integración Excel (Vitest)**: En `src/lib/services/__tests__/course-excel.test.ts`, registrar calificaciones en los tres rangos (ej. `3`, `5.5` y `8`) y verificar el `font.color.argb` resultante en las celdas de contenido, promedio y nota final de la hoja `"Calificaciones"`.
- **E2E con Playwright**: En `e2e/contents-and-grading.spec.ts`, validar tanto en el proyecto `desktop` (`1440px`) como en `mobile` (`390px`) que al cargar notas `< 4` (ej. `2.50`), entre `4` y `< 7` (ej. `5.50` / `6.00`) y `>= 7` (ej. `8.00`), los inputs visibles y el resumen del cuatrimestre adoptan los colores computados RGB rojo (`rgb(153, 27, 27)`), verde (`rgb(47, 93, 10)`) y azul (`rgb(10, 88, 168)`), mientras una celda vacía permanece neutra.

## Risks / Trade-offs

- **[Confusión entre nota en verde (`4` a `< 7`) y badge `"No aprobado"` en rojo]** → Mitigación: el `StatusBadge` conserva explícitamente la leyenda textual `"No aprobado"` / `"Aprobado"` junto a la nota final, y la ayuda superior aclara tanto los colores de seguimiento como que `>= 7` es Aprobado.
- **[Mutación de notas del curso semilla durante E2E podría afectar otros tests en paralelo]** → Mitigación: en el test E2E crear un contenido o alumno aislado con sufijo único por proyecto (`desktop` / `mobile`) para verificar los tres rangos de color sin alterar los promedios semilla de otros tests.
