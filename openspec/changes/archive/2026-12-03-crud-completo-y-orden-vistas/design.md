# Design

## Context

Actualmente `/colegios` y `/ciclos` soportan alta y edición, `/cursos` y `/docentes` solo alta, las tarjetas de creación aparecen arriba del listado y el botón **Calificaciones** en `/cursos` usa fondo azul sólido. Ver `proposal.md` para el alcance.

## Goals / Non-Goals

**Goals:**
- Completar el CRUD (`actualizarCurso`, `eliminarCurso`, `eliminarInstitucion`, `eliminarCicloLectivo`, `actualizarDocente`, `eliminarDocente`) reutilizando validaciones Zod y traduciendo errores Prisma (`P2002`, `P2003`) a `DomainConflictError`.
- Igualar el estilo visual de **Ausencias** y **Calificaciones** en las tarjetas de `/cursos` (`border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB]`).
- Reordenar `/colegios`, `/ciclos`, `/cursos` y `/docentes` para mostrar primero las tarjetas de ítems (y filtros en `/cursos`) y debajo la tarjeta de creación.
- Usar confirmación inline de dos pasos (`Eliminar` → `¿Confirmar? [Sí / No]`) en cada tarjeta para evitar `window.confirm` bloqueante y facilitar pruebas E2E consistentes en desktop y mobile.

**Non-Goals:**
- Modificar `prisma/schema.prisma` ni crear migraciones (las restricciones `Restrict`, `SetNull` y `Cascade` ya están definidas exactamente como se requieren).

## Decisions

### 1. Impacto en Base de Datos y Migraciones
- **Sin cambios de esquema ni migraciones**:
  - `Curso → Institucion` y `Curso → CicloLectivo` ya usan `onDelete: Restrict`; en el servicio además verificamos `_count.cursos > 0` antes de borrar para devolver un mensaje claro en español.
  - `Curso → Docente` ya usa `onDelete: SetNull`.
  - `Curso` hacia `HorarioCursada`, `Alumno`, `Ausencia`, `Unidad`, `Nap`, `Contenido` ya usa `onDelete: Cascade`.
  - Para `actualizarCurso(id, input)`: se ejecuta dentro de `prisma.$transaction` actualizando los campos del curso y reemplazando sus `HorarioCursada` (`deleteMany` + `createMany`).

### 2. Jerarquía Visual y Orden de Tarjetas
- En las 4 vistas (`/colegios`, `/ciclos`, `/cursos`, `/docentes`):
  1. Encabezado (+ barra de filtros en `/cursos`).
  2. Alerta global de error (si falló una eliminación protegida).
  3. Grilla de tarjetas de ítems existentes.
  4. Tarjeta de creación (`Nuevo colegio`, `Nuevo ciclo lectivo`, `Nuevo curso`, `Nuevo docente`) al pie.
- En `/cursos`: los botones `Ausencias` y `Calificaciones` comparten exactamente las mismas clases de botón secundario neutro; `Editar` y `Eliminar` se ubican como acciones de gestión en la tarjeta.

### 3. Estrategia de Pruebas (Vitest + Playwright E2E)
- **Vitest**: ampliar `src/lib/services/__tests__/institutions-and-cycles.test.ts` cubriendo `actualizarCurso` (incluyendo horarios), `eliminarCurso`, `eliminarInstitucion` (permitido sin cursos / bloqueado con cursos), `eliminarCicloLectivo` (permitido sin cursos / bloqueado con cursos), `actualizarDocente` y `eliminarDocente`.
- **Playwright E2E**: ampliar `e2e/institutions-and-cycles.spec.ts` para verificar en desktop (`1440×900`) y mobile (`390×844`):
  - Orden visual: tarjetas existentes aparecen antes del formulario de creación en el DOM/pantalla.
  - Edición y eliminación de docente.
  - Edición y eliminación de curso + igualdad visual de botones `Ausencias` y `Calificaciones`.
  - Bloqueo de eliminación de colegio/ciclo con curso y eliminación exitosa tras borrar el curso.
