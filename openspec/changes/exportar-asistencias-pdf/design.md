# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y [specs/attendance-tracking/spec.md](./specs/attendance-tracking/spec.md) para los requisitos normativos. El proyecto ya cuenta con:
- `jsPDF` (`^4.2.1`) y `jspdf-autotable` (`^5.0.9`) instalados y utilizados en `src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts`.
- `obtenerCursoDetalle` (`src/lib/services/institutions-and-cycles.ts`) y `obtenerGrillaAusencias` (`src/lib/services/attendance-tracking.ts`), que ya validan pertenencia al `usuarioId`, excluyen alumnos archivados (`archivadoAt: null`), ordenan alfabéticamente y calculan `diasSinClase`, `clasesEfectivas` y `totales` (`ausentes`, `justificadas`, `tardes`) por cuatrimestre.
- `AusenciasClient.tsx`, que renderiza la barra superior de acciones de `/cursos/[cursoId]/asistencias` en desktop y mobile.

## Goals / Non-Goals

**Goals:**
- Generar un PDF A4 apaisado limpio, legible en impresión y auto-contenido para las asistencias de un curso (ambos cuatrimestres por defecto, o un cuatrimestre individual por query param).
- Garantizar legibilidad independientemente de la cantidad semanal de módulos del curso mediante partición horizontal de columnas de fechas.
- Mantener la lógica de generación desacoplada en un servicio testable en Vitest, siguiendo el patrón de `src/lib/services/course-excel.ts`.

**Non-Goals:**
- No introducir motores de renderizado headless (Puppeteer/Chromium) en producción ni nuevas dependencias NPM.
- No modificar las reglas de negocio de cómputo de asistencias ni el PDF existente de Informe Final.

## Decisions

### 1. Impacto en esquema de base de datos, migraciones y seed
- **Decisión**: Cero cambios en `prisma/schema.prisma`, cero migraciones nuevas y cero cambios en `prisma/seed.ts`.
- **Justificación**: Todos los datos requeridos (`Curso`, `Institucion`, `CicloLectivo`, `Docente`, `HorarioCursada`, `Alumno` activo, `Ausencia` y `DiaSinClase`) ya existen y son provistos por los servicios actuales.

### 2. Servicio dedicado `src/lib/services/attendance-pdf.ts`
- **Decisión**: Crear `generarPdfAsistenciasCurso(usuarioId: string, cursoId: string, opciones?: { cuatrimestre?: 1 | 2; fechaIso?: string }): Promise<{ buffer: Buffer; filename: string } | null>`.
  - Ejecuta en paralelo `obtenerCursoDetalle` y `obtenerGrillaAusencias` para el/los cuatrimestres solicitados; si el curso no existe o pertenece a otro usuario, retorna `null`.
  - Nombre de archivo sanitizado: `Asistencias_<anioEscolar>_<division>_<materia>_<cicloAnio>[_C1|_C2].pdf`.
- **Alternativa considerada**: Implementar `jsPDF` directamente dentro de `route.ts`. Se descartó porque un servicio puro en `src/lib/services/` permite pruebas de integración directas en Vitest sin levantar servidor HTTP.

