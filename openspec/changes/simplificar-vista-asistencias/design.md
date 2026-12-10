# Design

## Context

Ver `proposal.md` para la motivación funcional. Actualmente:
- `src/lib/services/attendance-tracking.ts` (`obtenerGrillaAusencias`) devuelve todas las `fechas` del cuatrimestre (`YYYY-MM-DD` ordenadas ascendentemente), `diasSinClase`, `clasesEfectivas` y `alumnos` con `porFecha` y `totales: { ausentes, justificadas, tardes }`.
- `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` renderiza siempre la totalidad de `grilla.fechas` tanto en la tabla desktop como en las tarjetas mobile, y muestra al final una columna/etiqueta `Totales A/J/T` con formato `{countA}A · {countJ}J · {countT}T`.
- `src/app/cursos/[cursoId]/asistencias/page.tsx` es un Server Component (`force-dynamic`) que instancia `AusenciasClient`.

## Goals / Non-Goals

**Goals:**
- Extraer una función pura y testeable de dominio para seleccionar las fechas visibles en modo resumido a partir de `fechas: string[]` y `hoyIso: string` (`America/Argentina/Buenos_Aires`).
- Mantener disponible en el cliente el arreglo completo `grilla.fechas` para:
  1. Calcular siempre el total acumulado de `Ausentes` sobre **todo el cuatrimestre** (incluyendo actualizaciones optimistas `localOverrides`), sin importar si la tabla muestra 4 fechas o todas.
  2. Alternar instantáneamente entre la vista resumida (4 fechas) y la vista completa del cuatrimestre sin requerir round-trips adicionales al servidor.
  3. Seguir permitiendo configurar cualquier fecha del cuatrimestre en el modal de **Días sin clase**.

**Non-Goals:**
- Persistir en base de datos el estado del toggle `verTodasFechas` (inicia siempre en `false`, priorizando la vista limpia al entrar).
- Cambiar el servicio `obtenerGrillaAusencias`, el generador PDF `attendance-pdf.ts` o el exportador Excel `course-excel.ts`.

## Decisions

### 1. Regla pura de selección de fechas en vista resumida (`LIMITE = 4`)
- **Decisión**: Implementar `seleccionarFechasResumidasAsistencia(fechas: string[], hoyIso: string, limite = 4): string[]`:
  - `fechas` ya se encuentra ordenada cronológicamente (`YYYY-MM-DD`).
  - Se filtra `fechasHastaHoy = fechas.filter((f) => f <= hoyIso)`.
  - Si `fechasHastaHoy.length > 0`: retorna `fechasHastaHoy.slice(-limite)` (las últimas hasta 4 fechas calendario del cuatrimestre `<= hoyIso`, incluyendo días sin clase si los hubiera).
  - Si `fechasHastaHoy.length === 0`: retorna `fechas.slice(0, limite)` (las primeras hasta 4 fechas del cuatrimestre cuando el cuatrimestre aún no comenzó).
- **Racional**: Cubre de forma uniforme mitad de cuatrimestre, primeras semanas (1..3 fechas `<= hoy`), cuatrimestres finalizados (últimas 4 del cuatrimestre) y cuatrimestres futuros (primeras 4 del cuatrimestre, evitando una grilla sin columnas de fecha).
- **Alternativa descartada**: Filtrar en la consulta SQL de `obtenerGrillaAusencias`. Impediría calcular en cliente el total acumulado real del cuatrimestre ante clics optimistas y obligaría a recargar datos al pulsar "Ver todas las fechas".

### 2. Determinación determinística de `hoyIso` en huso horario argentino
- **Decisión**: Calcular `hoyIso` en el Server Component `CursoAsistenciasPage` (`src/app/cursos/[cursoId]/asistencias/page.tsx`) usando `Intl.DateTimeFormat("sv-SE", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date())` y pasarlo como prop `hoyIso` a `AusenciasClient` (con fallback idéntico si no se provee).
- **Racional**: Evita discrepancias de hidratación SSR/CSR y asegura que en horario nocturno argentino (`21:00`–`23:59`, cuando UTC ya cambió de día) no se incluya prematuramente la fecha del día siguiente.

