# Tasks

## 1. Inicialización del Proyecto y Esquema de Base de Datos

- [x] 1.1 Inicializar el proyecto Next.js (App Router, TypeScript, Tailwind CSS) con Vitest, Playwright (configurado con viewports desktop `1440×900` y mobile `390×844`), Prisma ORM y el layout base responsive (fuente **Inter** con `tabular-nums`, paleta "Académico Limpio", sidebar/drawer responsive y contenedores `max-w-[1440px]` / `max-w-7xl` / `max-w-3xl`), verificando que `npm run build` y `npx vitest run` se ejecuten sin errores.
- [x] 1.2 Configurar `docker-compose.yml` con **PostgreSQL 16** (volumen persistente y `healthcheck`) y variables de entorno (`.env.example` / `.env`), verificando que `docker compose up -d` levante el contenedor en estado `healthy`.
- [x] 1.3 Definir el esquema Prisma (`prisma/schema.prisma` con `provider = "postgresql"`) con los modelos `Docente`, `Programa`, `Unidad`, `Nap`, `Curso`, `Alumno`, `NapCuatrimestre`, `Actividad` y `Evaluacion` (sin campo cuatrimestre en `Unidad` y con restricciones de unicidad por curso/año lectivo), verificando que `npx prisma migrate dev` aplique las migraciones sobre el contenedor PostgreSQL y genere el cliente Prisma correctamente.
- [x] 1.4 Crear script de seed (`prisma/seed.ts`) con datos de ejemplo realistas (1 docente, 1 programa con 2 unidades y 5 NAPs reutilizado en cursos de 2026 y 2027, planificación cuatrimestral `C1`/`C2`, actividades dinámicas por año y calificaciones de alumnos con casos `>= 7` y `< 7`), verificando su ejecución con `npx prisma db seed`.

## 2. Reglas de Dominio y Cálculo de Evaluación de NAPs

- [x] 2.1 Implementar el módulo de dominio (`src/lib/domain/nap-evaluation.ts`) y esquemas de validación Zod (`src/lib/validations/`) para validar notas (`1..10`), porcentajes cuatrimestrales (`0..100`) y calcular el estado por actividad (`APROBADO` si `>= 7`, `INTENSIFICAR` si `< 7`, `PENDIENTE` si no tiene nota) y el promedio y estado consolidado del NAP por alumno (`APROBADO` si promedio `>= 7`, `INTENSIFICAR` si `< 7`, `SIN_EVALUAR` si no hay notas).
- [x] 2.2 Crear pruebas unitarias en `src/lib/domain/__tests__/nap-evaluation.test.ts` que cubran NAP aprobado con promedio `>= 7`, NAP a intensificar con promedio `< 7`, NAP sin evaluaciones, validación de notas fuera de `1..10` y porcentajes fuera de `0..100`, verificando que pasen con `npx vitest run`.

## 3. Gestión de Estructura Académica (`academic-structure`)

- [x] 3.1 Implementar servicios/acciones de servidor y endpoints API para crear y listar `Docente`, `Curso` (año escolar + asignatura + año lectivo + docente + programa) y `Alumno` (ordenados por apellido y nombre, con prevención de cursos duplicados en el mismo año lectivo), verificando su comportamiento mediante pruebas de integración en `src/lib/services/__tests__/academic-structure.test.ts`.
- [x] 3.2 Construir las vistas de interfaz para gestión de cursos, docentes y padrón de alumnos del curso (`/cursos` y `/cursos/[cursoId]/alumnos`), verificando que se puedan crear cursos, asignar docentes y matricular alumnos desde la UI.
- [x] 3.3 Crear test E2E en `e2e/academic-structure.spec.ts` cubriendo alta de docente, alta de curso (incluyendo rechazo de duplicado) y alta/ordenamiento de alumnos en viewports desktop (`1440px`) y mobile (`390px`), verificando que pase con `npx playwright test e2e/academic-structure.spec.ts`.

## 4. Gestión de Programa Curricular Reutilizable (`curriculum-program`)

