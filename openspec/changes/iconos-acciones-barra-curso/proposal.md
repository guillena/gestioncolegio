# Proposal

## Why

Las barras de herramientas de las vistas de curso (**Asistencias**, **Calificaciones** y **Alumnos**) acumulan múltiples botones con etiquetas de texto largas (`Ver todas las fechas`, `Días sin clase`, `Descargar PDF`, `Mostrar promedio`, `Ver estructura`, `Mostrar archivados`, `Importar alumnos`, `Agregar alumno`), ocupando ancho horizontal excesivo y generando ruido visual. Representar todas estas acciones de barra mediante botones o enlaces compactos de solo icono con tooltip descriptivo al posar el cursor (hover/focus) reduce drásticamente la carga visual sin perder claridad ni accesibilidad.

## What Changes

- **Controles de solo icono con tooltip descriptivo**:
  - Se reemplaza el texto visible por controles compactos de solo icono que muestran un **tooltip flotante con la descripción de la acción** al posarse encima (hover) o recibir foco de teclado, conservando `aria-label` accesible:
    1. **Importar alumnos** (icono de planilla, tooltip `"Importar alumnos"`): en **Asistencias**, **Calificaciones** y **Alumnos**.
    2. **Agregar alumno** (icono de usuario con `+`, tooltip `"Agregar alumno"`): en **Asistencias**, **Calificaciones** y **Alumnos**.
    3. **Días sin clase** (icono de calendario tachado, tooltip `"Días sin clase"`): en **Asistencias**.
    4. **Ver todas las fechas / Ver últimas fechas** (icono de visibilidad, tooltip dinámico `"Ver todas las fechas (N)"` o `"Ver últimas M fechas"`): en **Asistencias**.
    5. **Descargar PDF de asistencias** (enlace con icono de descarga, tooltip `"Descargar PDF"`): en **Asistencias**.
    6. **Mostrar / Ocultar promedio** (icono de visibilidad, tooltip dinámico `"Mostrar promedio"` u `"Ocultar promedio"`): en **Calificaciones**.
    7. **Ver estructura** (icono de árbol, tooltip `"Ver estructura"`): en **Calificaciones**.
    8. **Mostrar / Ocultar archivados** (icono de archivo, tooltip dinámico `"Mostrar archivados (N)"` u `"Ocultar archivados (N)"`): en **Alumnos**.

## Out of Scope

- Modificar los selectores de cuatrimestre (`1.º Cuatrimestre`, `2.º Cuatrimestre`), el botón primario de alta de contenidos (`Agregar contenido` en **Calificaciones**) y `Descargar Excel` en `CursoHeader`.
- Cambiar el comportamiento funcional de los modales, descargas o vistas que cada acción ejecuta.

## Capabilities

### New Capabilities
- *(Ninguna)*

### Modified Capabilities
- `attendance-tracking`: representación como controles de solo icono con tooltip descriptivo para `Ver todas las fechas` / `Ver últimas fechas`, `Días sin clase`, `Importar alumnos`, `Agregar alumno` y `Descargar PDF` en `/cursos/[cursoId]/asistencias`.
- `importar-alumnos-excel`: representación de `Importar alumnos` junto a `Agregar alumno` como botones de solo icono con tooltip al hacer hover/foco en **Asistencias**, **Calificaciones** y **Alumnos**.
- `archivar-estudiantes`: representación de `Mostrar archivados` / `Ocultar archivados`, `Importar alumnos` y `Agregar alumno` como botones de solo icono con tooltip descriptivo en `/cursos/[cursoId]/alumnos`.
- `contents-and-grading`: representación del control `Mostrar promedio` / `Ocultar promedio` como botón de solo icono con tooltip dinámico en `/cursos/[cursoId]/calificaciones`.
- `estructura-contenidos-curso`: representación del botón `Ver estructura` como botón de solo icono con tooltip descriptivo en `/cursos/[cursoId]/calificaciones`.

## Impact

- Componente reutilizable de UI: `src/components/TooltipIconButton.tsx` (soporte tanto para `<button>` como para enlaces descargables `<a href download>` con tooltip visual instantáneo en hover/foco).
- Vistas de curso actualizadas:
  - `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx`
  - `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx`
  - `src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx`
- Sin impacto en esquema de base de datos (`prisma/schema.prisma`), migraciones ni APIs.