### 3. Maquetación A4 apaisada y paginación horizontal por bloques de fechas
- **Decisión**:
  - Formato `jsPDF({ orientation: "landscape", unit: "mm", format: "a4" })` con márgenes laterales de `10mm` (`277mm` útiles).
  - Por defecto se renderiza primero el `1.º Cuatrimestre` y luego `doc.addPage()` para iniciar el `2.º Cuatrimestre` en hoja separada (permitiendo imprimir un solo cuatrimestre o ambos sin mezclar grillas). Si se recibe `cuatrimestre: 1` o `2`, se genera únicamente esa sección.
  - **Encabezado por sección**: título del curso e institución, tabla compacta de metadatos (`ASIGNATURA`, `DOCENTE`, `AÑO / DIVISIÓN`, `CICLO`, `CUATRIMESTRE`, `CLASES EFECT.`, `HORARIOS`, `FECHA`).
  - **Partición horizontal (`MAX_FECHAS_POR_TABLA = 20`)**:
    - Para hasta `20` fechas en el cuatrimestre (caso habitual de 1 clase semanal ≈ 18 fechas), toda la grilla del cuatrimestre entra en una única tabla horizontal: `ESTUDIANTES` (`42mm`) + fechas `DD/MM` (con etiqueta abreviada `\n(Doc.)`, `\n(Fer.)`, etc. en días sin clase) + `AUS.` + `JUST.` + `TAR.`.
    - Si un cuatrimestre supera `20` fechas (cursos con 2 o más clases por semana), las fechas se dividen en bloques de hasta `20` columnas (`Tramo 1/N`, `Tramo 2/N`), repitiendo la columna `ESTUDIANTES` en cada bloque y ubicando las columnas de resumen `AUS.`, `JUST.`, `TAR.` en el último bloque del cuatrimestre.
  - **Estilos de celda (`didParseCell`)**:
    - `"A"` (Ausente): texto `[153, 27, 27]` en negrita sobre relleno `[253, 236, 236]`.
    - `"J"` (Justificada): texto `[10, 88, 168]` en negrita sobre relleno `[230, 240, 250]`.
    - `"T"` (Tarde): texto `[146, 64, 14]` en negrita sobre relleno `[254, 243, 199]`.
    - `"—"` (Día sin clase): texto `[100, 116, 139]` sobre relleno `[226, 232, 240]`.
    - Presente: celda en blanco para máxima claridad al imprimir.
  - **Pie de sección**: leyenda de códigos, resumen textual de días sin clase del cuatrimestre (si existen) y línea `"Firma del Docente"`.
- **Alternativa considerada**: Meter todas las fechas de un cuatrimestre de 36+ clases en una sola tabla reduciendo la fuente a `< 4pt`. Se descartó porque vuelve ilegibles los encabezados `DD/MM`.

### 4. Endpoint `GET /api/cursos/[cursoId]/asistencias/pdf` y botón en UI
- **Endpoint (`src/app/api/cursos/[cursoId]/asistencias/pdf/route.ts`)**:
  - `export const dynamic = "force-dynamic"`.
  - Verifica sesión con `getServerSession()` (`401` si nula).
  - Valida query param opcional `cuatrimestre` (`"1"` → `1`, `"2"` → `2`, ausente/vacío → `undefined`, cualquier otro valor → `400`).
  - Valida query param opcional `fecha` (`YYYY-MM-DD`, fallback fecha actual).
  - Responde `404` si el servicio retorna `null`, o `200` con `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="..."` y `Cache-Control: no-store`.
- **UI (`src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx`)**:
  - En la barra superior de acciones, incorporar el enlace `<a href={\`/api/cursos/\${cursoId}/asistencias/pdf\`} download data-testid="btn-descargar-asistencias-pdf">` con ícono `Download` y etiqueta `"Descargar PDF"`, manteniendo diseño responsive en `desktop` y `mobile`.

### 5. Estrategia de pruebas de integración y E2E con Playwright
- **Integración (Vitest)**: `src/lib/services/__tests__/attendance-pdf.test.ts` verificando firma `%PDF-`, nombre de archivo, aislamiento multiusuario (`null` ante usuario ajeno), exclusión de alumnos archivados, filtrado `cuatrimestre: 1 | 2` y curso con > 20 fechas por cuatrimestre (múltiples horarios semanales).
- **E2E (Playwright)**: Nuevo spec `e2e/exportar-asistencias-pdf.spec.ts` ejecutado en proyectos `desktop` (`1440px`) y `mobile` (`390px`) comprobando:
  - `401` sin sesión activa en `/api/cursos/cualquier-id/asistencias/pdf`.
  - Visibilidad del botón `"Descargar PDF"` (`data-testid="btn-descargar-asistencias-pdf"`) en `/cursos/[cursoId]/asistencias`.
  - Descarga exitosa HTTP `200` con `Content-Type: application/pdf`, `Content-Disposition` `.pdf` y cabecera `%PDF-`.
  - Respuesta `200` con `?cuatrimestre=1`, `400` con `?cuatrimestre=3` y `404` sobre un `cursoId` inexistente.

## Risks / Trade-offs

- **[Cursos sin horarios o sin alumnos activos al momento de exportar]** → Mitigación: contemplar explícitamente listas vacías de `fechas` o `alumnos` renderizando una fila informativa en el PDF en lugar de invocar `autoTable` sin columnas.
- **[ Caracteres acentuados o especiales en el header HTTP `Content-Disposition` ]** → Mitigación: normalizar NFD y sanitizar a ASCII seguro `[a-zA-Z0-9_-]` para el atributo `filename`, igual que en `course-excel.ts` e `informe-final/pdf/route.ts`.
