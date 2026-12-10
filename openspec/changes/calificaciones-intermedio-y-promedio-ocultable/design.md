# Design

## Context

Ver `proposal.md` para la motivación funcional. Actualmente:
- `src/lib/domain/calificaciones.ts` calcula un promedio sobre contenidos evaluados (`suma / contenidosEvaluados`) y una `notaFinal` entera redondeada, y `obtenerRangoColorCalificacion(0)` devuelve `"NEUTRO"`.
- `prisma/schema.prisma` almacena notas individuales en `Calificacion` (`alumnoId`, `contenidoId`, `nota`) y datos de cierre anual en `InformeFinalAlumno` (`alumnoId @unique`), sin campos para persistir una edición manual de `Calificación C1` o `Calificación C2`.
- `src/lib/domain/informe-final.ts` define `ValoracionIntermedia = "TEA" | "TEP" | ""` sin contemplar `"TED"` para valores `< 4`, y `src/lib/services/final-report.ts` alimenta `cuatrim1`/`cuatrim2` con la antigua `notaFinal` redondeada.
- `src/lib/services/course-excel.ts` exporta en la hoja `"Calificaciones"` las columnas `Prom. C#`, `Final C#` y `Estado C#`.

## Goals / Non-Goals

**Goals:**
- Centralizar en una única función pura de dominio el cálculo cuatrimestral (`calificacionAutomatica`, `calificacion` efectiva con override manual, `intermedio` `TED`/`TEP`/`TEA` y `promedioExacto` sobre `totalContenidos`) reutilizada por Calificaciones, Informe Final (web/PDF) y Excel.
- Persistir la edición manual de `Calificación C1/C2` por alumno y cuatrimestre e invalidarla transaccionalmente ante cualquier alta, modificación o baja de nota de contenido en ese cuatrimestre (o cambio en los contenidos del cuatrimestre que afecte notas).
- Mantener una interfaz limpia y responsive (desktop y mobile) con `Promedio` oculto por defecto y editable en línea para `Calificación C1/C2` con la misma ergonomía que las celdas de notas.

**Non-Goals:**
- Persistir en base de datos la preferencia visual del toggle de mostrar/ocultar `Promedio` (es estado de interfaz de la vista, iniciado siempre oculto por defecto).
- Permitir ingresar `0` manualmente en celdas de notas o en `Calificación C1/C2` (la entrada manual sigue validando notas `1` a `10` en múltiplos de `0.25`; el valor `0` solo surge automáticamente cuando hay al menos una nota cargada y existen contenidos sin nota).

## Decisions

### 1. Persistencia de overrides manuales en `InformeFinalAlumno`
- **Decisión**: Agregar `califC1Manual Float?` y `califC2Manual Float?` al modelo existente `InformeFinalAlumno` en `prisma/schema.prisma`.
- **Racional**: `InformeFinalAlumno` ya posee relación `1:1` con `Alumno` (`alumnoId @unique`, acotado al curso y ciclo lectivo del alumno) y ya es consultado por `obtenerInformeFinalCurso`. Evita crear una tabla adicional y mantiene todos los overrides manuales de calificaciones del alumno en un solo registro.
- **Alternativa descartada**: Crear una tabla separada `CalificacionCuatrimestreManual(alumnoId, cuatrimestre, nota)`. Añade joins innecesarios tanto en `contents-and-grading.ts` como en `final-report.ts` para solo dos columnas escalares.

### 2. Invalidación transaccional del override manual al editar notas
- **Decisión**: En `registrarCalificacion` y `eliminarCalificacion` (`src/lib/services/contents-and-grading.ts`), ejecutar en transacción (`prisma.$transaction`) la escritura/borrado de `Calificacion` junto con `updateMany` sobre `InformeFinalAlumno` del `alumnoId` poniendo `califC1Manual: null` (si `contenido.cuatrimestre === 1`) o `califC2Manual: null` (si `contenido.cuatrimestre === 2`). Asimismo, al crear o eliminar un `ContenidoCurso` en un cuatrimestre, limpiar los overrides manuales de ese cuatrimestre en el curso para garantizar que el nuevo total de contenidos recalcule sin residuos manuales desactualizados.
- **Racional**: Garantiza el invariante de negocio ("si el usuario edita alguna nota vuelve a calcular la columna calificaciones con el mismo criterio") en la capa de servicio, sin depender del cliente.

### 3. Reglas puras de dominio y colores incluyendo `0`
- **Decisión**:
  - Dado `totalContenidos` y `notasRegistradas` (`number[]` con las notas cargadas del alumno en el cuatrimestre) y `calificacionManual` (`number | null`):
    - Si `totalContenidos === 0` o `notasRegistradas.length === 0`:
      - `promedioExacto = null`
      - `calificacionAutomatica = null`
    - Si `totalContenidos > 0` y `notasRegistradas.length > 0`:
      - Se completa el vector de tamaño `totalContenidos` rellenando con `0` cada contenido sin nota (`vacíos = 0`).
      - `promedioExacto = suma(notasRegistradas) / totalContenidos`.
      - `calificacionAutomatica = todos >= 7 ? Math.max(...vector) : Math.min(...vector)` (por lo que si falta algún contenido, el mínimo es `0`).
    - `calificacion = calificacionManual ?? calificacionAutomatica`.
    - `intermedio = valoracionIntermedia(calificacion)`: `null -> ""`, `0 <= n < 4 -> "TED"`, `4 <= n < 7 -> "TEP"`, `7 <= n <= 10 -> "TEA"`.
  - Actualizar `obtenerRangoColorCalificacion(nota)` para que `[0, 4)` retorne `"ROJO"` (antes `(0, 4)` excluía `0`), manteniendo `null`/`undefined`/`NaN`/negativos/`> 10` como `"NEUTRO"`.
