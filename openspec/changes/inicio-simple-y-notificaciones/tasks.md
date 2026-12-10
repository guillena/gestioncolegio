## 1. Base de datos y preferencias de usuario

- [x] 1.1 Agregar los campos `alertaAusenciasActiva` (`Boolean @default(true)`), `alertaAusenciasMinimo` (`Int @default(4)`), `alertaCalificacionesActiva` (`Boolean @default(true)`) y `alertaCalificacionesMinimo` (`Int @default(3)`) en `model Usuario` de `prisma/schema.prisma`, crear la migración aditiva y aplicarla con `npx prisma migrate deploy`.
- [x] 1.2 Agregar validación Zod y Server Action `actualizarPreferenciasNotificacionesAction` en `src/lib/validations/schemas.ts` y `src/app/actions.ts`.

## 2. Dominio y servicio de notificaciones

- [x] 2.1 Crear `src/lib/domain/notificaciones-inicio.ts` con funciones puras para calcular la racha actual de `AUSENTE` en fechas efectivas `<= hoy` (ignorando `DiaSinClase`) y el conteo de contenidos con `fecha <= hoy` sin nota, excluyendo alumnos archivados.
- [x] 2.2 Agregar tests unitarios en `src/lib/domain/__tests__/notificaciones-inicio.test.ts` cubriendo racha actual vs histórica, días sin clase intercalados, `JUSTIFICADA`/`TARDE` que cortan racha, contenidos futuros ignorados, alumnos archivados y umbrales/toggles personalizados.
- [x] 2.3 Crear `src/lib/services/notificaciones-inicio.ts` para leer preferencias de usuario, actualizar preferencias y calcular las notificaciones del Inicio para el ciclo activo del usuario.

## 3. Navegación simplificada, Inicio, Selector de curso y Configuración

- [x] 3.1 Actualizar `src/components/AppShell.tsx` con el menú lateral simplificado (`Inicio`, `Asistencias`, `Calificaciones`, `Informe Final`, `Configuración`) y detección de estado activo en subrutas de curso y configuración.
- [x] 3.2 Crear el componente reutilizable `src/components/SelectorCursoSeccion.tsx` y las rutas `src/app/asistencias/page.tsx`, `src/app/calificaciones/page.tsx` y `src/app/informe-final/page.tsx` (redirección directa con 1 curso, selector con "Clases de hoy" con >1 curso, estado vacío con 0 cursos).
- [x] 3.3 Crear `src/app/configuracion/page.tsx` y `src/app/configuracion/ConfiguracionNotificacionesClient.tsx` con el hub de tarjetas (**Cursos**, **Colegios**, **Ciclos Lectivos**, **Docentes**) y el formulario persistido de configuración de notificaciones.
- [x] 3.4 Reescribir `src/app/page.tsx` y `src/app/InicioClient.tsx` con los 4 botones grandes (**Asistencias**, **Calificaciones**, **Informe Final**, **Configuración**) y el card de **Notificaciones** debajo con enlaces directos al curso y a `/configuracion`.

## 4. Verificación y pruebas E2E

- [x] 4.1 Actualizar `e2e/inicio-acceso-rapido.spec.ts` para el nuevo Inicio simple, menú lateral, `/configuracion` y selector de curso, y crear `e2e/notificaciones-inicio.spec.ts` probando alertas de ausencias seguidas, calificaciones pendientes y personalización de umbrales en desktop (`1440px`) y mobile (`390px`).
- [x] 4.2 Ejecutar `npx tsc --noEmit`, `npm test` y las pruebas Playwright en desktop y mobile verificando que todo pase sin errores.
