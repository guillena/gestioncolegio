## Why

En la vista de **Calificaciones**, los contenidos evaluables se muestran como columnas cronológicas dentro de una grilla por cuatrimestre. Aunque esa vista es ideal para cargar notas, no permite ver con rapidez cómo está estructurado el curso en términos pedagógicos: qué contenidos pertenecen a cada Unidad, qué NAP están cubiertos o descubiertos y qué distribución de Tipos de actividad se está aplicando a lo largo del año.

## What Changes

- Agregar un botón **"Ver estructura"** en la cabecera de la vista **Calificaciones** (`CalificacionesClient`) que abre un modal de **solo consulta** con la estructura jerárquica del curso en forma de árbol.
- Implementar una función pura de dominio para construir el árbol de contenidos con 3 agrupaciones intercambiables:
  - **Por Unidad**: `Unidad → NAP → Contenidos` (mostrando fecha, cuatrimestre y tipo de actividad).
  - **Por NAP**: `NAP → Unidad → Contenidos` (mostrando fecha, cuatrimestre y tipo de actividad).
  - **Por Tipo de actividad**: `Tipo de actividad → Unidad → Contenidos` (mostrando fecha, cuatrimestre y NAP).
- Incluir filtro de alcance (**Todo el año**, **1.º Cuatrimestre**, **2.º Cuatrimestre**), indicadores de resumen arriba del árbol y controles para expandir/colapsar ramas individualmente o en bloque.
- Mostrar siempre las **Unidades**, **NAP** y **Tipos de actividad** que tengan **0 contenidos** en el alcance seleccionado, marcados visualmente para detectar huecos de planificación.

## Capabilities

### New Capabilities
- `estructura-contenidos-curso`: Modal de consulta jerárquica en forma de árbol dentro de Calificaciones para visualizar la relación entre Contenidos, Unidades, NAP y Tipos de actividad, con agrupación dinámica, filtro por cuatrimestre y visibilidad de elementos sin contenidos.

### Modified Capabilities
- Ninguna (no modifica reglas de calificación, persistencia ni exportación).

## Impact

- **Dominio (nuevo):** `src/lib/domain/estructura-contenidos.ts` + tests unitarios en `src/lib/domain/__tests__/estructura-contenidos.test.ts`.
- **UI (nuevo):** `src/components/EstructuraContenidosModal.tsx` (reutilizando `CrudModal` con ancho amplio y scroll interno en el árbol).
- **UI (modificado):** `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` (botón `"Ver estructura"` y apertura del modal usando los datos ya cargados en cliente).
- **Base de datos / APIs:** Sin cambios de schema ni nuevos endpoints.
- **Tests E2E (nuevo):** `e2e/estructura-contenidos.spec.ts` en desktop (`1440px`) y mobile (`390px`).

## Out of Scope

- Edición, creación o eliminación de contenidos, unidades, NAP o tipos de actividad desde el modal de estructura (la vista es estrictamente de solo consulta).
- Exportación del árbol de estructura a PDF o Excel.
- Visualización de notas o promedios de alumnos dentro del árbol.
