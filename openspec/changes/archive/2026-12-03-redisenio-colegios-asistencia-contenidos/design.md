# Design

## Context

El proyecto parte de una app Next.js (App Router, TypeScript) + Prisma ORM + PostgreSQL 16 en Docker Compose con diseño responsive (paleta "Académico Limpio", Inter + `tabular-nums`, `max-w-[1440px]`). Este cambio rediseña el modelo de dominio para reflejar la operación real por **Colegio → Ciclo Lectivo → Curso → Ausencias y Calificaciones por Contenido** (ver `proposal.md`).

## Goals / Non-Goals

**Goals:**
- Eliminar la entidad y vistas de `Programa` como prerrequisito obligatorio.
- Incorporar `Institucion` (Colegio), `CicloLectivo` (con fechas `c1Inicio..c1Fin` y `c2Inicio..c2Fin`), `HorarioCursada`, `Ausencia`, `TipoActividad`, `Contenido` y `Calificacion`.
- Centralizar las reglas de dominio puras (conversión a números romanos, deducción de cuatrimestre por fecha, generación de fechas de cursada por cuatrimestre, validación de múltiplos de `0.25` y regla exacta de redondeo `.49 / .50 / .51`) en módulos testeados unitariamente con Vitest.
- Proveer dos vistas ultra-rápidas dentro de cada curso: **Ausencias** (grilla de 1 clic + alta rápida de alumno) y **Calificaciones** (alta de contenido con unidad romana / tipo único / NAP en el mismo flujo + grilla `Alumno × Contenido` agrupada por `C1`/`C2` con promedio exacto, nota redondeada y estado `Aprobado` / `No aprobado`).

**Non-Goals:**
- Autenticación/login o multi-tenancy por usuario.
- Calendario automático de feriados nacionales o exportación a PDF.

## Decisions

### 1. Nuevo Esquema de Base de Datos y Migración Prisma (PostgreSQL 16)
Se reemplazan las tablas del modelo anterior (`Programa`, `NapCuatrimestre`, `Actividad`, `Evaluacion`) por el nuevo modelo normalizado en `prisma/schema.prisma`:

- `Institucion`: `id`, `nombre` (`@unique`).
- `CicloLectivo`: `id`, `anio` (`@unique`), `c1Inicio`, `c1Fin`, `c2Inicio`, `c2Fin` (`DateTime @db.Date`).
- `Curso`: `id`, `institucionId`, `cicloLectivoId`, `anioEscolar`, `division`, `materia`, `docenteId?`, `@@unique([institucionId, cicloLectivoId, anioEscolar, division, materia])`.
- `HorarioCursada`: `id`, `cursoId`, `diaSemana` (`Int`, `1=Lunes .. 7=Domingo`), `horaInicio` (`String`, `"HH:mm"`), `horaFin` (`String`, `"HH:mm"`).
- `Alumno`: `id`, `cursoId`, `apellido`, `nombre`, `documento?`.
- `Ausencia`: `id`, `alumnoId`, `cursoId`, `fecha` (`DateTime @db.Date`), `tipo` (`enum TipoAusencia { AUSENTE, JUSTIFICADA, TARDE }`), `@@unique([alumnoId, fecha])`.
- `Unidad`: `id`, `cursoId`, `numero` (`Int`), `@@unique([cursoId, numero])` (al crear un curso se inicializan automáticamente las unidades `1..4`, mostradas en romanos `I`, `II`, `III`, `IV`, y se pueden agregar `5`, `6`, ... al vuelo).
- `TipoActividad`: `id`, `nombre` (`@unique`, normalizado/único sin duplicados; seed inicial con `"Actividad de clase"`, `"Evaluación"`, `"Lección"`, `"Trabajo práctico"`).
- `Nap`: `id`, `cursoId`, `codigo`, `descripcion`, `@@unique([cursoId, codigo])`.
- `Contenido`: `id`, `cursoId`, `nombre`, `fecha` (`DateTime @db.Date`), `unidadId`, `tipoActividadId`, `napId`.
- `Calificacion`: `id`, `alumnoId`, `contenidoId`, `nota` (`Float`, múltiplos de `0.25` entre `1` y `10`), `@@unique([alumnoId, contenidoId])`.

