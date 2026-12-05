# Proposal

## Why

Actualmente la pantalla de Inicio (`/`) es una página estática de presentación con cuatro accesos genéricos que no muestran los cursos del docente. Una vez realizada la configuración inicial (colegios, ciclos y cursos), el uso cotidiano consiste en ingresar rápidamente a **Ausencias**, **Calificaciones** o **Informe Final** de un curso puntual, especialmente los que se dictan en el día.

## What Changes

- **Panel operativo de Inicio (`/`) con datos reales del usuario**:
  - Reemplazar la página estática en `src/app/page.tsx` por un Server Component autenticado que consulta los cursos, colegios y ciclos lectivos del usuario y delega la interacción a un componente cliente (`InicioClient.tsx`).
  - **Cabecera con filtros rápidos**: mostrar título `Inicio`, fecha actual (día de la semana y fecha corta), selector de **Ciclo lectivo** (por defecto el ciclo más reciente) y selector opcional de **Colegio** (*Todos los colegios* por defecto).
  - **Sección "Clases de hoy"**: detectar automáticamente los cursos del ciclo/colegio seleccionado que tienen horario configurado para el día de la semana actual (en hora local del navegador), ordenados por hora de inicio, con 3 botones de acceso directo en 1 clic a **Ausencias**, **Calificaciones** e **Informe**. Si no hay clases programadas para hoy, la sección se oculta.
  - **Sección "Tus cursos"**: mostrar de forma compacta todos los cursos del ciclo lectivo (y colegio si se filtra), cada uno con acceso directo en 1 clic a **Ausencias**, **Calificaciones** e **Informe**, sin botones de edición ni borrado (la administración permanece en `/cursos`).
  - **Estado vacío (0 cursos)**: mostrar una tarjeta clara invitando a crear el primer curso con enlace directo a `/cursos`.

## Out of Scope

- **Administración CRUD en Inicio**: No se crean, editan ni eliminan colegios, ciclos, docentes ni cursos desde `/`.
- **Calendario semanal completo o agenda**: Solo se destacan las clases correspondientes al día actual.
- **Base de datos y APIs**: Sin cambios en `prisma/schema.prisma`, migraciones, seed ni nuevos endpoints.

## Capabilities

### New Capabilities

- `inicio-acceso-rapido`: Pantalla de Inicio operativa orientada al trabajo diario del docente, destacando las clases del día actual según horarios de cursada y listando los cursos filtrables por ciclo lectivo y colegio con acceso directo en 1 clic a Ausencias, Calificaciones e Informe Final.

### Modified Capabilities

<!-- Sin capacidades existentes afectadas. -->

## Impact

- **Página de Inicio**: `src/app/page.tsx` (Server Component autenticado) y nuevo componente cliente `src/app/InicioClient.tsx`.
- **Servicios reutilizados**: `listarCursos`, `listarInstituciones` y `listarCiclosLectivos` en `src/lib/services/institutions-and-cycles.ts` (sin cambios de esquema).
- **Pruebas**: Nuevo test E2E `e2e/inicio-acceso-rapido.spec.ts` en desktop (`1440px`) y mobile (`390px`).
