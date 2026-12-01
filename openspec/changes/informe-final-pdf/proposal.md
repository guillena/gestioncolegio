# Proposal

## Why

Al cierre de cada ciclo lectivo los docentes deben entregar una planilla oficial de **Informe Final** por curso consolidando notas de 1.º y 2.º cuatrimestre, valoraciones `TEA`/`TEP`, instancias de intensificación (`Inten 1.º`, `Diciembre`, `Febrero`), calificación final/definitiva e inasistencias. Hoy esos datos se encuentran repartidos entre Ausencias y Calificaciones y no existe una vista consolidada ni exportación directa en PDF lista para imprimir y firmar.

## What Changes

- **Campos complementarios en Curso y Alumno**:
  - Se agregan `preceptor` (texto opcional) y `clasesEfectivas` (entero opcional; sugerido automáticamente desde los horarios del curso) al modelo `Curso`.
  - Se habilita el campo opcional `DNI` (`Alumno.documento`) al dar de alta alumnos en Ausencias y Calificaciones.
- **Datos de cierre por alumno (`InformeFinalAlumno`)**:
  - Nueva tabla vinculada 1:1 con `Alumno` para persistir `intenC1`, `diciembre`, `febrero` (escala `1..10` en múltiplos de `0.25`, `>= 7` aprobado), `trayectoria`, `observaciones` y sobrescrituras opcionales de `califFinalManual` y `califDefManual`.
- **Vista consolidada de Informe Final (`/cursos/[cursoId]/informe-final`)**:
  - Nueva pestaña **Informe Final** en cada curso mostrando la planilla completa de 16 columnas con cálculos automáticos: `TEA`/`TEP` según aprobación del cuatrimestre, `CALIF. FINAL` (`(notaAprobadaC1 + notaC2) / 2`), `CALIF. DEF.`, `INAS 1 CUAT` y `INAS 2 CUAT` (contando únicamente `AUSENTE`), `% ASIST`, resaltado en rojo para notas `< 7` y guion/línea en `DICIEMBRE`/`FEBRERO` cuando ya aprobó en cursada.
  - Edición inline de los campos de cierre y fecha de emisión del informe.
- **Descarga directa de PDF en A4 apaisado**:
  - Botón **Descargar PDF** respaldado por endpoint `GET /api/cursos/[cursoId]/informe-final/pdf` que genera el archivo `.pdf` oficial en A4 apaisado con repetición de encabezados y espacio de firma docente al pie.

## Out of Scope

- Marcado `C.I` en la columna `2° CUATRIM`.
- Firma digital criptográfica, login o envío automático por correo electrónico.
- Cómputo de `Justificada` o `Tarde` dentro de las inasistencias del Informe Final.

## Capabilities

### New Capabilities
- `final-report`: Vista consolidada de Informe Final por curso con cálculos automáticos de `TEA`/`TEP`, calificación final/definitiva, inasistencias (solo ausentes) y exportación directa a PDF en A4 apaisado.

### Modified Capabilities
<!-- No existen specs archivadas aún en openspec/specs/. -->

## Impact

- **Base de Datos (Prisma / PostgreSQL)**: Nueva migración agregando `preceptor` y `clasesEfectivas` a `Curso` y la tabla `InformeFinalAlumno`, más actualización de `prisma/seed.ts`.
- **Dependencias**: `jspdf` y `jspdf-autotable` para generación directa de PDF en A4 apaisado.
- **Código y Tests**: `src/lib/domain/informe-final.ts`, `src/lib/services/final-report.ts`, `/cursos/[cursoId]/informe-final`, `/api/cursos/[cursoId]/informe-final/pdf`, pruebas Vitest y E2E en Playwright (`1440×900` y `390×844`).
