## Why

Muchos docentes usan pocos sistemas digitales y necesitan una pantalla de entrada sumamente simple, clara y directa. El Inicio actual mezcla filtros de ciclo/colegio, listados de cursos y 5 accesos por fila, mientras que el menú lateral expone secciones administrativas de uso ocasional (Colegios, Ciclos Lectivos, Docentes) al mismo nivel que el trabajo diario. Además, hoy el docente debe entrar curso por curso para detectar alumnos con rachas de inasistencias o varias evaluaciones sin calificar.

## What Changes

- **Simplificar el Inicio (`/`)** a **4 tarjetas/botones principales grandes**: **Asistencias**, **Calificaciones**, **Informe Final** y **Configuración**, eliminando el listado denso de cursos y filtros en la pantalla principal.
- **Flujo guiado de selección de curso (`/asistencias`, `/calificaciones`, `/informe-final`)**: al elegir cualquiera de las 3 tareas diarias (desde el Inicio o el menú lateral), si el docente tiene **1 solo curso** entra directo a esa sección; si tiene **más de 1 curso**, se muestra un selector limpio de cursos destacando arriba los que tienen **clase hoy**; si tiene **0 cursos**, se muestra una invitación clara a crear el primero en `/cursos`.
- **Simplificar el menú lateral (`AppShell`)** a 5 accesos diarios: **Inicio**, **Asistencias**, **Calificaciones**, **Informe Final** y **Configuración** (manteniendo *Mi cuenta* y *Cerrar sesión* en el pie).
- **Crear la pantalla de Configuración (`/configuracion`)** como hub simple con accesos a **Cursos**, **Colegios**, **Ciclos Lectivos**, **Docentes** y **Notificaciones** (manteniendo intactas las rutas `/cursos`, `/colegios`, `/ciclos` y `/docentes`).
- **Agregar card de Notificaciones en el Inicio (`/`)** con alertas accionables y configurables por usuario:
  - **Ausencias seguidas:** alumnos activos con `N` o más `AUSENTE` consecutivos en las **últimas clases efectivas hasta hoy** (ignorando días marcados como *Sin clase* y alumnos archivados). Por defecto `4` (*más de 3*).
  - **Calificaciones pendientes:** alumnos activos con `M` o más contenidos con `fecha <= hoy` sin nota cargada. Por defecto `3`.
  - **Configuración persistida por usuario** (en `Usuario`) editable desde `/configuracion`, permitiendo cambiar ambos umbrales y activar/desactivar cada alerta.

## Capabilities

### New Capabilities
- `notificaciones-inicio`: Cálculo de alertas operativas de ausencias consecutivas recientes y calificaciones pendientes, card de notificaciones en el Inicio con acceso directo al curso y configuración persistida por usuario en `/configuracion`.

### Modified Capabilities
- `inicio-acceso-rapido`: Reemplaza la grilla operativa densa de `/` por un Inicio minimalista de 4 accesos principales, selector guiado de curso por tarea, menú lateral simplificado y hub `/configuracion`.

## Impact

- **Base de datos:** Migración Prisma aditiva en `Usuario` (`alertaAusenciasActiva`, `alertaAusenciasMinimo`, `alertaCalificacionesActiva`, `alertaCalificacionesMinimo` con defaults seguros).
- **Dominio y servicios (nuevos):** `src/lib/domain/notificaciones-inicio.ts` (+ tests Vitest) y `src/lib/services/notificaciones-inicio.ts` (+ actualización de preferencias en `src/app/actions.ts`).
- **Rutas nuevas:** `/configuracion`, `/asistencias`, `/calificaciones`, `/informe-final`.
- **UI modificada:** `src/app/page.tsx`, `src/app/InicioClient.tsx`, `src/components/AppShell.tsx`.
- **Tests E2E:** Actualizar `e2e/inicio-acceso-rapido.spec.ts` y crear `e2e/notificaciones-inicio.spec.ts` (desktop `1440px` + mobile `390px`).

## Out of Scope

- Envío de notificaciones por email, WhatsApp o push del navegador.
- Marcar notificaciones individuales como "leídas" o "descartadas" (las alertas desaparecen automáticamente cuando se corrige la situación o cambia la configuración).
- Eliminación o cambio de URL de `/cursos`, `/colegios`, `/ciclos`, `/docentes` o de las pestañas internas de cada curso (`Notas`, `Alumnos`, etc.).
