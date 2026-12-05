# Proposal

## Why

En la grilla de Calificaciones de un curso, los tipos de actividad iniciales hoy son parciales y solo existen si se corrió el seed, además de que la interfaz permite dar de alta o eliminar un contenido pero no editarlo una vez creado. Garantizar los 6 tipos de actividad estándar por defecto y habilitar la edición de contenidos (conservando la opción de crear nuevos tipos de actividad al vuelo) agiliza la gestión docente diaria y evita tener que borrar y volver a cargar un contenido con notas ya registradas.

## What Changes

- Asegurar de manera idempotente (tanto en `listarTiposActividad()` como en `prisma/seed.ts`) que siempre estén disponibles por defecto los 6 tipos de actividad solicitados: **Actividad de clase**, **TP individual**, **TP Grupal**, **Lección**, **Evaluación** y **Otros**, mostrados primero en ese orden seguido de cualquier tipo personalizado.
- Mantener la posibilidad actual de agregar nuevos tipos de actividad únicos (`+ Nuevo tipo de actividad`) tanto al dar de alta como al editar un contenido.
- Incorporar la edición completa de un contenido existente (`nombre`, `fecha`, `unidad`, `tipo de actividad` y `NAP`) en servicio (`actualizarContenido`), Server Action (`actualizarContenidoAction`) y en la vista de Calificaciones (desktop y mobile), preservando intactas todas las calificaciones ya cargadas para ese contenido.

### Out of Scope

- Eliminación o edición de tipos de actividad existentes.
- Cambios en el esquema relacional de PostgreSQL (`prisma/schema.prisma` ya soporta todos los campos necesarios en `Contenido` y `TipoActividad`).
- Modificación de las reglas de cálculo de promedios, redondeo `.50` o Informe Final.

## Capabilities

### New Capabilities

*(Sin nuevas capacidades; se amplía `contents-and-grading`.)*

### Modified Capabilities

- `contents-and-grading`: Se agregan requisitos para garantizar los 6 tipos de actividad por defecto (*Actividad de clase*, *TP individual*, *TP Grupal*, *Lección*, *Evaluación*, *Otros*) y para permitir editar contenidos existentes desde la grilla de Calificaciones manteniendo el alta al vuelo de nuevos tipos de actividad.

## Impact

- **Servicios y Seed**: `src/lib/services/contents-and-grading.ts` (`TIPOS_ACTIVIDAD_POR_DEFECTO`, `listarTiposActividad`, `actualizarContenido`, extensión de `ContenidoGrilla` con IDs de relaciones) y `prisma/seed.ts`.
- **Server Actions**: nueva acción `actualizarContenidoAction` en `src/app/actions.ts`.
- **Interfaz**: `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx` (acción de editar contenido en encabezado de columna desktop y fila mobile, reutilizando el formulario con selector de tipo de actividad y `+ Nuevo tipo de actividad`).
- **Pruebas**: actualización de `src/lib/services/__tests__/contents-and-grading.test.ts` (Vitest) y `e2e/contents-and-grading.spec.ts` (Playwright desktop y mobile).
