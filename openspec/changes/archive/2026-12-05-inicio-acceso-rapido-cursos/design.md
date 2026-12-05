# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y el alcance. Actualmente `src/app/page.tsx` es una vista estática sin conexión a la base de datos. Los servicios `listarCursos(uid)`, `listarInstituciones(uid)` y `listarCiclosLectivos(uid)` ya existen en `src/lib/services/institutions-and-cycles.ts` y devuelven toda la información necesaria (incluyendo `horarios` con `diaSemana`, `horaInicio`, `horaFin`, `institucion` y `cicloLectivo`).

## Goals / Non-Goals

**Goals:**
- Convertir `/` en un lanzador operativo rápido con acceso en 1 clic a `Ausencias`, `Calificaciones` e `Informe` por curso, tanto en desktop (`1440px`) como en mobile (`390px`).
- Calcular el día de la semana actual en la fecha local del navegador (mapeando `Date#getDay()` de JS `0=Dom..6=Sáb` al formato ISO `1=Lun..7=Dom` usado en `HorarioCursada.diaSemana`) para evitar desfases de zona horaria con el servidor UTC.
- Separar claramente responsabilidades: `/` es operación diaria en 1 clic; `/cursos` es administración CRUD minimalista.

**Non-Goals:**
- No se agregan consultas ni modelos nuevos en Prisma.
- No se agregan acciones CRUD (crear/editar/eliminar) en `/`.

## Decisions

### 1. Server Component `src/app/page.tsx` + Client Component `src/app/InicioClient.tsx`
- **Decisión**: `src/app/page.tsx` (`export const dynamic = "force-dynamic"`) autentica con `requirePageSession()`, consulta en paralelo `listarCursos`, `listarInstituciones` y `listarCiclosLectivos`, serializa los datos mínimos necesarios y renderiza `<InicioClient />`.
- **Ciclo por defecto**: `listarCiclosLectivos` ordena por `anio` descendente, por lo que `ciclos[0]?.id` es el ciclo más reciente; si el usuario tiene cursos en ese ciclo (o siempre el más reciente disponible), se preselecciona automáticamente.

### 2. Cálculo de "Clases de hoy" en cliente (evitando hydration mismatch)
- **Decisión**: Determinar el día actual (`diaSemanaHoy: 1..7` y etiqueta `Martes 10/03`) dentro de un `useEffect` (o estado inicial seguro que se actualiza al montar en cliente) para respetar la zona horaria local del usuario y evitar warnings de hidratación entre servidor UTC y navegador en Argentina (`UTC-3`).
- Para cada curso filtrado por ciclo + colegio, si tiene uno o más bloques en `curso.horarios` con `h.diaSemana === diaSemanaHoy`, se incluye en `clasesDeHoy` ordenado por `horaInicio` ascendente, mostrando el horario del día (ej. `15:15–17:15`).

### 3. Layout responsive de los accesos en 1 clic
- **Decisión**:
  - En **"Clases de hoy"**: tarjetas destacadas con borde suave de marca (`border-brand-primary/30`), badge de horario (`15:15–17:15`), nombre del curso, colegio y 3 botones claros y equitativos (`Ausencias`, `Calificaciones`, `Informe`).
  - En **"Tus cursos"**: filas/tarjetas compactas con título del curso, colegio (y ciclo si se elige "Todos los ciclos") y los 3 botones en 1 clic (`Ausencias`, `Calificaciones`, `Informe`), adaptándose en mobile (`390px`) a una grilla de 3 columnas o wrap sin desborde horizontal.

### 4. Impacto en esquema de base de datos y migraciones
- **Ninguno**: No se modifica `prisma/schema.prisma`, no hay migraciones ni cambios en `prisma/seed.ts`.

### 5. Estrategia de pruebas E2E con Playwright
- Crear `e2e/inicio-acceso-rapido.spec.ts` cubriendo `desktop` (`1440px`) y `mobile` (`390px`):
  - Verificar que al abrir `/` como `admin`, se muestran el selector de ciclo lectivo (preseleccionado al más reciente), el filtro de colegio y el listado `"Tus cursos"` con el curso semilla (`2do 2da — Geografía`) y sus 3 accesos directos (`Ausencias`, `Calificaciones`, `Informe`), sin botones de editar/eliminar.
  - Verificar que usando `page.clock.setFixedTime` (o un martes como `2026-03-10T15:00:00-03:00`), aparece la sección `"Clases de hoy"` con el curso de los martes (`15:15–17:15`), y en un domingo (`2026-03-08T15:00:00-03:00`) la sección `"Clases de hoy"` se oculta.
  - Verificar navegación en 1 clic desde `/` hacia `/cursos/[id]/ausencias`, `/cursos/[id]/calificaciones` y `/cursos/[id]/informe-final`.

## Risks / Trade-offs

- **[Hidratación SSR vs fecha local del navegador]** → Mitigación: calcular la fecha y `diaSemanaHoy` en `useEffect` en `InicioClient.tsx` para evitar mismatches de SSR/CSR y soportar `page.clock` en Playwright de forma determinista.
- **[Duplicación visual entre "Clases de hoy" y "Tus cursos"]** → Trade-off aceptado: mantener el curso también en `"Tus cursos"` da consistencia y permite encontrar todo el ciclo en un solo lugar; la sección `"Clases de hoy"` actúa como atajo prioritario arriba.
