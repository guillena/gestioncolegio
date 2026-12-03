# Design

## Context

El proyecto parte de un repositorio vacío (greenfield). Según lo establecido en `proposal.md`, la arquitectura debe garantizar tres ejes desacoplados:
1. **Estructura curricular estable**: `Programa → Unidad → NAP` (sin fechas ni cuatrimestres en la unidad, y sin actividades acopladas directamente al NAP).
2. **Planificación temporal flexible**: `NAP ↔ Cuatrimestre` vinculada al curso/año lectivo, soportando abordaje en 1.º cuatrimestre (`C1`), 2.º cuatrimestre (`C2`) o ambos con porcentajes y observaciones.
3. **Evaluación dinámica año a año**: `NAP → Actividad (por año lectivo/curso) → Evaluación (por alumno, nota 1..10)`, con cálculo automático del estado individual y del promedio por NAP (`>= 7` Aprobado, `< 7` Intensificar).

## Goals / Non-Goals

**Goals:**
- Proveer una aplicación web Full-Stack monolítica y tipada de punta a punta con **Next.js (App Router + TypeScript)** y **Prisma ORM**.
- Modelar una base de datos relacional normalizada que impida acoplar unidades a cuatrimestres y permita reutilizar un mismo `Programa` (sus `Unidades` y `NAPs`) a través de múltiples cursos y años lectivos.
- Centralizar la lógica de cálculo de promedios y estados de NAP (`Aprobado`, `Intensificar`, `Sin evaluar`) en un módulo de dominio puro y testeable unitariamente.
- Ofrecer una interfaz docente ágil con vistas de:
  1. Estructura académica y padrón de alumnos del curso.
  2. Programa curricular (Unidades y NAPs).
  3. Matriz de planificación cuatrimestral (`NAP ↔ C1 / C2` con porcentajes y observaciones).
  4. Grilla de actividades del año lectivo, carga rápida de notas (`1..10`) y resumen de NAPs aprobados vs. a intensificar por alumno.

**Non-Goals:**
- Autenticación multi-tenant compleja o integración con sistemas ministeriales externos en este MVP (se incluye la entidad `Docente` y selección/gestión directa en la UI).
- Boletines oficiales impresos en PDF con firma digital o asistencia diaria de alumnos.
- Ponderaciones personalizadas complejas entre actividades de un mismo NAP (en este MVP todas las actividades evaluadas de un NAP tienen igual peso en el promedio simple del NAP).

## Decisions

### 1. Stack Full-Stack con Next.js (App Router) + TypeScript + Prisma
- **Decisión**: Utilizar Next.js con App Router, Server Components para lectura directa de datos, Route Handlers / Server Actions validados con `zod` para mutaciones y Prisma ORM.
- **Por qué**: Reduce la fricción entre frontend y backend al compartir tipos generados por Prisma, facilita el despliegue unificado y acelera el desarrollo de grillas interactivas de carga de notas y planificación.
- **Alternativas consideradas**:
  - *SPA React + API Express/NestJS separada*: Descartado para el MVP porque duplica contratos de tipos y configuración sin beneficio para un equipo/proyecto unificado.

### 2. Motor de base de datos y servicios locales con Docker Compose (PostgreSQL 16)
- **Decisión**: Ejecutar **PostgreSQL 16** en un contenedor local administrado mediante `docker-compose.yml` (con volumen persistente y `healthcheck`), configurando Prisma con `provider = "postgresql"`. Cualquier servicio adicional que requiera el entorno de desarrollo (por ejemplo, Adminer o Mailpit) se agregará al mismo `docker-compose.yml`.
- **Por qué**: Garantiza paridad total entre el ambiente de desarrollo y producción desde el primer día (mismos tipos de datos, índices y migraciones SQL) y evita instalar motores de base de datos directamente en el sistema operativo host.
- **Alternativas consideradas**:
  - *SQLite local*: Descartado porque difiere de PostgreSQL en tipos de datos, concurrencia y comportamiento de migraciones.

### 3. Separación entre `Programa` reutilizable y `Curso` anual en el modelo de datos
- **Decisión**:
  - `Programa` representa la estructura curricular de una asignatura para un año escolar (`añoEscolar`, `asignatura`, `nombre`) y contiene `Unidad` (`numero`, `nombre`) → `Nap` (`codigo`, `descripcion`).
  - `Curso` representa una cursada concreta en un `anioLectivo` (`anioEscolar`, `asignatura`, `anioLectivo`, `docenteId`, `programaId`). Múltiples cursos de distintos años lectivos (ej. 2026 y 2027) pueden apuntar al mismo `programaId`.
  - `NapCuatrimestre` vincula `napId` + `cursoId` + `cuatrimestre` (`1` o `2`) con `porcentaje` (`0..100`) y `observacion`. Al incluir `cursoId` (o `anioLectivo`), un mismo programa puede tener un ritmo de avance en 2026 (ej. Unidad 1 de marzo a junio) y otro ritmo distinto en 2027 (ej. Unidad 1 de marzo a agosto) sin alterar el programa base.
  - `Actividad` vincula `napId` + `cursoId` + `anioLectivo` con `descripcion` y `tipo`.
  - `Evaluacion` vincula `alumnoId` + `actividadId` con `nota` (`Decimal/Float` o `Int` en rango `1..10`) y restricción de unicidad `@@unique([alumnoId, actividadId])`.