### 3. Botón toggle para alternar entre vista resumida y todas las fechas
- **Decisión**:
  - Agregar estado `verTodasFechas` en `AusenciasClient` inicializado en `false`.
  - Mostrar el botón toggle (`data-testid="toggle-todas-fechas"`, `aria-pressed={verTodasFechas}`) en la barra superior cuando `grilla.fechas.length > fechasResumidas.length` (o siempre visible indicando el estado actual, ej. `Ver todas las fechas (${grilla.fechas.length})` cuando está resumido y `Ver últimas 4 fechas` cuando está expandido; si el cuatrimestre tiene `<= 4` fechas en total, todas ya son visibles).
  - Al abrir el modal **Días sin clase** desde el botón general de la barra superior (sin hacer clic en un encabezado específico), preseleccionar por defecto la última fecha visible (`fechasVisibles[fechasVisibles.length - 1] ?? grilla.fechas[0]`) manteniendo en el `<select>` todas las fechas del cuatrimestre.

### 4. Columna e indicador `Ausentes`
- **Decisión**:
  - En la tabla desktop: reemplazar el encabezado `Totales A/J/T` por **`Ausentes`** y renderizar en la celda únicamente el número entero `countA` (calculado sobre la totalidad de `grilla.fechas` excluyendo `diasSinClase`, resaltado en `text-brand-alert-text font-semibold` cuando `countA > 0` y neutro cuando `countA === 0`).
  - En las tarjetas mobile: reemplazar `{countA}A · {countJ}J · {countT}T` por **`Ausentes: {countA}`** con la misma semántica visual.
- **Racional**: Elimina dos contadores secundarios (`J` y `T`) de la columna de resumen sin quitar la posibilidad de marcar `J` o `T` en las celdas individuales, y coincide exactamente con `INAS 1/2 CUAT` del Informe Final.

## Risks / Trade-offs

- **[Pruebas E2E existentes que buscan la primera fecha `2026-03-03`]** -> Con `hoy = diciembre 2026`, en `C1` (`01/03/2026`..`01/07/2026`) la vista resumida mostrará por defecto los últimos 4 martes de junio (`09/06`, `16/06`, `23/06`, `30/06`), por lo que `2026-03-03` solo aparece tras pulsar el botón para ver todas las fechas. Mitigación: actualizar `e2e/dias-sin-clase.spec.ts` (o hacer que pulse el toggle cuando busque `2026-03-03`) y agregar pruebas específicas tanto de la vista resumida de 4 fechas como del despliegue completo.

## Migration Plan & Testing Strategy

1. **Impacto en Base de Datos y Migraciones**:
   - **Ninguno**: no requiere cambios en `prisma/schema.prisma`, migraciones SQL ni modificaciones en `prisma/seed.ts`.
2. **Pruebas Unitarias (Vitest)**:
   - Agregar tests unitarios en `src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts` para `seleccionarFechasResumidasAsistencia`:
     - Cuatrimestre en curso con `> 4` fechas `<= hoy` (devuelve las últimas 4 `<= hoy`, incluyendo días sin clase).
     - Inicio de cuatrimestre con `1..3` fechas `<= hoy` (devuelve esas `1..3` fechas).
     - Cuatrimestre futuro con `0` fechas `<= hoy` (devuelve las primeras 4 fechas del cuatrimestre).
     - Cuatrimestre finalizado con todas las fechas `<= hoy` (devuelve las últimas 4 fechas del cuatrimestre).
3. **Estrategia de Pruebas E2E (Playwright)**:
   - Verificar en `/cursos/[cursoId]/asistencias` en viewports desktop (`1440px`) y mobile (`390px`):
     - Que al ingresar se muestren por defecto solo 4 fechas del cuatrimestre (`<= hoy`, o las primeras 4 en un ciclo futuro) en lugar de las 18 fechas.
     - Que al pulsar el botón para ver todas las fechas se desplieguen las 18 columnas/chips del cuatrimestre permitiendo modificar cualquier fecha (ej. la primera fecha de marzo) y volver a contraer a 4 fechas.
     - Que la columna/indicador de resumen muestre únicamente **`Ausentes`** con la suma de `"A"` de todo el cuatrimestre (sin mostrar conteos `J` ni `T`, y manteniendo el acumulado real incluso cuando la fecha con `"A"` queda fuera de las 4 fechas visibles).
