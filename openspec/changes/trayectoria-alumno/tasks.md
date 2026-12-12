## 1. Dominio y servicios de Trayectoria + PDF

- [x] 1.1 Crear `src/lib/domain/trayectoria.ts` con la función pura `construirTrayectoriaCuatrimestre` (clasificación de todos los contenidos del cuatrimestre en `adeuda`, `desaprobo` `< 7` y `aprobado` `>= 7`, ordenados por fecha, junto con el resumen cuatrimestral) y agregar tests unitarios en `src/lib/domain/__tests__/trayectoria.test.ts`.
- [x] 1.2 Crear `src/lib/services/trayectoria.ts` con `listarAlumnosBuscadorTrayectoria(usuarioId)` (alumnos activos con curso, ciclo y colegio) y `obtenerTrayectoriaAlumno(usuarioId, cursoId, alumnoId)` validando ownership del docente.
- [x] 1.3 Crear `src/lib/services/trayectoria-pdf.ts` (`generarPdfTrayectoriaAlumno` en A4 con `jsPDF` + `jspdf-autotable`), el endpoint `src/app/api/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/pdf/route.ts` y tests de servicio en `src/lib/services/__tests__/trayectoria-pdf.test.ts`.

## 2. Inicio, Menú lateral, Buscador y Ficha de Trayectoria

- [x] 2.1 Actualizar `src/app/InicioClient.tsx` y `src/components/AppShell.tsx`: reemplazar la tarjeta grande de Configuración en Inicio por **Trayectoria** (`/trayectoria`), ubicar **Configuración** como icono de rueda con tooltip `"Configuración"` a la altura del título y agregar **Trayectoria** al menú lateral.
- [x] 2.2 Crear `src/app/trayectoria/page.tsx` y `src/app/trayectoria/BuscadorTrayectoriaClient.tsx` con búsqueda instantánea por apellido, nombre o DNI y filtros de ciclo lectivo y colegio.
- [x] 2.3 Agregar el botón/enlace **"Trayectoria"** en cada fila de alumno activo en `src/app/cursos/[cursoId]/alumnos/AlumnosCursoClient.tsx`.
- [x] 2.4 Crear `src/app/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/page.tsx` y `TrayectoriaAlumnoClient.tsx` mostrando encabezado (alumno, curso, año lectivo, colegio), botón **"Descargar PDF"** y detalle por `1.º Cuatrimestre` y `2.º Cuatrimestre` separado en **Adeuda**, **Desaprobó** y **Aprobado**.

## 3. Verificación y pruebas E2E

- [x] 3.1 Actualizar `e2e/inicio-acceso-rapido.spec.ts` (botón Trayectoria + rueda de Configuración con tooltip) y crear `e2e/trayectoria-alumno.spec.ts` verificando búsqueda desde Inicio, acceso desde lista de alumnos del curso, clasificación Adeuda/Desaprobó/Aprobado por cuatrimestre y descarga del PDF en desktop (`1440px`) y mobile (`390px`).
- [x] 3.2 Ejecutar `npx tsc --noEmit`, `npm test` y Playwright E2E en desktop y mobile verificando que todo pase sin errores.
