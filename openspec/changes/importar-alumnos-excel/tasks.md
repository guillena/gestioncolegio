# Tasks

## 1. Servicio de parseo, validación, plantilla y persistencia transaccional

- [x] 1.1 Crear `src/lib/services/student-import.ts` implementando `previsualizarImportacionAlumnos` (soporte multi-hoja, detección de columnas separadas o columna única `"APELLIDO, Nombre"`, rechazo con error claro si hay más de un curso mezclado en la hoja, detección de duplicados contra alumnos del curso), `confirmarImportacionAlumnos` (inserción transaccional validada) y `generarPlantillaAlumnosExcel`; verificar con tests en `src/lib/services/__tests__/student-import.test.ts` (`npm test`).

## 2. Endpoints API protegidos

- [x] 2.1 Crear `src/app/api/cursos/[cursoId]/alumnos/importar/preview/route.ts`, `src/app/api/cursos/[cursoId]/alumnos/importar/route.ts` y `src/app/api/plantillas/alumnos/route.ts` (`runtime = "nodejs"`, `dynamic = "force-dynamic"`, protegidos con `getServerSession()` devolviendo `401` sin sesión y `404` si el curso no pertenece al usuario); verificar compilación (`npx tsc --noEmit`).

## 3. Modal interactivo y botones en Asistencias y Calificaciones

- [x] 3.1 Crear `src/components/ImportarAlumnosModal.tsx` sobre `CrudModal` con aviso de curso único, descarga de plantilla, selector de hoja para libros multi-hoja, tabla/tarjetas editables (Apellido, Nombre, DNI, checkbox y estado), confirmación y pantalla de resumen; integrarlo con el botón `"Importar alumnos"` junto a `"Agregar alumno"` en `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` y `src/app/cursos/[cursoId]/calificaciones/CalificacionesClient.tsx`; verificar compilación (`npx tsc --noEmit`).

## 4. Pruebas E2E (desktop 1440px y mobile 390px) y verificación integral

- [x] 4.1 Agregar `e2e/importar-alumnos-excel.spec.ts` cubriendo en `desktop` (1440px) y `mobile` (390px): rechazo `401` sin sesión en los endpoints, subida de un `.xlsx` multi-hoja con error en hoja de múltiples cursos y cambio a hoja válida, detección de duplicado destildado, edición inline de un alumno antes de confirmar, resumen de importación y visibilidad en Asistencias y Calificaciones; verificar con `npx playwright test e2e/importar-alumnos-excel.spec.ts`.
- [x] 4.2 Ejecutar `npm run build`, `npm test` y `npx playwright test e2e/importar-alumnos-excel.spec.ts` para confirmar cero regresiones.
