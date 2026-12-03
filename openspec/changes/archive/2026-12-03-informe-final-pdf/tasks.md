# Tasks

## 1. Esquema de Base de Datos, Migración, Seed y Dependencias PDF

- [x] 1.1 Instalar `jspdf` y `jspdf-autotable`, actualizar `prisma/schema.prisma` agregando `preceptor` y `clasesEfectivas` a `Curso` y creando el modelo `InformeFinalAlumno` (1:1 con `Alumno`), aplicar la migración en PostgreSQL, regenerar el cliente Prisma y actualizar `prisma/seed.ts`, verificando con `npx prisma migrate deploy` y `npx prisma db seed`.

## 2. Reglas de Dominio del Informe Final y Pruebas Unitarias

- [x] 2.1 Implementar `src/lib/domain/informe-final.ts` y los esquemas Zod correspondientes en `src/lib/validations/schemas.ts` (valoración `TEA`/`TEP`, `CALIF. FINAL` con decimales como `7.50`, `CALIF. DEF.`, `INAS 1/2 CUAT` solo `AUSENTE`, `% ASIST`, validación de múltiplos de `0.25` en `intenC1`/`diciembre`/`febrero`), y verificar todos los casos con pruebas unitarias en `src/lib/domain/__tests__/informe-final.test.ts` mediante `npx vitest run`.

## 3. Servicios, Server Actions y Generador de PDF

- [x] 3.1 Implementar `src/lib/services/final-report.ts` (consulta consolidada del informe, actualización de `preceptor`/`clasesEfectivas` del curso y guardado de `InformeFinalAlumno`), exponer las Server Actions en `src/app/actions.ts`, crear el Route Handler `src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts` con `jspdf` + `jspdf-autotable` (A4 apaisado, 16 columnas, notas `< 7` en rojo, guiones en `DICIEMBRE`/`FEBRERO` si aprobó en cursada y espacio de firma), y verificar con pruebas de integración en `src/lib/services/__tests__/final-report.test.ts`.

## 4. Interfaz Responsive de Informe Final, DNI en Alumnos y Pruebas E2E

- [x] 4.1 Agregar la pestaña **Informe Final** en `src/components/CursoHeader.tsx`, habilitar el campo opcional `DNI` en el alta rápida de alumnos (`AusenciasClient.tsx` y `CalificacionesClient.tsx`) y `preceptor` en `CursosClient.tsx`, y construir la vista responsive `/cursos/[cursoId]/informe-final` (`page.tsx` y `InformeFinalClient.tsx`) con edición inline y botón **Descargar PDF**.
- [x] 4.2 Crear test E2E en `e2e/final-report.spec.ts` cubriendo visualización de las 16 columnas, edición de `preceptor` e `INTEN 1° CUATRIM`, recálculo de `CALIF. FINAL`/`CALIF. DEF.`, verificación de `TEA`/`TEP` e inasistencias (solo `AUSENTE`) y descarga de PDF válido (`200`, `application/pdf`, firma `%PDF-`) en viewports desktop (`1440×900`) y mobile (`390×844`), verificando todo con `npx vitest run`, `npx playwright test` y `npm run build` sin errores.