- **Racional**: Las celdas vacías siempre se representan con `null` o `undefined`, nunca con `0`. Incluir `0` en `"ROJO"` hace que una `Calificación` calculada en `0` (por contenidos pendientes) y su `TED` asociado se coloreen automáticamente en rojo tanto en UI como en Excel.

### 4. Estructura de UI en `CalificacionesClient.tsx`
- **Decisión**:
  - Incorporar un estado booleano `mostrarPromedio` inicializado en `false` y un botón toggle en la barra del cuatrimestre (`Mostrar promedio` / `Ocultar promedio`).
  - Ordenar las columnas de cierre de cada cuatrimestre después de los contenidos como:
    1. `Calificación C1` (o `Calificación C2` en `2° Cuatrimestre`): celda editable en línea con el mismo input/validación que las notas (`1..10` en pasos de `0.25`, o vaciar para restaurar el cálculo automático) invocando una nueva Server Action `guardarCalificacionCuatrimestreAction`.
    2. `Intermedio`: texto `TED`, `TEP` o `TEA` con el mismo esquema de color (`ROJO`, `VERDE`, `AZUL`) o `—` en neutro.
    3. `Promedio` (renderizada solo cuando `mostrarPromedio === true`): únicamente `promedioExacto.toFixed(2)` con su color por rango (o `—` si es `null`), eliminando nota redondeada, badge de estado y contador `X/Y`.
  - Replicar los mismos tres datos y el respeto por `mostrarPromedio` en las tarjetas mobile.

### 5. Consistencia con Informe Final y Excel
- **Decisión**:
  - `src/lib/domain/informe-final.ts`: ampliar `ValoracionIntermedia` a `"TED" | "TEP" | "TEA" | ""` y actualizar `valoracionIntermedia`.
  - `src/lib/services/final-report.ts`: alimentar `cuatrim1` y `cuatrim2` con `resumenC1.calificacion` y `resumenC2.calificacion` (incluyendo overrides manuales y regla máx/mín). Tanto `InformeFinalClient.tsx` como el generador PDF de Informe Final mostrarán `TED`/`TEP`/`TEA` y las nuevas calificaciones cuatrimestrales.
  - `src/lib/services/course-excel.ts`: en la hoja `"Calificaciones"`, reemplazar `Prom. C#`, `Final C#`, `Estado C#` por `Calificación C#`, `Intermedio C#`, `Promedio C#` en ese orden (en Excel se exportan las tres columnas para que el archivo descargado esté completo), coloreando las tres según el rango.

## Risks / Trade-offs

- **[Calificación decimal en Informe Final]** -> Con la regla de máximo/mínimo o edición manual en cuartos de punto (ej. `8.50`), `1°/2° CUATRIM` puede tener decimales `.25`/`.50`/`.75` en lugar de ser siempre entero. Mitigación: `formatearNotaInforme` en `src/lib/domain/informe-final.ts` ya soporta enteros y decimales con dos posiciones (`8,50`), y `CALIF. FINAL` ya redondea a 2 decimales.
- **[Bloqueo de `prisma generate` en Windows con servidor dev activo]** -> En Windows, `query_engine-windows.dll.node` puede bloquearse si `next dev` está corriendo. Mitigación: detener procesos `node` en el puerto de desarrollo antes de aplicar la migración Prisma y regenerar el cliente.

## Migration Plan & Testing Strategy

1. **Esquema de Base de Datos y Migración**:
   - Agregar `califC1Manual Float?` y `califC2Manual Float?` en `InformeFinalAlumno` (`prisma/schema.prisma`).
   - Generar y aplicar una migración SQL aditiva (`npx prisma migrate dev --name add_calif_cuatrimestre_manual`) sobre PostgreSQL en Docker Compose. Al ser columnas `NULL` por defecto, es 100% retrocompatible y no requiere backfill de datos existentes.
2. **Pruebas Unitarias y de Integración (Vitest)**:
   - Actualizar `src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts` e `informe-final.test.ts` cubriendo: alumno sin notas (`null`), notas todas `>= 7` (máxima), alguna `< 7` (mínima), contenidos vacíos contabilizados como `0` en `Calificación` (`0` rojo -> `TED`) y en `Promedio`, y color de `0` en rojo.
   - Actualizar `src/lib/services/__tests__/contents-and-grading.test.ts`, `final-report.test.ts` y `course-excel.test.ts` verificando persistencia de `califC1Manual`/`califC2Manual`, reseteo automático al editar/borrar una nota de contenido, propagación a Informe Final y columnas/colores en Excel.
3. **Estrategia de Pruebas E2E (Playwright)**:
   - Verificar en `/cursos/[cursoId]/calificaciones`:
     - Que la columna `Promedio` esté **oculta por defecto** al ingresar y pueda mostrarse/ocultarse con el toggle, exhibiendo solo el valor exacto en 2 decimales con su color.
     - Que el orden de columnas sea `Calificación C1` -> `Intermedio` -> `Promedio` (y `Calificación C2` en C2).
     - Que con notas `[8, 9]` y un contenido vacío muestre `Calificación C1 = 0` (rojo), `Intermedio = TED` (rojo) y `Promedio = 5.67` (verde); y al completar el 3° contenido con `7` pase a `Calificación C1 = 9` (azul), `Intermedio = TEA` (azul) y `Promedio = 8.00` (azul).
     - Que editar manualmente `Calificación C1` (ej. a `6`) actualice `Intermedio` a `TEP` (verde) y persista tras recargar, y que luego editar cualquier nota de contenido de C1 vuelva a calcular `Calificación C1` automáticamente.
     - Que `/cursos/[cursoId]/informe-final` refleje los mismos valores en `1° INF. INTERM` y `1° CUATRIM`.
