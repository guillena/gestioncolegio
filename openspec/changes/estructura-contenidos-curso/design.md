## Context

La vista `CalificacionesClient` ya recibe desde el servidor toda la información necesaria para representar la estructura pedagógica del curso:
- `grilla.contenidosC1` y `grilla.contenidosC2` (`ContenidoGrilla[]`, cada uno con `id`, `nombre`, `fechaIso`, `cuatrimestre`, `unidadId`, `unidadNumero`, `unidadRomano`, `tipoActividadId`, `tipoActividadNombre`, `napId`, `napCodigo`, `napDescripcion`).
- `unidadesIniciales` (`{ id, numero }[]` — todas las unidades creadas en el curso, incluso las que aún no tienen contenidos).
- `napsIniciales` (`{ id, codigo, descripcion }[]` — todos los NAP del curso, incluso los que aún no tienen contenidos).
- `tiposIniciales` (`{ id, nombre }[]` — todos los tipos de actividad disponibles).

Además, `CalificacionesClient` mantiene estado local `unidades`, `naps` y `tipos` actualizado cuando el docente crea nuevas unidades, NAP o tipos de actividad en la misma sesión.

## Goals / Non-Goals

**Goals:**
- Permitir consultar la estructura del curso en forma de árbol desde **Calificaciones** sin abandonar la grilla de notas.
- Soportar 3 agrupaciones claras (`unidad`, `nap`, `tipo`) y 3 alcances temporales (`todos`, `1`, `2`).
- Mostrar explícitamente los nodos raíz (Unidades, NAP o Tipos de actividad) con `0 contenidos` en el alcance activo.
- Mantener la lógica de construcción del árbol como función pura testeable con Vitest.
- Garantizar una experiencia legible y responsive en desktop (`1440px`) y mobile (`390px`).

**Non-Goals:**
- No agregar edición ni borrado desde el árbol (solo consulta).
- No agregar nuevas consultas Prisma ni rutas API.
- No modificar la grilla de notas ni la barra horizontal fija (`StickyScrollTable`).

## Decisions

### 1. Módulo puro de dominio para construir el árbol
Se crea `src/lib/domain/estructura-contenidos.ts` con tipos y función pura:
- `AgrupacionEstructura = "unidad" | "nap" | "tipo"`
- `AlcanceEstructura = "todos" | 1 | 2`
- `construirEstructuraContenidos({ contenidosC1, contenidosC2, unidades, naps, tipos, agrupacion, alcance })`

Devuelve:
- `resumen`: `{ totalContenidos, unidadesConContenido, totalUnidades, napsConContenido, totalNaps, tiposConContenido, totalTipos }`
- `grupos: NodoGrupoEstructura[]`, donde cada grupo de nivel 1 tiene:
  - `id`, `titulo`, `subtitulo?`, `totalContenidos`, `vacio: boolean`
  - `subgrupos: NodoSubgrupoEstructura[]` (nivel 2, ordenado por código NAP o número de Unidad; vacío si `totalContenidos === 0`)
  - Cada subgrupo contiene `hojas: HojaContenidoEstructura[]` ordenadas por fecha ascendente y nombre, con `id`, `nombre`, `fechaIso`, `cuatrimestre`, `unidadRomano`, `napCodigo`, `napDescripcion`, `tipoActividadNombre`.

**Por qué:**
- Separa completamente la transformación de datos de la UI.
- Permite cubrir todos los casos borde (0 contenidos, filtros por cuatrimestre, ordenamiento, elementos vacíos) con tests unitarios rápidos en Vitest.

### 2. Estructura jerárquica por cada agrupación
- **Por Unidad (`unidad`)**:
  - Nivel 1: Todas las `unidades` del curso ordenadas por `numero` ascendente (`Unidad I`, `Unidad II`, ...).
  - Nivel 2: NAP presentes dentro de esa unidad (ordenados por `codigo`).
  - Hoja: Contenido con badges de `Tipo de actividad`, fecha (`dd/mm`) y cuatrimestre (`1° C` / `2° C`).
- **Por NAP (`nap`)**:
  - Nivel 1: Todos los `naps` del curso ordenados por `codigo` (natural/alfabético).
  - Nivel 2: Unidades presentes dentro de ese NAP (ordenadas por `numero`).
  - Hoja: Contenido con badges de `Tipo de actividad`, fecha y cuatrimestre.
- **Por Tipo de actividad (`tipo`)**:
  - Nivel 1: Todos los `tipos` del catálogo manteniendo el orden existente.
  - Nivel 2: Unidades presentes dentro de ese tipo (ordenadas por `numero`).
  - Hoja: Contenido con badges de `NAP` (con `title={napDescripcion}`), fecha y cuatrimestre.

Si un nodo de nivel 1 tiene `0 contenidos` en el alcance elegido, se renderiza igual con un badge atenuado `0 contenidos` y sin subgrupos expandibles.

### 3. Modal dedicado reutilizando `CrudModal`
Se crea `src/components/EstructuraContenidosModal.tsx` sobre `CrudModal` (con `maxWidthClass="max-w-4xl"`):
- Controles superiores:
  - Selector segmentado de agrupación (`Por Unidad` | `Por NAP` | `Por Tipo de actividad`).
  - Selector de alcance (`Todo el año` | `1.º C` | `2.º C`).
  - Botón alternador `Expandir todo` / `Colapsar todo`.
- Barra de resumen compacta: `X contenidos · Y/Z unidades · A/B NAP`.
- Lista jerárquica con líneas guía sutiles (`border-l border-[#E2E8F0]`) y botones colapsables con chevrones (`ChevronDown` / `ChevronRight`) para nodos con contenido.
- Estado inicial: al abrir el modal o cambiar de agrupación, los nodos con contenidos arrancan expandidos para lectura inmediata (y los que tienen `0` se ven compactos en una sola línea).
- En `CalificacionesClient`, el botón **"Ver estructura"** (con ícono `Network` o `GitBranch` / `FolderTree` de `lucide-react`) se ubica en la barra de acciones superior junto a `"Importar alumnos"`, `"Agregar alumno"` y `"Agregar contenido"`, visible siempre (incluso si aún no hay contenidos cargados, para ver las unidades/NAP en cero).

## Risks / Trade-offs

- **Catálogo de tipos de actividad con muchos ítems en cero:** Al mostrar los tipos de actividad con `0 contenidos`, la vista `"Por Tipo de actividad"` mostrará los ~6 tipos por defecto aunque algunos no se hayan usado todavía. Mitigación: se renderizan compactos en una sola fila atenuada al final o en su orden natural, manteniendo claridad visual y cumpliendo la regla de visibilidad de elementos en cero.
- **Títulos largos de contenidos o descripciones de NAP en mobile (`390px`):** Mitigación: uso de `min-w-0`, `flex-wrap` para badges y `break-words` para evitar cualquier desborde horizontal en celular.
