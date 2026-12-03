# Design

## Context

El sistema ya gestiona Colegios, Ciclos Lectivos (`C1`/`C2`), Cursos (con horarios), Alumnos, Ausencias (`AUSENTE`, `JUSTIFICADA`, `TARDE`) y Contenidos/Calificaciones (con promedios redondeados de C1 y C2). Este cambio suma la vista consolidada de **Informe Final** por curso y su descarga directa en PDF A4 apaisado (ver `proposal.md`).

## Goals / Non-Goals

**Goals:**
- Modelar los campos de cierre de forma limpia (`Curso.preceptor`, `Curso.clasesEfectivas` y `InformeFinalAlumno` 1:1 con `Alumno`).
- Centralizar las fórmulas del Informe Final (`TEA`/`TEP`, `CALIF. FINAL`, `CALIF. DEF.`, `INAS 1/2 CUAT` solo `AUSENTE`, `% ASIST`, anulación de `DICIEMBRE`/`FEBRERO`) en un módulo de dominio puro testeado con Vitest.
- Generar un PDF binario real en **A4 apaisado** mediante `jspdf` + `jspdf-autotable` servido desde un Route Handler (`GET /api/cursos/[cursoId]/informe-final/pdf`) para que funcione idéntico en desktop y mobile y sea verificable en E2E.
- Mantener diseño responsive en `/cursos/[cursoId]/informe-final` (`max-w-[1440px]`, `Inter` + `tabular-nums`, columna de alumno `sticky left-0` en tablet/desktop y tarjetas por alumno en mobile).

**Non-Goals:**
- Columna `C.I` en `2° CUATRIM`.
- Firma digital criptográfica o envío automático de PDFs por email.

## Decisions

### 1. Cambios en el Esquema de Base de Datos y Migración Prisma
- En `Curso` (`prisma/schema.prisma`):
  - `preceptor String?`
  - `clasesEfectivas Int?` (si es `null`, se sugiere automáticamente `fechasC1.length + fechasC2.length`).
- Nuevo modelo `InformeFinalAlumno`:
  - `id String @id @default(cuid())`
  - `alumnoId String @unique` (`@relation(..., onDelete: Cascade)`)
  - `intenC1 Float?`
  - `califFinalManual Float?`
  - `diciembre Float?`
  - `febrero Float?`
  - `trayectoria String?`
  - `califDefManual Float?`
  - `observaciones String?`
- **Migración**: nueva migración Prisma (`informe_final_pdf`) aplicada sobre PostgreSQL y actualización de `prisma/seed.ts` (cargando `preceptor: "Edith G."` y un caso de ejemplo de `intenC1: 7` en el curso semilla).

### 2. Módulo de Dominio Puro (`src/lib/domain/informe-final.ts`)
- `valoracionIntermedia(notaCuat: number | null)`: `null` → `""`; `>= 7` → `"TEA"`; `< 7` → `"TEP"`.
- `calcularFilaInformeFinal(...)`:
  - `notaAprobadaC1`: si `notaC1 >= 7` usa `notaC1`; si `intenC1 >= 7` usa `intenC1`; sino `null`.
  - `califFinalCalculada`: si `notaAprobadaC1 !== null && notaC2 >= 7` → `Math.round(((notaAprobadaC1 + notaC2) / 2) * 100) / 100` (conserva decimales como `7.50`, sin redondear a entero); sino `null`.
  - `califFinal`: `califFinalManual ?? califFinalCalculada`.
  - `aprobadoEnCursada`: `califFinal !== null && califFinal >= 7`.
  - `califDefCalculada`: si `califFinal !== null` → `califFinal`; sino si `diciembre >= 7` → `diciembre`; sino si `febrero >= 7` → `febrero`; sino `null`.
  - `califDef`: `califDefManual ?? califDefCalculada`.
  - `porcentajeAsistencia`: si `clasesEfectivas > 0` → `Math.max(0, Math.round(((clasesEfectivas - (inasC1 + inasC2)) / clasesEfectivas) * 100))`, sino `null`.

### 3. Generación de PDF (`jspdf` + `jspdf-autotable`)
- Route Handler `GET /api/cursos/[cursoId]/informe-final/pdf?fecha=YYYY-MM-DD`:
  - Construye el documento con `jsPDF({ orientation: "landscape", unit: "mm", format: "a4" })`.
  - Dibuja el título (`Calificación <Año> <División> — <Materia>`), tabla de metadatos (`ASIGNATURA`, `DOCENTE`, `AÑO`, `DIVISIÓN`, `CLASES EFECT.`, `CICLO`, `PRECEPTOR/A`, `FECHA`), tabla principal de 16 columnas con `autoTable` (repitiendo encabezado si hay múltiples páginas, coloreando en rojo las notas `< 7` y dibujando `—` en `DICIEMBRE`/`FEBRERO` cuando `aprobadoEnCursada` es `true`), y bloque de firma del docente al pie.
  - Devuelve `Response` con `Content-Type: application/pdf` y `Content-Disposition: attachment; filename="Informe-Final-..."`.

### 4. Estrategia de Pruebas (Vitest + Playwright E2E)
- **Vitest**:
  - `src/lib/domain/__tests__/informe-final.test.ts`: pruebas unitarias de `TEA`/`TEP`, `CALIF. FINAL` (entero y `7.50`), `INTEN 1° CUATRIM`, `CALIF. DEF.` (cursada, Diciembre, Febrero y override manual), inasistencias solo `AUSENTE` y `% ASIST`.
  - `src/lib/services/__tests__/final-report.test.ts`: prueba de integración verificando persistencia de `preceptor`, `clasesEfectivas`, `InformeFinalAlumno` y cálculo completo contra PostgreSQL.
- **Playwright E2E**:
  - `e2e/final-report.spec.ts` en desktop (`1440×900`) y mobile (`390×844`): navega a `/cursos/[cursoId]/informe-final`, edita preceptor e `INTEN 1° CUATRIM`, verifica recálculo de `CALIF. FINAL` / `TEA` / `TEP`, y valida que el endpoint/botón de descarga PDF responda `200` con `content-type: application/pdf` y cabecera `%PDF-`.
