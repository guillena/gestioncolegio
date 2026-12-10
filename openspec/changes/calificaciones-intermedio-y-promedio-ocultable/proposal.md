# Proposal

## Why

La planilla actual de Calificaciones calcula y exhibe un promedio redondeado que no refleja el criterio pedagógico real de cierre cuatrimestral (nota máxima si todos los contenidos están aprobados con `>= 7`, o nota mínima incluyendo contenidos vacíos como `0` si alguno está por debajo de `7`, con posibilidad de ajuste manual docente y valoración intermedia `TED`/`TEP`/`TEA`). Además, mostrar siempre la columna de promedio con metadatos adicionales recarga visualmente la planilla y desalinea los resultados frente al Informe Final y la exportación Excel.

## What Changes

- **BREAKING**: Se reemplaza el resumen cuatrimestral anterior (`Promedio` visible + nota redondeada + badge `Aprobado`/`En riesgo`) por tres columnas en orden estricto por cuatrimestre: **`Calificación C1/C2`**, **`Intermedio`** y **`Promedio`**.
- **Columna `Calificación C1 / C2`**:
  - Si no hay notas cargadas ni edición manual, muestra vacío (`—`).
  - Cuando existe al menos una nota cargada, todo contenido sin nota cuenta como `0`: si todos los contenidos tienen nota `>= 7` muestra la **nota máxima**; si alguno es `< 7` muestra la **nota más baja** (incluyendo `0` si falta algún contenido), con el color por rango (`0 <= n < 4` rojo, `4 <= n < 7` verde, `7 <= n <= 10` azul).
  - Permite edición manual docente igual que las notas (`1..10` en pasos de `0.25`, o vaciar). Editar, cargar o borrar cualquier nota de contenido de ese cuatrimestre invalida la edición manual del alumno en ese cuatrimestre y recalcula automáticamente.
- **Columna `Intermedio`**: muestra automáticamente **`TED`** (rojo, `0 <= n < 4`), **`TEP`** (verde, `4 <= n < 7`) o **`TEA`** (azul, `7 <= n <= 10`) a partir del valor de `Calificación C1/C2` (o `—` si está vacía).
- **Columna `Promedio`**: **oculta por defecto** con control para mostrarla u ocultarla; muestra únicamente el promedio exacto en dos decimales con su color por rango, dividiendo la suma de notas cargadas (vacíos = `0`) sobre el total de contenidos del cuatrimestre cuando hay al menos una nota cargada.
- **Alineación con Informe Final y Excel**: el Informe Final (web y PDF) y el libro Excel adoptan `Calificación C1/C2`, `TED`/`TEP`/`TEA` y el nuevo orden `Calificación -> Intermedio -> Promedio`.

## Out of Scope

- Modificar la escala de carga de notas individuales por contenido (`1` a `10` en pasos de `0.25`).
- Alterar las fórmulas anuales de `INTEN 1° CUATRIM`, `DICIEMBRE`, `FEBRERO`, `CALIF. FINAL` o `CALIF. DEF.` más allá de recibir la nueva `Calificación C1/C2` e `Intermedio`.
- Acoplar contenidos o cuatrimestres a unidades del programa curricular.

## Capabilities

### New Capabilities
- *(Ninguna)*

### Modified Capabilities
- `contents-and-grading`: redefinición del cálculo de `Calificación C1/C2` (máxima/mínima con vacíos = `0` y edición manual invalidable al editar notas), nueva columna `Intermedio` (`TED`/`TEP`/`TEA`), nuevo cálculo y visibilidad oculta por defecto de `Promedio`, inclusión del `0` calculado en color rojo y orden de columnas por cuatrimestre.
- `final-report`: actualización de `1°/2° CUATRIM` y `1°/2° INF. INTERM` en pantalla y PDF para reflejar `Calificación C1/C2` efectiva y la valoración `TED`/`TEP`/`TEA`.
- `exportar-excel`: actualización de las hojas `"Calificaciones"` e `"Informe Final"` con las columnas `Calificación`, `Intermedio` (`TED`/`TEP`/`TEA`) y `Promedio` y colores por rango.

## Impact

- Base de datos (`prisma/schema.prisma`): campos opcionales de override manual cuatrimestral por alumno (`califC1Manual`, `califC2Manual` en `InformeFinalAlumno`).
- Dominio y servicios: `src/lib/domain/calificaciones.ts`, `src/lib/domain/informe-final.ts`, `src/lib/services/contents-and-grading.ts`, `src/lib/services/final-report.ts`, `src/lib/services/course-excel.ts` y Server Actions en `src/app/actions.ts`.
- UI: `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` e `InformeFinalClient.tsx`.
