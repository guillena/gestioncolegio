# Design

## Context

Ver `proposal.md` para la motivación funcional. Las tres vistas de operación diaria del curso concentran en su barra superior diversas acciones de visualización, nómina y exportación:
- **Asistencias** (`src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx`): `Ver todas las fechas (N)` / `Ver últimas M fechas`, `Días sin clase`, `Importar alumnos`, `Agregar alumno` y `Descargar PDF`.
- **Calificaciones** (`src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx`): `Mostrar promedio` / `Ocultar promedio`, `Ver estructura`, `Importar alumnos` y `Agregar alumno` (además de `Agregar contenido`).
- **Alumnos** (`src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx`): `Mostrar archivados (N)` / `Ocultar archivados (N)`, `Importar alumnos` y `Agregar alumno`.

## Goals / Non-Goals

**Goals:**
- Proveer en `TooltipIconButton` (`src/components/TooltipIconButton.tsx`) soporte unificado tanto para botones de acción (`<button type="button">`) como para enlaces de descarga (`<a href="..." download>`) manteniendo dimensiones compactas (`36×36px` / `h-9 w-9`), `aria-label` accesible y **tooltip visual flotante** (`role="tooltip"`) inmediato en hover/foco acotado a los márgenes del viewport.
- Convertir a controles de solo icono con tooltip las 8 acciones de barra especificadas en **Asistencias**, **Calificaciones** y **Alumnos**.
- Conservar `aria-label` y `data-testid` existentes (`toggle-todas-fechas`, `btn-descargar-asistencias-pdf`, `toggle-promedio`, `btn-toggle-archivados`) para mantener accesibilidad WCAG y trazabilidad en pruebas.

**Non-Goals:**
- Agregar librerías de UI de terceros (Radix/Floating UI).
- Convertir en solo-icono los tabs de cuatrimestre, `Agregar contenido` o la cabecera general `CursoHeader`.

## Decisions

### 1. Extensión de `TooltipIconButton` para soportar enlaces descargables (`href` + `download`)
- **Decisión**: Permitir en `TooltipIconButtonProps` las propiedades opcionales `href?: string` y `download?: boolean` (haciendo `onClick` opcional cuando se provee `href`).
  - Cuando `href` está definido, el componente renderiza un elemento `<a>` con las mismas clases de tamaño/variante (`h-9 w-9`), `aria-label={label}`, `data-testid={testId}`, `download={download}` y los mismos manejadores de tooltip (`onMouseEnter`, `onMouseMove`, `onMouseLeave`, `onFocus`, `onBlur`), conteniendo únicamente el icono SVG (`aria-hidden="true"`).
  - Cuando `href` no está definido, continúa renderizando `<button type="button">`.
- **Racional**: Permite que `Descargar PDF` en **Asistencias** conserve la descarga nativa por enlace (`href="/api/cursos/[cursoId]/asistencias/pdf"` + `download`) y su `getAttribute("href")` sin duplicar la lógica de posicionamiento del portal de tooltip.

### 2. Variantes visuales y textos descriptivos por acción
- **Decisión**:
  - **En Asistencias**:
    - `Ver todas las fechas (N)` / `Ver últimas M fechas`: `Eye` / `EyeOff`, `testId="toggle-todas-fechas"`, `pressed={verTodasFechas}`, variante `"active"` o `"default"`.
    - `Días sin clase`: `CalendarOff`, `testId="btn-dias-sin-clase"`, variante `"default"`.
    - `Importar alumnos`: `FileSpreadsheet`, `testId="btn-importar-alumnos"`, variante `"default"`.
    - `Agregar alumno`: `UserPlus`, `testId="btn-agregar-alumno"`, `pressed={showAddAlumno}`, variante `"active"` u `"outline-primary"`.
    - `Descargar PDF`: `Download`, `testId="btn-descargar-asistencias-pdf"`, `href={/api/cursos/${cursoId}/asistencias/pdf}`, `download`, variante `"solid-primary"`.
  - **En Calificaciones**:
    - `Mostrar promedio` / `Ocultar promedio`: `Eye` / `EyeOff`, `testId="toggle-promedio"`, `pressed={mostrarPromedio}`, variante `"active"` o `"default"`.
    - `Ver estructura`: `FolderTree`, `testId="btn-ver-estructura"`, variante `"default"`.
    - `Importar alumnos`: `FileSpreadsheet`, `testId="btn-importar-alumnos"`, variante `"default"`.
    - `Agregar alumno`: `UserPlus`, `testId="btn-agregar-alumno"`, `pressed={showAddAlumno}`, variante `"active"` u `"outline-primary"`.
  - **En Alumnos**:
    - `Mostrar archivados (N)` / `Ocultar archivados (N)`: `Archive`, `testId="btn-toggle-archivados"`, `pressed={mostrarArchivados}`, variante `"active"` o `"default"`.
    - `Importar alumnos`: `FileSpreadsheet`, `testId="btn-importar-alumnos"`, variante `"default"`.
    - `Agregar alumno`: `UserPlus`, `testId="btn-agregar-alumno"`, variante `"solid-primary"`.

## Risks / Trade-offs

- **[Pruebas E2E que validaban texto visible dentro de los botones convertidos]** -> `e2e/exportar-asistencias-pdf.spec.ts` comprobaba `toContainText("Descargar PDF")` sobre `btn-descargar-asistencias-pdf`, y `e2e/contents-and-grading.spec.ts` comprobaba `toContainText("Mostrar promedio")` / `"Ocultar promedio"` sobre `toggle-promedio`. Mitigación: actualizar esas aserciones para verificar que el control renderice texto vacío (`toHaveText("")`), posea el `aria-label` correspondiente y muestre el tooltip (`role="tooltip"`) al hacer `hover()`.

## Migration Plan & Testing Strategy

1. **Impacto en Esquema de Base de Datos y Migraciones**:
   - **Ninguno**: cambio exclusivamente de interfaz de usuario; no modifica `prisma/schema.prisma`, migraciones ni `prisma/seed.ts`.
2. **Estrategia de Pruebas E2E con Playwright**:
   - Verificar en viewports desktop (`1440px`) y mobile (`390px`) en `/cursos/[cursoId]/asistencias`, `/cursos/[cursoId]/calificaciones` y `/cursos/[cursoId]/alumnos`:
     - Que los 8 controles (`Ver todas las fechas`, `Días sin clase`, `Descargar PDF`, `Mostrar promedio`, `Ver estructura`, `Mostrar archivados`, `Importar alumnos`, `Agregar alumno`) se rendericen únicamente con su icono (texto interno vacío `""`).
     - Que al posar el cursor (`hover()`) sobre cada control aparezca el tooltip (`role="tooltip"`) con la descripción esperada (incluyendo actualización dinámica en los toggles de fechas, promedio y archivados).
     - Que cada control ejecute su acción normal (descarga HTTP 200 de PDF, toggle de columna `Promedio`, apertura del modal `Estructura de contenidos`, despliegue del panel `Alumnos archivados`, importación Excel y alta de alumno).
