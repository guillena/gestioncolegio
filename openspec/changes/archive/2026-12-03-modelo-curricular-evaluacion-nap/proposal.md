# Proposal

## Why

La gestión académica escolar suele acoplar el programa curricular (unidades y NAP) con los cuatrimestres y con las actividades de un año específico, obligando a duplicar programas cuando cambia el ritmo del grupo o las actividades docentes. Este MVP desacopla la estructura curricular estable (`Curso/Asignatura → Programa → Unidad → NAP`) de la planificación temporal (`NAP ↔ Cuatrimestre`) y de la evaluación anual (`NAP → Actividades del año → Evaluación 1..10`), permitiendo reutilizar programas año tras año e identificar automáticamente qué alumnos aprobaron cada NAP (`promedio >= 7`) o requieren intensificación (`promedio < 7`).

## What Changes

- **Aplicación web Full-Stack responsive**: Proyecto Next.js (App Router, TypeScript), Prisma ORM, diseño responsive con sistema visual académico y **PostgreSQL 16** corriendo en contenedor local vía **Docker Compose**.
- **Estructura académica (`academic-structure`)**: Gestión de años lectivos, cursos (año escolar + asignatura + año lectivo), docentes responsables y matrícula de alumnos por curso.
- **Programa curricular reutilizable (`curriculum-program`)**: Programas con unidades ordenadas y NAPs (código y descripción), sin cuatrimestres ni actividades acopladas.
- **Planificación temporal (`temporal-planning`)**: Relación `NAP ↔ Cuatrimestre` (`C1`, `C2` o ambos) por curso/año lectivo con porcentajes (`0..100`) y observaciones.
- **Actividades y evaluación (`activities-and-grading`)**: Actividades dinámicas por NAP y año lectivo, carga de notas (`1..10`) por alumno y cálculo automático de estado (`>= 7` Aprobado, `< 7` Intensificar).

## Out of Scope

- Login, autenticación de usuarios, contraseñas y control de permisos por rol (en este MVP los docentes se gestionan y seleccionan directamente desde la interfaz).
- Emisión de boletines oficiales en PDF con firma digital o gestión de asistencia diaria.
- Ponderaciones diferenciadas entre actividades de un mismo NAP (el estado del NAP se calcula por promedio simple de las actividades evaluadas).

## Capabilities

### New Capabilities
- `academic-structure`: Gestión de años lectivos, cursos, docentes y matrícula de alumnos por curso.
- `curriculum-program`: Gestión del programa curricular (unidades y NAPs) desacoplado de cuatrimestres y reutilizable entre años lectivos.
- `temporal-planning`: Planificación temporal `NAP ↔ Cuatrimestre` con porcentajes y observaciones por curso.
- `activities-and-grading`: Actividades dinámicas por año lectivo, calificaciones `1..10` y cálculo automático de aprobación o intensificación.

### Modified Capabilities
<!-- Proyecto greenfield: no se modifican capacidades existentes. -->

## Impact

- **Código y UI**: Next.js (TypeScript, App Router), Tailwind CSS, validación con Zod y pruebas con Vitest y Playwright (E2E).
- **Base de Datos e Infraestructura Local**: Contenedor PostgreSQL 16 vía Docker Compose y esquema Prisma con `Docente`, `Alumno`, `Curso`, `Programa`, `Unidad`, `Nap`, `NapCuatrimestre`, `Actividad` y `Evaluacion`.
