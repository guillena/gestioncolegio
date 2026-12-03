# Tasks

## 1. Componente modal reutilizable

- [x] 1.1 Crear `src/components/CrudModal.tsx` accesible (`role="dialog"`, `aria-modal="true"`, cierre con `Escape`, backdrop y botón `X`, scroll interno `max-h-[90vh] overflow-y-auto`, soporte para `maxWidth`) y verificar que compila sin errores (`npx tsc --noEmit`).

## 2. Rediseño minimalista + modal en Docentes, Colegios y Ciclos Lectivos

- [x] 2.1 Refactorizar `src/app/docentes/DocentesClient.tsx` para ocultar el formulario al iniciar, agregar botón `Nuevo docente` en la cabecera que abre `CrudModal` (reutilizado para editar), mostrar cards minimalistas con solo `Apellido, Nombre` + íconos `Editar` y `Eliminar` + confirmación compacta y estado vacío; verificar compilación (`npx tsc --noEmit`).
- [x] 2.2 Refactorizar `src/app/colegios/ColegiosClient.tsx` con el mismo patrón: botón `Nuevo colegio` en cabecera, alta/edición en `CrudModal`, cards con solo el nombre del colegio + íconos `Editar` y `Eliminar` + confirmación compacta y estado vacío; verificar compilación (`npx tsc --noEmit`).
- [x] 2.3 Refactorizar `src/app/ciclos/CiclosClient.tsx` con el mismo patrón: botón `Nuevo ciclo` en cabecera, alta/edición en `CrudModal`, cards con `Ciclo Lectivo {Año}` + línea compacta de fechas `C1`/`C2` + íconos `Editar` y `Eliminar` + confirmación compacta y estado vacío; verificar compilación (`npx tsc --noEmit`).

## 3. Rediseño minimalista + card clickeable + modal en Cursos

- [x] 3.1 Refactorizar `src/app/cursos/CursosClient.tsx` para ocultar el formulario al iniciar, agregar botón `Nuevo curso` en la cabecera que abre `CrudModal` (reutilizado para editar con horarios dinámicos), y renderizar cards minimalistas clickeables (navegando a `/cursos/[id]`) con solo `{Año} {División} — {Materia}`, `{Colegio} · Ciclo {Año}` e íconos `Editar` y `Eliminar` hermanos al enlace; verificar compilación (`npx tsc --noEmit`).

## 4. Pruebas E2E (desktop 1440px y mobile 390px) y verificación integral

- [x] 4.1 Actualizar `e2e/institutions-and-cycles.spec.ts` (y cualquier otro spec en `e2e/` que interactúe con el formulario o los enlaces previos de las cards de `/cursos`) para validar en desktop (`1440px`) y mobile (`390px`): ausencia de formulario visible al cargar, apertura/cierre de modal para crear y editar en las 4 vistas, cards minimalistas con acciones solo-ícono, navegación al hacer clic en la card de un curso y bloqueo de borrado con dependencias; verificar con `npx playwright test e2e/institutions-and-cycles.spec.ts`.
- [x] 4.2 Ejecutar `npm run build`, `npm test` y la suite completa `npm run test:e2e` para confirmar cero regresiones en todo el proyecto.
