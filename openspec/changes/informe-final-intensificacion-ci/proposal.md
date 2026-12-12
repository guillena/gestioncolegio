## Why

En el **Informe Final**, la columna `INTEN 1° CUATRIM` hoy solo admite valores numéricos (`input type="number"`) y no permite registrar **`CI`** (*Continúa Intensificando*). Además, `CALIF. FINAL` solo se calculaba cuando ambos cuatrimestres estaban aprobados y sin mostrar siempre dos decimales exactos, ni propagaba `CI` cuando el alumno continúa intensificando el 1.º cuatrimestre.

## What Changes

- **Columna `INTEN 1° CUATRIM` con soporte para `"CI"` o nota `1..10` en cuartos (`.00`, `.25`, `.50`, `.75`)**:
  - Aceptar el código **`CI`** (insensible a mayúsculas/minúsculas, normalizado a `"CI"`, *Continúa Intensificando*) además de notas numéricas entre `1` y `10` con múltiplos de `0.25`, o vacío.
  - Aplicar en `INTEN 1° CUATRIM` las **mismas reglas cromáticas de Calificaciones** para valores numéricos (`< 4` rojo, `4` a `< 7` verde, `7` a `10` azul) y estilo de alerta para `"CI"`.
- **Nuevo cálculo y formato de `CALIF. FINAL`**:
  - Si `INTEN 1° CUATRIM` es **`"CI"`**, `CALIF. FINAL` muestra automáticamente **`"CI"`** (y el alumno no queda aprobado en cursada, manteniendo habilitados `DICIEMBRE` y `FEBRERO`).
  - En caso contrario, cuando existen las notas de `1° CUATRIM` (o la nota numérica recuperada en `INTEN 1° CUATRIM` si fue cargada) y `2° CUATRIM`, `CALIF. FINAL` se calcula como el **promedio exacto en dos decimales** (ej. `7,50`, `8,00`, `6,25`).
- **Consistencia en exportaciones**:
  - Reflejar `"CI"` y el formato de dos decimales de `CALIF. FINAL` tanto en la vista web (desktop y mobile) como en el PDF apaisado del Informe Final y en la hoja `"Informe Final"` del Excel del curso.

## Capabilities

### New Capabilities
- *(Ninguna)*

### Modified Capabilities
- `final-report`: Soporte de `"CI"` y colores/decimales de Calificaciones en `INTEN 1° CUATRIM`, y cálculo de `CALIF. FINAL` como promedio exacto en dos decimales o `"CI"` cuando `INTEN 1° CUATRIM = "CI"`.

## Impact

- **Base de datos:** Migración aditiva en `InformeFinalAlumno` (`intenC1Continua Boolean @default(false)`), preservando `intenC1 Float?` para notas numéricas existentes.
- **Dominio y validaciones:** `src/lib/domain/informe-final.ts` (+ `informe-final.test.ts`) y `src/lib/validations/schemas.ts`.
- **Servicios y exportaciones:** `src/lib/services/final-report.ts`, `src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts` y `src/lib/services/course-excel.ts`.
- **UI:** `src/app/cursos/[cursoId]/informe-final/InformeFinalClient.tsx` (desktop y mobile) y `src/app/actions.ts`.
- **Tests E2E:** `e2e/final-report-pdf.spec.ts` (o spec de Informe Final en desktop `1440px` y mobile `390px`).

## Out of Scope

- Agregar `"CI"` en otras columnas distintas de `INTEN 1° CUATRIM` y su propagación automática a `CALIF. FINAL` (las columnas `DICIEMBRE` y `FEBRERO` mantienen notas numéricas `1..10` en múltiplos de `0.25`).
- Modificar las reglas de cálculo de `1° CUATRIM` y `2° CUATRIM` en la vista de Calificaciones.
