# Tasks

## 1. Esquema de Base de Datos, Migración y Seed

- [x] 1.1 Rediseñar `prisma/schema.prisma` con `Institucion`, `CicloLectivo`, `Curso`, `HorarioCursada`, `Alumno`, `Ausencia` (`enum TipoAusencia { AUSENTE, JUSTIFICADA, TARDE }`), `Unidad` (por curso), `TipoActividad` (único), `Nap` (por curso), `Contenido` y `Calificacion`, eliminando `Programa`, `NapCuatrimestre`, `Actividad` y `Evaluacion`; crear y aplicar la migración en PostgreSQL y generar el cliente Prisma.
- [x] 1.2 Actualizar `prisma/seed.ts` con datos realistas (2 colegios, ciclo lectivo `2026` con C1 `01/03–01/07` y C2 `01/08–01/12`, curso `2do 2da — Geografía` con horario `Martes 15:15–17:15`, tipos de actividad base, unidades `I–IV`, NAPs, alumnos, ausencias y contenidos con calificaciones `.00/.25/.50/.75`), verificando su ejecución idempotente con `npx prisma db seed`.

## 2. Reglas de Dominio Puras y Pruebas Unitarias

- [x] 2.1 Implementar los módulos de dominio `src/lib/domain/romanos.ts`, `src/lib/domain/ciclo-lectivo.ts` (deducción automática de C1/C2 por fecha y generador de fechas de cursada sin desfases de timezone) y `src/lib/domain/calificaciones.ts` (validación de múltiplos de `0.25` y regla exacta de redondeo `.49 / .50 completo / .50 incompleto / .51` y aprobación `>= 7`), junto con los esquemas Zod en `src/lib/validations/schemas.ts`.
- [x] 2.2 Crear pruebas unitarias en `src/lib/domain/__tests__/calificaciones-y-ciclo.test.ts` cubriendo números romanos, deducción C1/C2, generación de días de cursada, rechazo de decimales inválidos (ej. `7.30`) y todos los casos de redondeo (`.49`, `.50` completo, `.50` incompleto, `.51`), verificando que pasen con `npx vitest run`.

## 3. Instituciones, Ciclos Lectivos y Cursos (`institutions-and-cycles`)

- [x] 3.1 Implementar servicios en `src/lib/services/institutions-and-cycles.ts` y Server Actions en `src/app/actions.ts` para CRUD de `Institucion`, `CicloLectivo` (con validación de rangos C1/C2), `Curso` (con creación automática de unidades `I–IV` y `HorarioCursada`) y `Docente`, verificando con pruebas de integración en `src/lib/services/__tests__/institutions-and-cycles.test.ts`.
- [x] 3.2 Construir las vistas responsive `/colegios`, `/ciclos` y `/cursos` (con filtro por colegio/ciclo, alta de horarios de cursada y navegación actualizada en `AppShell.tsx` y `CursoHeader.tsx`, eliminando `/programas`), verificando que se puedan crear colegios, ciclos y cursos con horarios desde la UI.
- [x] 3.3 Crear test E2E en `e2e/institutions-and-cycles.spec.ts` cubriendo alta de colegio, alta de ciclo lectivo (incluyendo rechazo de fechas inválidas) y alta de curso con horarios de cursada en desktop (`1440×900`) y mobile (`390×844`), verificando con `npx playwright test e2e/institutions-and-cycles.spec.ts`.

## 4. Toma Rápida de Ausencias (`attendance-tracking`)

- [x] 4.1 Implementar servicios en `src/lib/services/attendance-tracking.ts` y Server Actions para consultar la grilla de ausencias por curso y cuatrimestre, alternar/registrar ausencias (`AUSENTE`, `JUSTIFICADA`, `TARDE` o eliminar para Presente) y dar de alta alumnos en el curso, verificando con pruebas de integración en `src/lib/services/__tests__/attendance-tracking.test.ts`.
- [x] 4.2 Construir la vista responsive `/cursos/[cursoId]/ausencias` con selector de cuatrimestre (`C1` / `C2`), grilla auto-generada por días de cursada con columna de alumno fija (`sticky left-0`), cambio en 1 clic (`Presente → A → J → T → Presente`), contadores totales y alta rápida de alumno en el mismo lugar.
- [x] 4.3 Crear test E2E en `e2e/attendance-tracking.spec.ts` cubriendo la generación automática de días de cursada, marcado en 1 clic de `A / J / T` y alta de alumno desde Ausencias verificando que luego aparezca en Calificaciones (viewports `1440×900` y `390×844`), verificando con `npx playwright test e2e/attendance-tracking.spec.ts`.

## 5. Contenidos y Calificaciones por Cuatrimestre (`contents-and-grading`)

- [x] 5.1 Implementar servicios en `src/lib/services/contents-and-grading.ts` y Server Actions para gestionar `Contenido` (con deducción automática de C1/C2, alta al vuelo de nueva `Unidad` romana, nuevo `TipoActividad` único y nuevo `Nap` con descripción) y `Calificacion` (`1..10` en múltiplos de `0.25`), además del cálculo de matriz por alumno y cuatrimestre, verificando con pruebas en `src/lib/services/__tests__/contents-and-grading.test.ts`.
- [x] 5.2 Construir la vista responsive `/cursos/[cursoId]/calificaciones` centrada en la grilla `Alumno × Contenidos` del curso (agrupada por `1.º Cuatrimestre` y `2.º Cuatrimestre` con columna de alumno `sticky left-0` y vista por alumno en mobile), incluyendo un botón **`+ Agregar contenido`** directamente en la grilla (con creación inline de Unidad romana, Tipo de actividad único y NAP con descripción), carga de notas `.00/.25/.50/.75` con `tabular-nums`, promedio exacto, nota redondeada y etiqueta `Aprobado` (`>= 7`) / `No aprobado` (`< 7`).
- [x] 5.3 Crear test E2E en `e2e/contents-and-grading.spec.ts` cubriendo creación de contenido con unidad nueva (`V`), tipo de actividad nuevo único y NAP nuevo, deducción automática de cuatrimestre por fecha, carga de notas `.25/.50/.75` y verificación de redondeo `.50` completo vs incompleto y aprobación (viewports `1440×900` y `390×844`), verificando con `npx playwright test e2e/contents-and-grading.spec.ts`.

## 6. Limpieza, Documentación y Verificación Integral

- [x] 6.1 Eliminar archivos/rutas obsoletos del modelo anterior (`/programas`, `/planificacion`, `/evaluaciones` y tests antiguos reemplazados), actualizar `README.md` con el nuevo modelo y reglas de redondeo, y verificar todo con `npx vitest run`, `npx playwright test` y `npm run build` sin errores.
