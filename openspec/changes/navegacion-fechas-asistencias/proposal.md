## Why

En la vista de **Asistencias** (`/cursos/[cursoId]/asistencias`), mostrar por defecto solo 4 fechas con un único botón ícono de "ojito" (`👁`) en la barra superior resulta poco intuitivo: muchos docentes no perciben que existen fechas anteriores o siguientes ocultas ni saben cómo desplazarse para consultar o corregir clases pasadas sin desplegar las 18+ columnas de todo el cuatrimestre.

## What Changes

- **Quitar el botón ícono de "ojito" (`toggle-todas-fechas`) de la barra superior** de Asistencias (dejando allí solo las acciones de curso: Días sin clase, Importar alumnos, Agregar alumno y Descargar PDF).
- **Ventana deslizante de 4 fechas con desplazamiento de a 2 fechas**:
  - Por defecto la ventana se ubica en las **últimas 4 fechas del cuatrimestre hasta hoy (`<= hoy`)** (o en las primeras 4 si el cuatrimestre aún no inició).
  - En la **tabla desktop/tablet** (mientras no esté activo *"Ver todas"* y haya más de 4 fechas):
    - Agregar una columna angosta **antes de la primera fecha visible** con un botón **`◀`** y el contador de fechas anteriores ocultas (ej. `◀ 12`), que desplaza la ventana **2 fechas hacia atrás** por clic.
    - Agregar una columna angosta **después de la última fecha visible** (antes de `Ausentes`) con un botón **`▶`** y el contador de fechas siguientes ocultas (ej. `2 ▶`), que desplaza la ventana **2 fechas hacia adelante** por clic.
- **Barra contextual encima de la grilla (desktop y mobile)** cuando el cuatrimestre tiene más de 4 fechas:
  - Indicador claro del rango actual: `Mostrando X–Y (4 de N fechas)` con las fechas cortas de inicio y fin visibles.
  - En **mobile (`< 768px`)**, controles **`◀ Ant.`** y **`Sig. ▶`** (de a 2 fechas) integrados en esa misma barra.
  - Botón con texto explícito **`Ver todas (N)`** / **`Ver 4 fechas`** directamente junto a la grilla, más acción **`Ir a hoy`** cuando la ventana fue desplazada respecto de su posición inicial.

## Capabilities

### New Capabilities
- *(Ninguna)*

### Modified Capabilities
- `attendance-tracking`: Incorporación de ventana deslizante de 4 fechas con controles laterales `◀` / `▶` de paso 2 en la tabla, barra contextual con rango visible, navegación mobile, acción `"Ver todas"` en la grilla y retiro del icono de ojito de la barra superior.

## Impact

- **Dominio (`src/lib/domain/ciclo-lectivo.ts`):** Agregar helper puro `calcularVentanaFechasAsistencia` (índice inicial centrado en las últimas 4 `<= hoy`, desplazamiento con paso `2` y clamp seguro en bordes, conteo de fechas anteriores y siguientes) + tests unitarios en `src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts`.
- **UI (`src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx`):** Quitar `Eye`/`EyeOff` del toolbar, agregar barra contextual de fechas y columnas laterales `◀` / `▶` en la tabla.
- **Tests E2E:** Actualizar `e2e/attendance-tracking.spec.ts` (y verificar `e2e/iconos-acciones-barra-curso.spec.ts` si existe) para validar las flechas `◀`/`▶` de paso 2 y el botón `"Ver todas"` en la grilla en desktop (`1440px`) y mobile (`390px`).
- **Base de datos / APIs / Exportaciones:** Sin cambios.

## Out of Scope

- Modificar la exportación PDF o Excel de Asistencias.
- Cambiar la lógica de ciclado de estados (`Presente` → `A` → `J` → `T`) o el cálculo de la columna `Ausentes`.