**Migración**: al ser un rediseño estructural del MVP en desarrollo local, se crea una nueva migración Prisma (`redisenio_colegios_asistencia_contenidos`) que reemplaza las tablas anteriores y se actualiza `prisma/seed.ts` para dejar datos listos (2 colegios, ciclo `2026` con C1 `01/03–01/07` y C2 `01/08–01/12`, curso `2do 2da — Geografía` con horario `Martes 15:15–17:15`, alumnos, ausencias, contenidos y calificaciones con ejemplos de redondeo `.49 / .50 / .51`).

### 2. Módulos de Dominio Puros (`src/lib/domain/`)
- `romanos.ts`: convierte enteros positivos a números romanos (`1 -> "I"`, `4 -> "IV"`, `5 -> "V"`, etc.).
- `ciclo-lectivo.ts`:
  - `deducirCuatrimestre(fecha, ciclo)`: devuelve `1` si `c1Inicio <= fecha <= c1Fin`, `2` si `c2Inicio <= fecha <= c2Fin`, o `null` (`"Fuera de cuatrimestre"`).
  - `generarFechasCursada(ciclo, cuatrimestre, diasSemana)`: genera el arreglo ordenado de fechas ISO (`YYYY-MM-DD`) dentro del cuatrimestre que coinciden con los días de cursada del curso.
- `calificaciones.ts`:
  - `esNotaCuartoValida(nota)`: valida `1 <= nota <= 10` y `Math.round(nota * 100) % 25 === 0`.
  - `calcularPromedioCuatrimestre(totalContenidos, notasRegistradas)`:
    - Si `notasRegistradas.length === 0` → `{ promedioExacto: null, notaFinal: null, estado: "SIN_EVALUAR" }`.
    - `promedioExacto = Math.round((suma / n) * 100) / 100`.
    - `entero = Math.floor(promedioExacto)` y `centimos = Math.round((promedioExacto - entero) * 100)`.
    - Regla exacta:
      - `centimos <= 49` → `entero`
      - `centimos >= 51` → `entero + 1`
      - `centimos === 50` → `notasRegistradas.length === totalContenidos ? entero + 1 : entero`
    - `estado`: `notaFinal >= 7 ? "APROBADO" : "NO_APROBADO"`.

### 3. Interfaz Responsive y Flujo UX
- Navegación principal simplificada: **Inicio**, **Colegios**, **Ciclos Lectivos**, **Cursos** y **Docentes** (se elimina `/programas`).
- Dentro de `/cursos/[cursoId]` dos pestañas principales: **Ausencias** (`/cursos/[cursoId]/ausencias`) y **Calificaciones** (`/cursos/[cursoId]/calificaciones`), más acceso rápido a horarios y alumnos.
- En **Calificaciones**, la vista principal es directamente la **grilla `Alumno × Contenidos`** del curso (filtrable/agrupada por `1.º Cuatrimestre` y `2.º Cuatrimestre`), con un botón **`+ Agregar contenido`** en la propia grilla (panel/modal rápido) para sumar una nueva columna de contenido al vuelo y calificar enseguida a los alumnos.
- Se mantiene la paleta "Académico Limpio", tipografía **Inter** + `tabular-nums`, contenedores `max-w-[1440px]` para grillas y columna de alumno `sticky left-0` en tablet/desktop, con tarjetas por alumno en mobile (`390px`).

### 4. Estrategia de Pruebas (Vitest + Playwright E2E)
- **Vitest**: pruebas unitarias exhaustivas de `romanos.ts`, `ciclo-lectivo.ts` y `calificaciones.ts` (todos los casos límite `.49`, `.50` completo, `.50` incompleto, `.51`, múltiplos de `0.25`) + pruebas de integración de los servicios contra PostgreSQL.
- **Playwright E2E**: 3 suites nuevas (`e2e/institutions-and-cycles.spec.ts`, `e2e/attendance-tracking.spec.ts`, `e2e/contents-and-grading.spec.ts`) ejecutadas en viewports **desktop (`1440×900`)** y **mobile (`390×844`)**.

## Risks / Trade-offs

- **[Riesgo] Fechas con zonas horarias (UTC vs `-03:00`) al comparar rangos de cuatrimestres o días de cursada** → **Mitigación**: Normalizar todas las fechas calendario como strings ISO `YYYY-MM-DD` (y `Date.UTC(year, month - 1, day)`) tanto en dominio como al leer/guardar campos `@db.Date` en Prisma para evitar desfases de un día.
- **[Riesgo] Muchos días de cursada en un cuatrimestre (~18 columnas)** → **Mitigación**: Grilla con scroll horizontal fluido, columna del alumno fija (`sticky left-0`), y opción de enfocar la semana actual o ver todo el cuatrimestre.
