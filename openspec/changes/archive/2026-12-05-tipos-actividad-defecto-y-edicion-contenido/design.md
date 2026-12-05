# Design

## Context

En `src/lib/services/contents-and-grading.ts`, `listarTiposActividad()` consulta `prisma.tipoActividad.findMany()` sin asegurar la existencia de tipos base en entornos recién creados, y `prisma/seed.ts` solo registra 4 tipos antiguos. Asimismo, `CalificacionesClient.tsx` permite crear y eliminar contenidos, pero carece de edición sobre `Contenido`. Ver [proposal.md](./proposal.md) y [spec.md](./specs/contents-and-grading/spec.md).

## Goals / Non-Goals

**Goals:**
- Garantizar idempotentemente los 6 tipos por defecto (`Actividad de clase`, `TP individual`, `TP Grupal`, `Lección`, `Evaluación`, `Otros`) en cualquier entorno (con o sin seed previo).
- Ordenar el listado devolviendo primero esos 6 tipos en su orden pedagógico y luego el resto de los tipos personalizados alfabéticamente.
- Permitir editar todos los campos de un `Contenido` existente (`nombre`, `fecha`, `unidadId`, `tipoActividadId`, `napId`) validando pertenencia del curso al `usuarioId` autenticado y preservando sus `Calificacion`.

**Non-Goals:**
- Cambios en `prisma/schema.prisma` o migraciones SQL (la tabla `TipoActividad` y las relaciones de `Contenido` ya cubren el modelo).
- Borrado o renombrado global de `TipoActividad`.

## Decisions

### 1. Aseguramiento idempotente y orden de `TIPOS_ACTIVIDAD_POR_DEFECTO`
En `src/lib/services/contents-and-grading.ts`:
- Se exporta `TIPOS_ACTIVIDAD_POR_DEFECTO = ["Actividad de clase", "TP individual", "TP Grupal", "Lección", "Evaluación", "Otros"] as const`.
- En `listarTiposActividad()`: se consultan los tipos existentes y, si falta alguno de los 6 (comparación case-insensitive), se inserta con `createMany({ skipDuplicates: true })` antes de retornar la lista ordenada con los 6 por defecto al inicio (en el orden definido) seguidos de los tipos personalizados ordenados alfabéticamente.
- En `prisma/seed.ts`: se actualiza `tiposBase` con estos 6 nombres para mantener consistencia total.

### 2. Servicio y Server Action `actualizarContenido`
- Se extiende `ContenidoGrilla` con `unidadId`, `tipoActividadId` y `napId` para precargar sin consultas extra el formulario de edición.
- Nueva función `actualizarContenido(usuarioId: string, id: string, input: unknown)`:
  1. Valida `contenidoSchema.parse(input)`.
  2. Verifica propiedad del contenido (`assertContenidoOwnership(id, usuarioId)`) y que `unidadId` y `napId` pertenezcan al mismo `cursoId` del contenido.
  3. Ejecuta `prisma.contenido.update` sin tocar `Calificacion`, preservando todas las notas existentes.
- Nueva `actualizarContenidoAction(id, input)` en `src/app/actions.ts` que revalida `/cursos/[cursoId]/calificaciones` e `/informe-final`.

### 3. Formulario unificado de Alta y Edición en `CalificacionesClient.tsx`
- Se agrega estado `editingContenidoId: string | null`.
- En desktop (encabezado `<th>` de cada columna de contenido) y en mobile (fila de cada contenido dentro de las tarjetas o barra de contenidos del cuatrimestre, incluso si aún no hay alumnos o sobre cada ítem en mobile) se incorpora un botón lápiz `aria-label="Editar contenido ${c.nombre}"`.
- Al hacer clic en editar: se precargan `nombre`, `fecha`, `unidadId`, `tipoActividadId` y `napId` en el panel de formulario superior (`Editar contenido`), manteniendo activos `+ Agregar unidad`, `+ Nuevo tipo de actividad` y `+ Nuevo NAP`.

### 4. Impacto en base de datos y estrategia de pruebas
- **Esquema y migraciones**: sin cambios en `prisma/schema.prisma` ni nuevas migraciones SQL; se actualiza `prisma/seed.ts`.
- **Vitest (`src/lib/services/__tests__/contents-and-grading.test.ts`)**: verificar que `listarTiposActividad()` retorna los 6 tipos por defecto en orden y que `actualizarContenido()` actualiza nombre/fecha/tipo manteniendo las notas cargadas.
- **Playwright (`e2e/contents-and-grading.spec.ts`)** en `desktop` (`1440×900`) y `mobile` (`390×844`): verificar que los 6 tipos por defecto figuran en el selector al crear contenido, que se puede seguir agregando un tipo nuevo y que al editar un contenido existente cambiando su tipo (p. ej. a `TP Grupal`) y nombre, las notas y promedios se conservan intactos.

## Risks / Trade-offs

- **Riesgo**: En mobile las columnas de contenido se renderizan repetidas por cada tarjeta de alumno → **Mitigación**: Ubicar el botón `Editar contenido <nombre>` tanto en el encabezado de tabla desktop como en el bloque mobile visible (`>> visible=true` compatible) o barra de contenidos mobile para que sea accesible en un clic desde cualquier viewport.