```mermaid
erDiagram
    DOCENTE ||--o{ CURSO : "dicta"
    PROGRAMA ||--o{ CURSO : "se aplica en"
    PROGRAMA ||--|{ UNIDAD : "contiene"
    UNIDAD ||--|{ NAP : "contiene"
    CURSO ||--o{ ALUMNO : "matricula"
    CURSO ||--o{ NAP_CUATRIMESTRE : "planifica en año"
    NAP ||--o{ NAP_CUATRIMESTRE : "se trabaja en C1/C2"
    CURSO ||--o{ ACTIVIDAD : "evalúa en año"
    NAP ||--o{ ACTIVIDAD : "evaluado mediante"
    ALUMNO ||--o{ EVALUACION : "recibe"
    ACTIVIDAD ||--o{ EVALUACION : "califica con"
```

### 4. Regla de dominio para el cálculo de estado del NAP
- **Decisión**: Implementar un servicio de dominio puro (`src/lib/domain/nap-evaluation.ts`) que reciba las actividades de un NAP en el curso/año lectivo y las evaluaciones de un alumno:
  - **Estado de Actividad**: `nota >= 7` → `APROBADO`; `nota < 7` → `INTENSIFICAR`; sin nota → `PENDIENTE`.
  - **Promedio del NAP**: promedio aritmético de las notas registradas del alumno en las actividades de ese NAP (redondeado a 2 decimales).
  - **Estado del NAP**:
    - Sin actividades evaluadas → `SIN_EVALUAR`
    - `promedio >= 7` → `APROBADO`
    - `promedio < 7` → `INTENSIFICAR`
- **Por qué**: Al no persistir el estado calculado como columna rígida sino computarlo de forma determinística a partir de `Evaluacion`, se evitan inconsistencias cuando el docente corrige una nota o agrega una nueva actividad en el año lectivo.

### 5. Sistema de diseño, tipografía y layout responsive
- **Paleta de colores ("Académico Limpio")**:
  - Fondo general: `#F8FAFC` (Slate 50); tarjetas y tablas: `#FFFFFF` con borde `#E2E8F0` (Slate 200).
  - Texto primario: `#0F172A` (Slate 900); secundario: `#475569` (Slate 600).
  - Color primario de acción: `#2563EB` (hover `#1D4ED8`).
  - Estados semánticos de evaluación: **Aprobado (`>= 7`)** `#DCFCE7` / `#166534`; **Intensificar (`< 7`)** `#FEF3C7` / `#92400E`; **Sin evaluar / Pendiente** `#F1F5F9` / `#475569`.
- **Tipografía**:
  - **Inter** (`next/font/google`) como fuente principal para máxima legibilidad en tablas densas y formularios.
  - `tabular-nums` en todas las notas, promedios y porcentajes (y opcionalmente **JetBrains Mono** para códigos de NAP) para mantener alineación numérica vertical.
- **Ancho máximo y comportamiento responsive**:
  - Contenedor máximo de **`1440px`** (`max-w-[1440px] mx-auto`) para vistas con grillas (`Alumnos × Actividades` y matriz `NAP ↔ Cuatrimestre`), **`1280px`** (`max-w-7xl`) para vistas generales y **`768px`** (`max-w-3xl`) para formularios, evitando deformaciones en monitores ultrawide.
  - **Desktop (`>= 1024px`)**: barra lateral fija (`240px`) + contenido principal centrado.
  - **Tablet (`768px – 1023px`)**: menú lateral colapsado en drawer; grillas con scroll horizontal interno y columna de alumno fija (`sticky left-0`).
  - **Mobile (`< 768px`)**: navegación superior con drawer, listas administrativas en tarjetas apiladas y carga de notas optimizada por alumno/actividad.

### 6. Estrategia de pruebas (Unitarias, Integración y E2E con Playwright)
- **Decisión**: Utilizar **Vitest** para reglas de dominio y servicios de datos, y **Playwright** para pruebas End-to-End (E2E) por cada funcionalidad ejecutadas contra la aplicación conectada al contenedor PostgreSQL local.
- **Cobertura responsive**: Configurar proyectos de Playwright para viewport **desktop (`1440×900`)** y **mobile (`390×844`)** de modo que cada vista principal verifique tanto el flujo funcional como la ausencia de desbordamientos o deformaciones.

## Risks / Trade-offs

- **[Riesgo] Cambio en el programa curricular compartido por cursos de años anteriores** → **Mitigación**: Impedir la eliminación de un `Nap` si ya posee registros en `Actividad` o `Evaluacion` asociados (o ofrecer clonado de programa cuando se requiere una reforma curricular estructural).
- **[Riesgo] Alumno sin nota en una de varias actividades de un NAP** → **Mitigación**: La interfaz mostrará claramente cuántas actividades del NAP fueron calificadas para ese alumno (ej. `2/3 actividades evaluadas`), calculando el promedio sobre las actividades calificadas y alertando si quedan actividades pendientes.
- **[Riesgo] Carga tediosa de calificaciones alumno por alumno** → **Mitigación**: Diseñar una vista de grilla matricial (`Alumnos × Actividades del NAP`) con edición inline para cargar notas del 1 al 10 rápidamente.
