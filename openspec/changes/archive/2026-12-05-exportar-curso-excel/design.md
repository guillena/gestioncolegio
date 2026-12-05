# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y el alcance. Actualmente la exportación de reportes existe únicamente para PDF en `src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts` usando `jspdf`. Todos los datos necesarios para el libro Excel ya están disponibles a través de `obtenerInformeFinalCurso`, `obtenerGrillaAusencias` (C1 y C2) y `obtenerGrillaCalificaciones`, todos filtrados por `usuarioId`.

## Goals / Non-Goals

**Goals:**
- Generar un archivo `.xlsx` limpio, legible e imprimible con 3 hojas (`Informe Final`, `Asistencias`, `Calificaciones`) usando `exceljs`.
- Presentar en `Asistencias` y `Calificaciones` el bloque del **1.º Cuatrimestre** arriba y el bloque del **2.º Cuatrimestre** debajo dentro de la misma hoja, separados por filas en blanco, evitando sábanas horizontales excesivas.
- Proteger el endpoint con `getServerSession()` y propiedad del curso (mismo contrato que el endpoint PDF).
- Exponer el botón `Descargar Excel` en `src/components/CursoHeader.tsx` para acceso en 1 clic desde cualquier pestaña del curso.

**Non-Goals:**
- No se implementa importación desde Excel ni generación en el navegador (se genera en el servidor para consistencia, seguridad y menor peso del bundle cliente).
- No se agregan fórmulas complejas de Excel dependientes de idioma; se exportan los valores ya calculados por las reglas de dominio de la aplicación (redondeo `.50`, días sin clase, `TEA`/`TEP`).

## Decisions

### 1. Librería `exceljs`
- **Decisión**: Instalar `exceljs` como dependencia de producción.
- **Alternativa considerada**: `xlsx` (SheetJS en npm). Se descartó porque la versión disponible en npm (`0.18.5`) tiene vulnerabilidades conocidas sin parchear y no ofrece estilos de celda en la edición comunitaria. `exceljs` soporta estilos completos (colores `#0A58A8`, `#E9EEF4`, fuente roja `#DC2626` para notas `< 7`, celdas grisadas para días sin clase, bordes y anchos de columna) y produce un `Buffer` directo en memoria.

### 2. Servicio dedicado `src/lib/services/course-excel.ts` + Route Handler
- **Decisión**: Separar la construcción del `Workbook` en `generarExcelCurso(usuarioId, cursoId)` dentro de `src/lib/services/course-excel.ts` para poder testearlo directamente en Vitest (leyendo el buffer resultante con `new ExcelJS.Workbook().xlsx.load(buffer)` y verificando hojas, encabezados y celdas), y que `src/app/api/cursos/[cursoId]/excel/route.ts` solo maneje autenticación, respuesta `401`/`404` y cabeceras HTTP (`Content-Type`, `Content-Disposition`, `Cache-Control: no-store`).

### 3. Disposición de las 3 hojas
- **Hoja 1 (`Informe Final`)**:
  - Fila 1: Título del curso (`Calificación {Año} {División} — {Institución} ({Materia})`).
  - Filas 2–3: Metadatos (Asignatura, Docente, Año, División, Clases efectivas, Ciclo, Preceptor/a, Fecha).
  - Fila 5+: Tabla de 16 columnas oficiales. Notas `< 7` con fuente roja; `———` en Diciembre/Febrero si `aprobadoEnCursada`.
- **Hoja 2 (`Asistencias`)**:
  - Una sola tabla horizontal con columna `Alumno` congelada (`xSplit: 1, ySplit: 4`), fila agrupadora superior combinada (`1.º Cuatrimestre` a la izquierda y `2.º Cuatrimestre` a la derecha) y una única fila por estudiante: `Alumno` | `[Fechas C1]` | `Aus. C1` | `Just. C1` | `Tar. C1` | `[Fechas C2]` | `Aus. C2` | `Just. C2` | `Tar. C2`.
- **Hoja 3 (`Calificaciones`)**:
  - Una sola tabla horizontal con columna `Alumno` congelada (`xSplit: 1, ySplit: 4`), fila agrupadora superior combinada (`1.º Cuatrimestre` a la izquierda y `2.º Cuatrimestre` a la derecha) y una única fila por estudiante: `Alumno` | `[Contenidos C1]` | `Prom. C1` | `Final C1` | `Estado C1` | `[Contenidos C2]` | `Prom. C2` | `Final C2` | `Estado C2`.

### 4. Impacto en esquema de base de datos y migraciones
- **Ninguno**: No se modifica `prisma/schema.prisma`, no hay migraciones ni cambios en `prisma/seed.ts`.

### 5. Estrategia de pruebas E2E con Playwright
- Agregar `src/lib/services/__tests__/course-excel.test.ts` (Vitest) que genera el buffer `.xlsx` de un curso real en BD, lo parsea con `ExcelJS` y verifica:
  - Las 3 hojas (`Informe Final`, `Asistencias`, `Calificaciones`).
  - Presencia de ambos cuatrimestres en `Asistencias` (incluyendo un día sin clase marcado `—`) y en `Calificaciones`.
  - Valores de `Informe Final`.
- Agregar `e2e/exportar-excel.spec.ts` (Playwright, `desktop` 1440px y `mobile` 390px) que verifica:
  - `GET /api/cursos/cualquier-id/excel` sin sesión responde `401`.
  - Botón `Descargar Excel` visible en `CursoHeader` desde `/asistencias`, `/calificaciones` y `/informe-final`.
  - Descarga/respuesta HTTP `200` con `Content-Type` de `.xlsx` y firma ZIP válida (`PK`).

## Risks / Trade-offs

- **[Bundle / compatibilidad de `exceljs` con Next.js App Router]** → Mitigación: usar `exceljs` exclusivamente en código servidor (`route.ts` con `export const runtime = "nodejs";` y `dynamic = "force-dynamic"`), evitando cualquier import en componentes cliente.
- **[Nombres de archivo con caracteres especiales o tildes]** → Mitigación: sanitizar el filename del `Content-Disposition` reemplazando acentos/espacios con `_` (igual que en el endpoint PDF).
