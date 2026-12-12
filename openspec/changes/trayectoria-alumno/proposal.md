## Why

Hoy el docente puede ver las notas de un curso en una grilla general por cuatrimestre o en el Informe Final, pero no cuenta con una ficha individual de **Trayectoria** por alumno que resuma de un vistazo —y permita descargar en PDF— qué contenidos **adeuda** (sin calificar), cuáles **desaprobó** (`< 7`) y cuáles **aprobó** (`>= 7`) en cada cuatrimestre del ciclo lectivo.

## What Changes

- **Inicio (`/`) y Menú lateral (`AppShell`):**
  - Reemplazar la tarjeta grande de *Configuración* en la cuadrícula `2×2` del Inicio por **Trayectoria** (`/trayectoria`), dejando las 4 tarjetas principales dedicadas a tareas pedagógicas (**Asistencias**, **Calificaciones**, **Trayectoria** e **Informe Final**).
  - Mover el acceso a **Configuración** en el Inicio a un botón ícono de rueda (`Settings`) a la altura del título con tooltip **`"Configuración"`** (`TooltipIconButton`), y sumar **Trayectoria** al menú lateral.
- **Buscador de alumnos en `/trayectoria`:**
  - Pantalla de búsqueda instantánea de alumnos activos por apellido, nombre o DNI, con filtros por ciclo lectivo (por defecto el ciclo más reciente con cursos) y colegio, mostrando en cada resultado `Apellido, Nombre`, curso, ciclo lectivo y colegio.
- **Acceso directo desde la nómina del curso (`/cursos/[cursoId]/alumnos`):**
  - Agregar en cada fila de alumno activo un enlace/botón **`Trayectoria`** hacia `/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria`.
- **Vista de Trayectoria del alumno (`/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria`):**
  - Encabezado con `Apellido, Nombre`, `Curso`, `Año lectivo`, `Colegio` y acción **`Descargar PDF`**.
  - Detalle separado por **1.º Cuatrimestre** y **2.º Cuatrimestre**, mostrando el resumen cuatrimestral (calificación, valoración `TEA / TEP / TED` y contadores) y tres bloques por cuatrimestre:
    1. **Adeuda** (todos los contenidos del cuatrimestre sin calificación cargada).
    2. **Desaprobó** (contenidos con nota `< 7`, indicando la nota).
    3. **Aprobado** (contenidos con nota `>= 7`, indicando la nota).
  - Cada contenido exhibe nombre, Unidad (`U.I`, `U.II`…), Tipo de actividad y Fecha (`DD/MM`).
- **Descarga en PDF (`GET /api/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/pdf`):**
  - Endpoint autenticado que genera un PDF A4 con el encabezado del alumno/curso/ciclo/colegio y el detalle cuatrimestral de contenidos adeudados, desaprobados y aprobados.

## Capabilities

### New Capabilities
- `trayectoria-alumno`: Buscador de trayectoria desde Inicio, acceso desde nómina del curso, ficha individual de trayectoria por cuatrimestre (Adeuda, Desaprobó, Aprobado) y exportación en PDF A4.

### Modified Capabilities
- *(Ninguna en `openspec/specs/`; actualiza el layout del Inicio y nómina de alumnos.)*

## Impact

- **Dominio y servicios (nuevos):** `src/lib/domain/trayectoria.ts`, `src/lib/services/trayectoria.ts` y `src/lib/services/trayectoria-pdf.ts` (+ tests Vitest).
- **Rutas nuevas:** `src/app/trayectoria/page.tsx`, `src/app/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/page.tsx` y `src/app/api/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/pdf/route.ts`.
- **UI modificada:** `src/app/InicioClient.tsx`, `src/components/AppShell.tsx` y `src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx`.
- **Base de datos:** Sin cambios de schema ni migraciones.

## Out of Scope

- Edición de notas directamente desde la ficha de Trayectoria (la edición continúa realizándose en Calificaciones).
- Envío automático del PDF por correo electrónico.
