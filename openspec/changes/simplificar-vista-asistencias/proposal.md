# Proposal

## Why

En la vista de Asistencias, mostrar simultáneamente todas las fechas de cursada del cuatrimestre (18 o más columnas/chips) junto con tres contadores combinados (`Ausentes`, `Justificadas` y `Tardes`) genera ruido visual y desplazamiento horizontal innecesario durante la toma diaria de asistencia. Limitar la vista inicial a las últimas 4 fechas hasta el día actual —con opción de desplegar todo el cuatrimestre— y exhibir únicamente la suma acumulada de ausentes simplifica la interfaz y la alinea con el Informe Final.

## What Changes

- **Vista resumida por defecto (últimas 4 fechas hasta hoy)**:
  - En `/cursos/[cursoId]/asistencias` (tanto en la tabla desktop como en las tarjetas mobile), por defecto se muestran únicamente las **últimas 4 fechas calendario de cursada del cuatrimestre hasta la fecha actual (`<= hoy`)**, incluyendo fechas marcadas como día sin clase (`—`), o las disponibles si hubo menos de 4 hasta hoy.
  - Si el cuatrimestre seleccionado aún no posee fechas transcurridas (`0` fechas `<= hoy`), se muestran por defecto las **primeras 4 fechas** del cuatrimestre.
- **Control para ver y editar todas las columnas del cuatrimestre**:
  - Se incorpora un botón toggle en la barra de herramientas de Asistencias que permite alternar entre la vista resumida de 4 fechas y la vista completa de todas las fechas del cuatrimestre para consultarlas o modificarlas libremente.
- **Columna/indicador de conteo reducido solo a `Ausentes`**:
  - Se reemplaza `Totales A/J/T` (`2A · 1J · 3T`) en desktop y mobile por la columna/indicador **`Ausentes`**, mostrando exclusivamente la suma acumulada de inasistencias de tipo `AUSENTE` en **todo el cuatrimestre** (excluyendo días sin clase, justificadas y tardes).

## Out of Scope

- Modificar los tres estados ciclables por celda (`Ausente`, `Justificada`, `Tarde` y `Presente`) o su persistencia en base de datos.
- Alterar el PDF descargable de Asistencias (`/api/cursos/[cursoId]/asistencias/pdf`) o la hoja `"Asistencias"` del libro Excel, que continúan exportando todas las fechas del cuatrimestre y los totales documentales completos.

## Capabilities

### New Capabilities
- *(Ninguna)*

### Modified Capabilities
- `attendance-tracking`: incorporación de la vista resumida por defecto de las últimas 4 fechas del cuatrimestre hasta hoy (con fallback a las primeras 4 si aún no inició), acción para desplegar todas las fechas del cuatrimestre y simplificación del conteo visible únicamente al total cuatrimestral de ausentes.

## Impact

- Dominio/utilidades de fechas: función pura de selección de fechas visibles (`<= hoy` en huso horario `America/Argentina/Buenos_Aires`) en `src/lib/domain/ciclo-lectivo.ts` (o módulo de dominio de asistencias).
- UI y página de Asistencias: `src/app/cursos/[cursoId]/asistencias/page.tsx` y `src/app/cursos/[cursoId]/ausencias/AusenciasClient.tsx`.
- Sin cambios en `prisma/schema.prisma`, migraciones ni endpoints de exportación PDF/Excel.