- [x] 4.1 Implementar servicios/acciones para crear y consultar `Programa`, `Unidad` (número y nombre, sin cuatrimestre) y `Nap` (código y descripción) y vincular un programa existente a cursos de distintos años lectivos, verificando con pruebas en `src/lib/services/__tests__/curriculum-program.test.ts` que un programa reutilizado conserve intactas sus unidades y NAPs entre años lectivos.
- [x] 4.2 Construir la interfaz de gestión de programas curriculares (`/programas` y pestaña de Programa dentro de `/cursos/[cursoId]`) para administrar unidades ordenadas y sus NAPs, verificando que los cambios se reflejen en la estructura curricular sin solicitar datos de cuatrimestre ni actividades.
- [x] 4.3 Crear test E2E en `e2e/curriculum-program.spec.ts` cubriendo creación de programa, alta de unidades y NAPs y reutilización del mismo programa en un curso de otro año lectivo (viewports `1440px` y `390px`), verificando que pase con `npx playwright test e2e/curriculum-program.spec.ts`.

## 5. Planificación Temporal por Cuatrimestre (`temporal-planning`)

- [x] 5.1 Implementar servicios/acciones para asignar y actualizar relaciones `NapCuatrimestre` (`C1`, `C2` o ambos) por curso con `porcentaje` (`0..100`) y `observacion`, verificando con pruebas en `src/lib/services/__tests__/temporal-planning.test.ts` los casos de NAP en un solo cuatrimestre, NAP compartido entre `C1` y `C2` y rechazo de porcentajes inválidos.
- [x] 5.2 Construir la matriz interactiva de planificación temporal del curso (`/cursos/[cursoId]/planificacion`) donde el docente marque `1.º Cuatrimestre` y/o `2.º Cuatrimestre`, cargue porcentajes y observaciones por NAP, verificando el guardado y visualización por unidad y cuatrimestre.
- [x] 5.3 Crear test E2E en `e2e/temporal-planning.spec.ts` cubriendo asignación de NAP a un solo cuatrimestre, a ambos cuatrimestres con porcentajes/observaciones y validación de rango `0..100` (viewports `1440px` y `390px`), verificando que pase con `npx playwright test e2e/temporal-planning.spec.ts`.

## 6. Actividades del Año Lectivo y Evaluación por Alumno (`activities-and-grading`)

- [x] 6.1 Implementar servicios/acciones para gestionar `Actividad` (vinculada a `napId`, `cursoId` y `anioLectivo`, con descripción y tipo) y registrar/actualizar `Evaluacion` (`alumnoId`, `actividadId`, `nota` de `1` a `10`), verificando con pruebas en `src/lib/services/__tests__/activities-and-grading.test.ts` que las actividades de 2026 y 2027 sobre un mismo NAP sean independientes y que las notas actualicen el estado del NAP del alumno.
- [x] 6.2 Construir la vista responsive de actividades y grilla de evaluación por curso (`/cursos/[cursoId]/evaluaciones`, `max-w-[1440px]`, columna de alumno `sticky left-0` en tablet y vista por alumno/actividad en mobile) que permita crear actividades por NAP en el año lectivo, cargar notas `1..10` en grilla `Alumno × Actividad` con `tabular-nums` y visualizar en tiempo real el promedio por NAP y las etiquetas semánticas `Aprobado` (`>= 7`) o `Intensificar` (`< 7`), más un filtro/resumen de alumnos que requieren intensificación por NAP.
- [x] 6.3 Crear test E2E en `e2e/activities-and-grading.spec.ts` cubriendo creación de actividades dinámicas por año lectivo, carga de notas (`1..10`), verificación de estado `Aprobado` (`>= 7`) vs `Intensificar` (`< 7`) y vista responsive en `1440px` y `390px`, verificando que pase con `npx playwright test e2e/activities-and-grading.spec.ts`.

## 7. Verificación Integral y Documentación

- [x] 7.1 Documentar en `README.md` el modelo conceptual desacoplado (Estructura Curricular vs. Planificación Cuatrimestral vs. Actividades y Evaluación Anual), el arranque de contenedores locales (`docker compose up -d`), los comandos de instalación, migración, seed y ejecución, y verificar el flujo completo ejecutando `npx vitest run`, `npx playwright test` y `npm run build` sin errores.
