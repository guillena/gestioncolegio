## Context

Hoy `AusenciasClient.tsx` usa `seleccionarFechasResumidasAsistencia(grilla.fechas, hoyIso)` para elegir un subconjunto fijo de 4 fechas y un booleano `verTodasFechas` controlado únicamente por un `TooltipIconButton` con ícono `<Eye />` en la barra superior. Eso presenta dos problemas de usabilidad:
1. No hay señal visual en la tabla de que existen fechas ocultas antes o después de las 4 visibles.
2. Si el docente solo quiere revisar la clase de hace 2 semanas, está obligado a abrir las 18+ columnas de todo el cuatrimestre.

## Goals / Non-Goals

**Goals:**
- Hacer inmediatamente evidente en la propia grilla cuántas fechas anteriores y siguientes existen fuera de la ventana actual de 4 fechas.
- Permitir desplazarse hacia atrás y hacia adelante **de a 2 fechas por clic** sin salir de la vista cómoda de 4 columnas.
- Ubicar el botón con texto explícito **`Ver todas (N)`** / **`Ver 4 fechas`** (y **`Ir a hoy`**) directamente en la cabecera de la grilla, retirando el ícono de ojito ambiguo del toolbar superior.
- Mantener paridad funcional entre desktop (`>= 768px`) y mobile (`< 768px`).

**Non-Goals:**
- No alterar la persistencia de ausencias ni de días sin clase.
- No alterar el total cuatrimestral de `Ausentes`, que sigue contabilizando todo el cuatrimestre independientemente de la ventana de fechas visible.

## Decisions

### 1. Función pura `calcularVentanaFechasAsistencia` en `src/lib/domain/ciclo-lectivo.ts`
Para mantener la lógica 100% determinista y testeable en Vitest:
- `obtenerIndiceInicialVentanaAsistencia(fechas: string[], hoyIso: string, tamano = 4): number`:
  - Si `fechas.length <= tamano`, retorna `0`.
  - Cuenta cuántas fechas cumplen `f <= hoyIso` (`countHastaHoy`).
  - Si `countHastaHoy === 0` (cuatrimestre futuro), retorna `0` (primeras 4 fechas).
  - En caso contrario, retorna `Math.max(0, Math.min(countHastaHoy - tamano, fechas.length - tamano))` (las últimas 4 fechas `<= hoyIso`, o completando a 4 desde el inicio si `countHastaHoy < 4`, ej. si solo hubo 2 fechas `<= hoy` muestra las primeras 2 o las que correspondan — nota: para mantener compatibilidad con la regla actual donde al inicio del cuatrimestre con `< 4` fechas `<= hoy` se muestran las disponibles o una ventana de hasta 4, veamos: si un cuatrimestre tiene 18 fechas y hoy es la 2.ª clase del año, tener una ventana fija de `Math.min(4, fechas.length)` empezando en `0` muestra las primeras 4 clases con `◀ 0` y `14 ▶`, o si preferimos exactamente las últimas `<= hoy` cuando `< 4`: si la ventana siempre tiene tamaño `Math.min(4, fechas.length)`, nunca cambia el ancho de la tabla al paginar!).
  - **Detalle clave:** Veamos si algún test existente espera `< 4` fechas cuando `fechasHastaHoy.length < 4`: en `calificaciones-y-ciclo.test.ts` se testea `seleccionarFechasResumidasAsistencia` (que mantenemos intacta para retrocompatibilidad). Para la ventana paginada:
    - Si `inicioOffset === null` (posición inicial "Hoy") y queremos que al inicio muestre exactamente `seleccionarFechasResumidasAsistencia(fechas, hoyIso, 4)`, ¡podemos calcular `indiceInicio` y `cantidad` a partir del rango! Mejor aún: si `countHastaHoy > 0 && countHastaHoy < tamano`, mostrar `fechas.slice(0, countHastaHoy)` en posición inicial (con `anteriores = 0`, `siguientes = fechas.length - countHastaHoy`) o ventana de `tamano = 4`: cuando el usuario presiona `▶` avanza de a 2 mostrando 4 fechas. ¡Eso preserva 100% el comportamiento inicial de "últimas hasta 4 fechas `<= hoy`" y además permite avanzar con `▶`!
