# Tasks

## 1. Servicio de generación de PDF de Asistencias

- [x] 1.1 Implementar `generarPdfAsistenciasCurso` en `src/lib/services/attendance-pdf.ts` en formato A4 apaisado (encabezado institucional, `1.º` y `2.º` cuatrimestre por defecto o filtrado por `cuatrimestre: 1 | 2`, paginación horizontal en bloques de hasta 20 fechas, marcas coloreadas `A`/`J`/`T`, días sin clase con motivo, totales `AUS.`/`JUST.`/`TAR.`, exclusión de alumnos archivados y línea de firma), junto con sus tests de integración en `src/lib/services/__tests__/attendance-pdf.test.ts`; verificar ejecutando `npx vitest run src/lib/services/__tests__/attendance-pdf.test.ts`.

## 2. Endpoint API y botón Descargar PDF en Asistencias

- [x] 2.1 Crear el endpoint `GET /api/cursos/[cursoId]/asistencias/pdf` en `src/app/api/cursos/[cursoId]/asistencias/pdf/route.ts` con control de sesión (`401`), validación de query param `cuatrimestre` (`400` si no es `1` ni `2`), aislamiento multiusuario (`404`) y respuesta `application/pdf` (`200`), incorporar el botón **"Descargar PDF"** (`data-testid="btn-descargar-asistencias-pdf"`) en `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx` y crear la suite E2E `e2e/exportar-asistencias-pdf.spec.ts` para viewports `desktop` (1440px) y `mobile` (390px); verificar con `npx tsc --noEmit` y `npx playwright test e2e/exportar-asistencias-pdf.spec.ts`.

## 3. Verificación de integración general

- [x] 3.1 Ejecutar `npm run build`, `npm test` y `npm run test:e2e` para confirmar compilación limpia y cero regresiones en todo el proyecto.
