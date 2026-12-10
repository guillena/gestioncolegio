# estructura-contenidos-curso Specification

## Purpose

TBD - created by archiving change estructura-contenidos-curso. Update Purpose after archive.

## Requirements

### Requirement: Modal de consulta de estructura de contenidos en Calificaciones
La vista de **Calificaciones** SHALL incluir un botón **"Ver estructura"** que abra un modal de solo consulta para inspeccionar la estructura pedagógica del curso sin abandonar la grilla de notas. El modal MUST poder cerrarse mediante botón de cierre, tecla `Escape` o clic fuera del contenido, y SHALL NO incluir controles de creación, edición ni eliminación de contenidos.

#### Scenario: Apertura y cierre del modal de estructura desde Calificaciones
- **WHEN** el docente se encuentra en `/cursos/[cursoId]/calificaciones` y hace clic en el botón **"Ver estructura"**
- **THEN** se abre el modal con el título **"Estructura de contenidos"** mostrando la jerarquía del curso en modo de solo consulta
- **AND** no se renderizan botones de editar ni eliminar dentro del árbol
- **AND** al cerrar el modal, el docente regresa a la grilla de Calificaciones sin perder el estado actual

### Requirement: Árbol jerárquico con agrupación dinámica
El modal de estructura SHALL permitir visualizar la relación de los contenidos del curso en forma de árbol con tres agrupaciones intercambiables: **Por Unidad** (`Unidad → NAP → Contenidos`), **Por NAP** (`NAP → Unidad → Contenidos`) y **Por Tipo de actividad** (`Tipo de actividad → Unidad → Contenidos`). Cada nodo con contenidos SHALL ser colapsable/expandible individualmente y mediante una acción global de expandir o colapsar todo.

#### Scenario: Cambio entre agrupaciones del árbol
- **WHEN** el docente abre el modal de estructura con contenidos cargados en distintas Unidades, NAP y Tipos de actividad
- **THEN** por defecto se muestra la vista **Por Unidad** (`Unidad → NAP → Contenidos`), donde cada hoja muestra nombre del contenido, tipo de actividad, fecha y cuatrimestre
- **AND** al seleccionar **Por NAP**, el árbol se reorganiza en `NAP → Unidad → Contenidos` mostrando código y descripción del NAP en el nivel raíz
- **AND** al seleccionar **Por Tipo de actividad**, el árbol se reorganiza en `Tipo de actividad → Unidad → Contenidos` mostrando el código del NAP en cada contenido

#### Scenario: Colapsar y expandir ramas del árbol
- **WHEN** el docente hace clic en un nodo con contenidos o en el control global **"Colapsar todo" / "Expandir todo"**
- **THEN** las ramas correspondientes ocultan o vuelven a mostrar sus subniveles sin recargar la página

### Requirement: Filtro por período y resumen de cobertura
El modal de estructura SHALL incluir un filtro de alcance temporal con las opciones **Todo el año** (por defecto), **1.º Cuatrimestre** y **2.º Cuatrimestre**, junto con una barra de resumen que muestre la cantidad total de contenidos visibles y cuántas Unidades y NAP tienen al menos un contenido en el alcance seleccionado.

#### Scenario: Filtrado por cuatrimestre en el árbol
- **WHEN** el curso tiene contenidos en ambos cuatrimestres y el docente selecciona **1.º Cuatrimestre** en el filtro de alcance
- **THEN** el árbol y el resumen muestran únicamente los contenidos del 1.º Cuatrimestre
- **AND** al volver a **Todo el año**, se muestran nuevamente los contenidos de ambos cuatrimestres

### Requirement: Visibilidad de entidades con cero contenidos
En cualquiera de las tres agrupaciones (**Por Unidad**, **Por NAP** y **Por Tipo de actividad**), el árbol MUST mostrar también las entidades del nivel raíz que tengan **0 contenidos** en el alcance seleccionado, identificándolas con una etiqueta explícita (`0 contenidos`) para facilitar la detección de huecos de planificación.

#### Scenario: Unidades y NAP sin contenidos visibles en el árbol
- **WHEN** un curso tiene Unidades o NAP configurados que todavía no tienen contenidos asociados en el alcance seleccionado
- **THEN** esas Unidades o NAP aparecen listados en el árbol con la indicación `0 contenidos`
- **AND** en el resumen superior se refleja la relación entre entidades con contenido y el total configurado (por ejemplo, `2/4 unidades` y `1/2 NAP`)
