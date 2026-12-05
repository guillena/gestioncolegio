# Tasks

## 1. Dependencia y generador de libro Excel

- [x] 1.1 Instalar `exceljs` en `package.json` (`npm install exceljs`) y verificar que la instalación se resuelve sin errores.
- [x] 1.2 Crear `src/lib/services/course-excel.ts` implementando `generarExcelCurso(usuarioId, cursoId)` que construye el libro `.xlsx` con tres hojas (`Informe Final` con metadatos y 16 columnas oficiales, `Asistencias` con C1 y C2 juntos horizontalmente sin repetir alumnos y días sin clase marcados con `—` + motivo, y `Calificaciones` con C1 y C2 juntos horizontalmente sin repetir alumnos, promedio, nota final y estado) y estilos de Sin Planilla; verificar con tests de integración en `src/lib/services/__tests__/course-excel.test.ts` (`npm test`).

## 2. Endpoint API y botón en la cabecera del curso

- [x] 2.1 Crear `src/app/api/cursos/[cursoId]/excel/route.ts` (`runtime = "nodejs"`, `dynamic = "force-dynamic"`) protegido por `getServerSession()` (`401` sin sesión, `404` si el curso no pertenece al usuario, `200` con `Content-Type` de `.xlsx` y `Content-Disposition: attachment`); verificar compilación (`npx tsc --noEmit`).
- [x] 2.2 Agregar el enlace/botón `"Descargar Excel"` en `src/components/CursoHeader.tsx` apuntando a `/api/cursos/${curso.id}/excel` (`download`, `data-testid="btn-descargar-excel"`) accesible en desktop y mobile desde las tres pestañas del curso; verificar compilación (`npx tsc --noEmit`).

## 3. Pruebas E2E (desktop 1440px y mobile 390px) y verificación integral

- [x] 3.1 Agregar `e2e/exportar-excel.spec.ts` cubriendo en `desktop` (1440px) y `mobile` (390px): rechazo HTTP `401` sin sesión en `/api/cursos/.../excel`, visibilidad del botón `"Descargar Excel"` en `CursoHeader` desde Asistencias, Calificaciones e Informe Final, y descarga/respuesta HTTP `200` con `Content-Type` de `.xlsx` y firma ZIP válida (`PK`); verificar con `npx playwright test e2e/exportar-excel.spec.ts`.
- [x] 3.2 Ejecutar `npm run build`, `npm test` y `npx playwright test e2e/exportar-excel.spec.ts` para confirmar cero regresiones.
