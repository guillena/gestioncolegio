# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y el alcance. El proyecto ya cuenta con `exceljs` instalado, el componente `CrudModal.tsx` y el modelo `Alumno` (`cursoId`, `apellido`, `nombre`, `documento?`). Los alumnos son compartidos entre las vistas de Asistencias (`AusenciasClient.tsx`) y Calificaciones (`CalificacionesClient.tsx`).

## Goals / Non-Goals

**Goals:**
- Implementar un flujo seguro en 2 pasos (Previsualización editable → Confirmación transaccional) para que ningún dato se persista sin revisión del docente.
- Soportar libros `.xlsx` multi-hoja mediante selector de hoja, validando que dentro de la hoja seleccionada no haya más de un curso mezclado.
- Detectar automáticamente tanto planillas con columnas separadas (`Apellido`, `Nombre`, `DNI`) como planillas escolares con una única columna (`Alumno` / `Estudiante` / `Estudiantes` en formato `"APELLIDO, Nombre"`).
- Ofrecer una plantilla `.xlsx` descargable de ejemplo (`GET /api/plantillas/alumnos`).

**Non-Goals:**
- No se soporta importación de notas, asistencias ni formatos legacy `.xls`/`.csv`.
- No se modifica `prisma/schema.prisma`.

## Decisions

### 1. Servicio puro + transaccional en `src/lib/services/student-import.ts`
- **Decisión**: Centralizar la lógica en `src/lib/services/student-import.ts` con tres funciones principales:
  1. `previsualizarImportacionAlumnos(usuarioId, cursoId, buffer, sheetName?)`:
     - Verifica propiedad del curso (`assertCursoOwnership`).
     - Carga el `Workbook` con `ExcelJS` y obtiene `sheetNames` (todas las hojas del libro).
     - Selecciona la hoja solicitada (`sheetName`) o la primera hoja por defecto.
     - Busca la fila de encabezados (primeras 10 filas) normalizando texto (sin tildes, minúsculas).
     - Si detecta una columna `curso` / `division` / `curso y division` con más de 1 valor distinto no vacío entre las filas de datos, devuelve error bloqueante (`cursosDetectados: string[]`) indicando que la hoja debe contener un solo curso.
     - Extrae filas de alumnos:
       - Modo columnas separadas (`apellido` + `nombre` + opcional `dni`/`documento`).
       - Modo columna única (`alumno`/`estudiante`/`estudiantes`/`apellido y nombre`): separa por coma (`"APELLIDO, Nombre"`) o por primer espacio si no hay coma.
     - Compara contra los alumnos actuales del curso en BD (por `documento` normalizado sin puntos/espacios, o por `normalizar(apellido)|normalizar(nombre)`): marca `duplicado: true` y `incluir: false` por defecto.
     - Marca filas con apellido o nombre vacío como `error` (editables en la vista previa para corregirlas y habilitarlas).
  2. `confirmarImportacionAlumnos(usuarioId, cursoId, alumnos)`:
     - Valida propiedad del curso y cada fila con Zod (`apellido` y `nombre` no vacíos, `documento` opcional).
     - Inserta todos los alumnos en `prisma.$transaction` y retorna `{ importados: number; alumnos: Alumno[] }`.
  3. `generarPlantillaAlumnosExcel()`:
     - Genera un `.xlsx` liviano con encabezados `Apellido | Nombre | DNI` y 2 filas de ejemplo.

### 2. Endpoints API dedicados (Node.js runtime)
- **Decisión**:
  - `POST /api/cursos/[cursoId]/alumnos/importar/preview`: recibe `FormData` (`file`, `sheetName?`), verifica `getServerSession()` (`401`) y tamaño máximo razonable (ej. 5 MB), retorna JSON con `sheetNames`, `selectedSheet`, `filas`, `resumen` o `error`.
  - `POST /api/cursos/[cursoId]/alumnos/importar`: recibe JSON `{ alumnos: [{ apellido, nombre, documento? }] }`, verifica `getServerSession()` (`401`), persiste en transacción y retorna `{ ok: true, importados, alumnos }`.
  - `GET /api/plantillas/alumnos`: descarga `plantilla_alumnos.xlsx` (protegido por sesión).

### 3. Modal compartido `src/components/ImportarAlumnosModal.tsx`
- **Decisión**: Reutilizar `CrudModal` (`maxWidth="2xl"`) integrado en `AusenciasClient.tsx` y `CalificacionesClient.tsx`:
  - **Paso 1 (Archivo)**: banner informativo (*"La hoja seleccionada debe contener alumnos de un solo curso."*), input `.xlsx` y enlace `Descargar plantilla (.xlsx)`.
  - **Paso 2 (Vista previa editable)**: si `sheetNames.length > 1`, muestra selector de hoja (al cambiar re-consulta `/preview` con el mismo archivo en memoria y el nuevo `sheetName`). Tabla editable con checkbox, inputs de `Apellido`, `Nombre`, `DNI` y badge de estado (`Listo`, `Ya existe`, `Falta apellido/nombre`). Botón `Confirmar importación (N)` deshabilitado si `N === 0` o si alguna fila tildada tiene error.
  - **Paso 3 (Resultado)**: banner de éxito (*"Se importaron N alumnos correctamente."*) con botón `Cerrar` y `router.refresh()`.

### 4. Impacto en esquema de base de datos y migraciones
- **Ninguno**: No se modifica `prisma/schema.prisma`, no hay migraciones ni cambios en `prisma/seed.ts`.

### 5. Estrategia de pruebas (Vitest + Playwright)
- **Integración (`src/lib/services/__tests__/student-import.test.ts`)**:
  - Parseo de columnas separadas (`Apellido | Nombre | DNI`) y columna única (`"GÓMEZ, María"`).
  - Libro multi-hoja (selección de hoja 2).
  - Rechazo cuando una hoja tiene una columna `Curso` con más de un curso mezclado.
  - Detección de duplicados contra alumnos existentes del curso.
  - Persistencia transaccional con `confirmarImportacionAlumnos`.
- **E2E (`e2e/importar-alumnos-excel.spec.ts`, `desktop` 1440px y `mobile` 390px)**:
  - Verificación de `401` sin sesión en `/preview` y `/importar`.
  - Generación en memoria de un `.xlsx` multi-hoja (hoja 1 con 2 cursos mezclados → verifica error; hoja 2 con alumnos nuevos + 1 duplicado → verifica vista previa, edición inline de un nombre, confirmación, resumen de importados y visibilidad en Asistencias y Calificaciones).

## Risks / Trade-offs

- **[Planillas con filas de encabezado institucional arriba de la tabla]** → Mitigación: el parser escanea las primeras 10 filas buscando la fila que contenga encabezados reconocibles (`apellido`, `nombre`, `alumno`, `estudiante`).
- **[Tabla editable en mobile 390px]** → Mitigación: en mobile renderizar cada fila de la vista previa como una tarjeta compacta apilada (o contenedor con scroll horizontal cómodo) para que editar Apellido, Nombre y DNI sea fácil en pantalla chica.
