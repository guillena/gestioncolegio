# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y el alcance. Hoy `obtenerGrillaAusencias` y `obtenerInformeFinalCurso` calculan las clases efectivas tomando el 100% de las fechas retornadas por `generarFechasCursada(cicloLectivo, cuatrimestre, diasSemana)`. No existe persistencia de días en los que la clase no se dictó, por lo que una ausencia docente o un feriado queda contabilizado como clase efectiva y afecta `% ASIST`.

## Goals / Non-Goals

**Goals:**
- Persistir días sin clase por `(cursoId, fecha)` con motivo tipado (`MotivoSinClase`) y observación opcional.
- Descontar automáticamente esos días del contador de clases efectivas en la vista de Ausencias, en el Informe Final y en el PDF, sin borrar ausencias previas de alumnos (comportamiento reversible/no destructivo).
- Proveer una UX ágil y coherente en desktop (clic en encabezado de fecha + botón en barra) y mobile (botón `Días sin clase` en barra) reutilizando `CrudModal.tsx`.

**Non-Goals:**
- No se implementa un calendario de feriados compartidos entre cursos ni reportes de licencias docentes.
- No se agregan fechas extraordinarias fuera del horario de cursada.

## Decisions

### 1. Impacto en esquema de base de datos, migraciones y seed
- **Esquema (`prisma/schema.prisma`)**:
  - Nuevo enum `MotivoSinClase`:
    - `AUSENCIA_DOCENTE`
    - `FERIADO`
    - `PARO`
    - `JORNADA`
    - `OTRO`
  - Nuevo modelo `DiaSinClase`:
    - `id String @id @default(cuid())`
    - `cursoId String` (relación `Curso` con `onDelete: Cascade`)
    - `fecha DateTime @db.Date`
    - `motivo MotivoSinClase`
    - `observacion String?`
    - `createdAt`, `updatedAt`
    - `@@unique([cursoId, fecha])` y `@@index([cursoId, fecha])`
  - Agregar relación `diasSinClase DiaSinClase[]` en `Curso`.
- **Migración**: Generar una migración Prisma aditiva (`npx prisma migrate dev --name add_dias_sin_clase`) sin impacto destructivo sobre tablas existentes.
- **Seed (`prisma/seed.ts`)**: Mantener el seed compatible e idempotente (sin romper los 18 martes esperados en el curso semilla de pruebas existentes, asegurando que `prisma/seed.ts` siga funcionando tras la migración).

### 2. Comportamiento no destructivo en servicios y cálculos
- **Decisión**: Al marcar un día sin clase (`guardarDiaSinClase`) no se eliminan filas de `Ausencia` en esa fecha; en cambio:
  - En `obtenerGrillaAusencias`: retornar `diasSinClase: Record<string, { motivo: MotivoSinClase; observacion: string | null }>` y `clasesEfectivas: number` (`fechas.length - diasSinClaseEnCuatrimestre`). Al calcular `totales` por alumno, omitir las fechas presentes en `diasSinClase`.
  - En `obtenerInformeFinalCurso`: consultar `diasSinClase` del curso, construir `sinClaseSet` para las fechas dentro de C1/C2, calcular `clasesEfectivasSugeridas = Math.max(0, fechasC1.length + fechasC2.length - sinClaseEnCursadaCount)` y omitir ausencias cuyas fechas pertenezcan a `sinClaseSet`. Si `curso.clasesEfectivas` tiene un valor manual, se sigue priorizando `curso.clasesEfectivas ?? clasesEfectivasSugeridas`.
  - En `registrarAusencia`: rechazar con error claro si la fecha está marcada como día sin clase para ese curso.
- **Alternativa considerada**: Borrar las ausencias de alumnos al marcar un día sin clase. Se descartó porque un error de clic al elegir fecha provocaría pérdida irreversible de datos cargados.

### 3. Interacción UI en `AusenciasClient.tsx`
- **Decisión**:
  - **Etiquetas de motivo** (constante compartida en dominio):
    - `AUSENCIA_DOCENTE` → `"Ausencia docente"` (corto: `"Doc."`)
    - `FERIADO` → `"Feriado"` (corto: `"Fer."`)
    - `PARO` → `"Paro"` (corto: `"Paro"`)
    - `JORNADA` → `"Jornada / Acto"` (corto: `"Jorn."`)
    - `OTRO` → `"Otro"` (corto: `"Otro"`)
  - **Desktop**: cada `<th>` de fecha en la tabla es un botón clickeable que abre `CrudModal` con esa fecha preseleccionada, motivo por defecto `AUSENCIA_DOCENTE`, campo opcional de observación y botones `Marcar sin clase` (o `Guardar cambios` + `Restaurar clase` si ya estaba marcada). Las celdas de una columna sin clase muestran `—` deshabilitado sobre fondo atenuado.
  - **Mobile y acceso unificado**: botón `Días sin clase` en la toolbar de Ausencias que abre `CrudModal` con selector de fecha del cuatrimestre actual (mostrando cuáles ya están marcadas) para marcar, cambiar motivo o restaurar; en las cards de alumnos de mobile los chips de fechas sin clase se muestran grisados y deshabilitados con `—`.

### 4. Estrategia de pruebas E2E con Playwright
- Extender pruebas unitarias/integración (`src/lib/services/__tests__/attendance-tracking.test.ts` y `src/lib/services/__tests__/final-report.test.ts`) para cubrir:
  - Alta, cambio de motivo y restauración de `DiaSinClase`.
  - Preservación y exclusión no destructiva de ausencias de alumnos.
  - Descuento automático en `clasesEfectivasSugeridas` y recálculo de `% ASIST`.
  - Validación de motivos inválidos.
- Agregar escenarios E2E en Playwright (por ejemplo en `e2e/attendance-tracking.spec.ts` o nuevo `e2e/dias-sin-clase.spec.ts`) verificando en `desktop` (`1440px`) y `mobile` (`390px`):
  - Marcar una fecha con motivo `"Ausencia docente"` (clic en encabezado en desktop / botón `"Días sin clase"` en mobile), verificar reducción del contador de clases del cuatrimestre, bloqueo visual con `"—"` y exclusión en totales.
  - Verificar en `/cursos/[cursoId]/informe-final` que `clasesEfectivasSugeridas` refleja el descuento.
  - Restaurar la clase y verificar que el contador y las ausencias previas vuelven a su estado original.

## Risks / Trade-offs

- **[Cambiar el contador de clases del curso semilla podría romper el test existente que busca `1.º Cuatrimestre (18 clases)`]** → Mitigación: el seed no pre-carga días sin clase en el curso semilla; el test E2E marca un día sin clase y lo restaura al finalizar para dejar el estado limpio.
- **[Bloqueo de `prisma generate` si `next dev` está corriendo en Windows]** → Mitigación: detener el servidor de desarrollo antes de ejecutar `prisma migrate dev` y `npm run build`.
