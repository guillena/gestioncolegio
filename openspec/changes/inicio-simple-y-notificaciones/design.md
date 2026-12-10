## Context

Actualmente:
- `src/app/page.tsx` + `src/app/InicioClient.tsx` muestran filtros de ciclo/colegio, una sección "Clases de hoy" y el listado completo de cursos con 5 botones por curso.
- `src/components/AppShell.tsx` muestra en el menú lateral: `Inicio`, `Colegios`, `Ciclos Lectivos`, `Cursos`, `Docentes`.
- `Usuario` en `prisma/schema.prisma` no guarda preferencias de alertas.
- Ya existen utilidades de dominio reutilizables: `generarFechasCursada`, `toIsoDate`, `nombreDiaSemana` (`src/lib/domain/ciclo-lectivo.ts`), y el campo `archivado` en `Alumno` y el modelo `DiaSinClase`.

## Goals / Non-Goals

**Goals:**
- Reducir el Inicio (`/`) a 4 botones grandes y claros + un card de Notificaciones debajo.
- Unificar la navegación diaria entre Inicio y Menú Lateral (`Inicio`, `Asistencias`, `Calificaciones`, `Informe Final`, `Configuración`).
- Evitar errores de curso equivocado mediante el flujo *elegir tarea → elegir curso* (con redirección automática si el docente tiene solo 1 curso).
- Calcular notificaciones con precisión sobre días efectivos de clase hasta hoy y contenidos con `fecha <= hoy`, excluyendo alumnos archivados.
- Persistir la configuración de alertas por usuario en PostgreSQL y exponerla en `/configuracion`.

**Non-Goals:**
- No crear un sistema de mensajería ni cola asíncrona; las notificaciones se calculan on-demand al cargar `/` (rápido y siempre actualizado).
- No romper rutas existentes (`/cursos`, `/colegios`, `/ciclos`, `/docentes`, `/cursos/[cursoId]/*`).

## Decisions

### 1. Rutas puente por tarea (`/asistencias`, `/calificaciones`, `/informe-final`)
En lugar de duplicar un modal selector entre `InicioClient` y `AppShell`, se crean 3 páginas Server Component muy livianas que delegan en un componente compartido `SelectorCursoSeccion`:
- `src/app/asistencias/page.tsx` → sección `"asistencias"`
- `src/app/calificaciones/page.tsx` → sección `"calificaciones"`
- `src/app/informe-final/page.tsx` → sección `"informe-final"`

Comportamiento:
- Si el usuario tiene **1 solo curso** (en el ciclo más reciente con cursos, o en total si solo existe 1): `redirect('/cursos/' + curso.id + '/' + seccion)` directo en el servidor.
- Si el usuario tiene **más de 1 curso**: muestra el selector limpio de cursos con tarjetas grandes, destacando arriba **"Clases de hoy"** (si corresponde) y debajo el resto de los cursos, con filtro opcional por colegio/ciclo solo si tiene más de uno.
- Si el usuario tiene **0 cursos**: estado vacío claro con botón directo a `/cursos`.

**Por qué:** Tanto los 4 botones del Inicio como el menú lateral apuntan a las mismas rutas (`/asistencias`, `/calificaciones`, `/informe-final`, `/configuracion`), el estado activo del menú funciona en cualquier subruta (`/asistencias` o `/cursos/[id]/asistencias`), y el botón Atrás del navegador se comporta de forma natural.

### 2. Hub de Configuración (`/configuracion`)
`src/app/configuracion/page.tsx` renderiza:
1. Cuadrícula limpia de 4 tarjetas administrativas: **Cursos** (`/cursos`), **Colegios** (`/colegios`), **Ciclos Lectivos** (`/ciclos`) y **Docentes** (`/docentes`).
2. Sección **Notificaciones y alertas** (`ConfiguracionNotificacionesClient`): formulario simple con switches para activar/desactivar cada alerta y campos numéricos (mínimo `1`, máximo `30`) para:
   - Ausentes seguidos (por defecto `4`, con aclaración *"ej. 4 equivale a más de 3 ausentes seguidos"*).
   - Calificaciones sin calificar (por defecto `3`).
   - Guardado vía Server Action `actualizarPreferenciasNotificacionesAction` con feedback inline.

### 3. Persistencia en `Usuario`
Se agregan 4 campos con valores por defecto en `model Usuario` (`prisma/schema.prisma`) mediante migración aditiva:
- `alertaAusenciasActiva Boolean @default(true)`
- `alertaAusenciasMinimo Int @default(4)`
- `alertaCalificacionesActiva Boolean @default(true)`
- `alertaCalificacionesMinimo Int @default(3)`

### 4. Motor de cálculo de notificaciones
Se divide en:
- **Dominio puro (`src/lib/domain/notificaciones-inicio.ts`)**:
  - `calcularRachaAusentesActual(fechasEfectivasHastaHoy, tiposPorFecha)`: recorre las fechas efectivas del curso `<= hoy` desde la más reciente hacia atrás y cuenta cuántos registros consecutivos tienen `tipo === "AUSENTE"`. Se detiene en la primera fecha que no sea `AUSENTE` (presente, justificada o tarde).
  - `calcularNotificacionesCurso(...)`: para cada alumno activo (`archivado === false`), evalúa:
    1. Si `alertaAusenciasActiva` y `rachaActual >= alertaAusenciasMinimo` → emite alerta de tipo `"AUSENCIAS_CONSECUTIVAS"` con `cantidad = rachaActual` y enlace `/cursos/${cursoId}/asistencias`.
    2. Si `alertaCalificacionesActiva`: cuenta los contenidos del curso con `fechaIso <= hoyIso` sin nota registrada para ese alumno; si `pendientes >= alertaCalificacionesMinimo` → emite alerta de tipo `"CALIFICACIONES_PENDIENTES"` con `cantidad = pendientes` y enlace `/cursos/${cursoId}/calificaciones`.
- **Servicio de servidor (`src/lib/services/notificaciones-inicio.ts`)**:
  - Consulta en paralelo las preferencias del `Usuario` y los cursos del usuario (del ciclo lectivo más reciente que tenga cursos, para no arrastrar alertas de años anteriores) con alumnos activos, horarios, días sin clase, ausencias, contenidos (`fecha <= hoy`) y calificaciones.
  - Ordena las notificaciones priorizando mayor cantidad y luego por curso/alumno.

## Risks / Trade-offs

- **Tests E2E existentes que usan el menú lateral o el Inicio antiguo:**
  - `e2e/inicio-acceso-rapido.spec.ts` verificaba el listado anterior en `/`. Se actualizará para reflejar el nuevo Inicio simple y el selector de curso.
  - Otros tests E2E navegan directo con `page.goto("/cursos")`, `page.goto("/colegios")`, etc., por lo que mantener todas las rutas intactas garantiza compatibilidad total.
- **Regeneración de Prisma Client en Windows:** Si `next dev` está corriendo, `prisma generate` puede devolver `EPERM` sobre el DLL de query engine; se documenta reiniciar/detener `next dev` solo si hace falta regenerar el cliente.