- `desplazarVentanaAsistencia(totalFechas: number, inicioActual: number, direccion: "anterior" | "siguiente", paso = 2, tamano = 4): number`:
  - Max inicio válido: `maxInicio = Math.max(0, totalFechas - tamano)`.
  - Si `direccion === "anterior"`: `Math.max(0, inicioActual - paso)`.
  - Si `direccion === "siguiente"`: `Math.min(maxInicio, inicioActual + paso)`.

### 2. Columnas laterales `◀` y `▶` integradas en la tabla Desktop
Cuando `!verTodasFechas && grilla.fechas.length > fechasVisibles.length`:
- **Entre `Alumno` y la 1.ª fecha visible:**
  - `<th>` angosto (`w-14`) con un botón accesible (`data-testid="btn-fechas-anteriores"`, `aria-label="Ver fechas anteriores"`), deshabilitado si `cantAnteriores === 0`.
  - Muestra `<ChevronLeft />` y el número `cantAnteriores` (ej. `◀ 14`), con tooltip `"Ver 2 fechas anteriores (14 ocultas)"`.
  - En cada fila del `<tbody>`, una celda `<td>` angosta sutil (`bg-slate-50/70 text-slate-300 text-center select-none`) con `⋯` cuando `cantAnteriores > 0` (o vacía si `0`), reforzando visualmente que la planilla continúa hacia la izquierda.
- **Entre la última fecha visible y `Ausentes`:**
  - `<th>` angosto (`w-14`) con botón (`data-testid="btn-fechas-siguientes"`, `aria-label="Ver fechas siguientes"`), deshabilitado si `cantSiguientes === 0`.
  - Muestra el número `cantSiguientes` y `<ChevronRight />` (ej. `2 ▶`), con tooltip `"Ver 2 fechas siguientes (2 ocultas)"`.
  - En cada fila del `<tbody>`, celda `<td>` angosta con `⋯` cuando `cantSiguientes > 0`.
- Cuando el docente activa **`Ver todas (N)`** (`verTodasFechas === true`), esas 2 columnas laterales no se renderizan y se muestran las `N` fechas completas con `StickyScrollTable`.

### 3. Barra contextual encima de la grilla (Desktop y Mobile)
Cuando `grilla.fechas.length > 4`:
- Se muestra una barra compacta entre la leyenda y la tabla/tarjetas con:
  - Resumen claro: `Mostrando 18/11 – 09/12 (4 de 18 fechas)` (o `Mostrando todas las fechas (18)` cuando está expandido).
  - En **mobile (`md:hidden`)** (mientras `!verTodasFechas`): botones compactos `◀ Ant. (12)` y `Sig. (2) ▶` que ejecutan el mismo desplazamiento de paso `2`.
  - Si la ventana actual difiere de la ventana inicial de hoy y `!verTodasFechas`: botón secundario **`Ir a hoy`** (`data-testid="btn-fechas-hoy"`).
  - Botón con texto claro (`data-testid="toggle-todas-fechas"`): **`Ver todas (18)`** cuando está en modo ventana, y **`Ver 4 fechas`** cuando están todas desplegadas.

### 4. Reseteo al cambiar de cuatrimestre
Al cambiar entre `1.º Cuatrimestre` y `2.º Cuatrimestre`, la ventana vuelve a su posición inicial por defecto para ese cuatrimestre y `verTodasFechas` vuelve a `false` (o mantiene modo ventana limpio).

## Risks / Trade-offs

- **Tests E2E previos sobre el botón ojito del toolbar:** `e2e/attendance-tracking.spec.ts` (y `e2e/iconos-acciones-barra-curso.spec.ts` si lo verifica) esperaba `toggle-todas-fechas` como botón solo-icono vacío en el toolbar superior. Se actualizarán para validar la nueva experiencia intuitiva (sin ojito en el toolbar, flechas laterales de paso 2 con contadores y botón con texto `"Ver todas (N)"` en la grilla).
