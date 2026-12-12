## Context

El sistema ya dispone de:
- `Contenido` por curso con fecha (que deduce `1.º` o `2.º` cuatrimestre según `CicloLectivo`), `Unidad`, `TipoActividad` y `Nap`.
- `Calificacion` (`nota` de 1 a 10 en múltiplos de 0.25) y `calcularPromedioCuatrimestre` en `src/lib/domain/calificaciones.ts` (`NOTA_APROBACION = 7`, valoración `TEA` / `TEP` / `TED`, y soporte de calificación manual cuatrimestral en `InformeFinalAlumno`).
- `TooltipIconButton` (`src/components/TooltipIconButton.tsx`) ya utilizado en las barras de herramientas del sistema para botones solo-ícono con tooltip accesible.
- `jsPDF` + `jspdf-autotable` ya instalados y utilizados en `src/lib/services/attendance-pdf.ts`.

## Goals / Non-Goals

**Goals:**
- Ofrecer un resumen pedagógico individual claro por alumno y ciclo lectivo dividido por cuatrimestre en **Adeuda**, **Desaprobó** y **Aprobado**.
- Permitir llegar a la trayectoria tanto buscando al alumno desde **Inicio → Trayectoria** (`/trayectoria`) como en un clic desde la pestaña **Alumnos** del curso (`/cursos/[cursoId]/alumnos`).
- Mantener el Inicio ultra limpio: 4 tarjetas principales (**Asistencias**, **Calificaciones**, **Trayectoria**, **Informe Final**) y **Configuración** como ícono de rueda con tooltip `"Configuración"` a la altura del título.
- Proveer descarga directa en PDF A4 autenticado y aislado por propietario (`usuarioId`).

**Non-Goals:**
- No crear tablas nuevas en Prisma (toda la información proviene de `Alumno`, `Curso`, `Contenido`, `Calificacion` e `InformeFinalAlumno`).
- No incluir alumnos archivados en el buscador general `/trayectoria` (aunque si se accede por URL directa o si se consulta un alumno activo, siempre se valida ownership del docente).

## Decisions

### 1. Dominio puro de clasificación de trayectoria (`src/lib/domain/trayectoria.ts`)
Se implementa `construirTrayectoriaCuatrimestre(contenidos, notasPorContenido, calificacionManual)`:
- Ordena los contenidos del cuatrimestre cronológicamente por `fechaIso` ascendente (y nombre en empate).
- Clasifica todos los contenidos cargados en ese cuatrimestre (sin filtrar fechas futuras, tal como se definió):
  - **Adeuda (`adeuda`)**: `nota === undefined || nota === null`.
  - **Desaprobó (`desaprobo`)**: `nota < NOTA_APROBACION` (`< 7`), conservando `nota` y su rango de color (`ROJO` si `< 4`, `VERDE` si `4 <= nota < 7`).
  - **Aprobado (`aprobado`)**: `nota >= NOTA_APROBACION` (`>= 7`), conservando `nota` (`AZUL`).
- Calcula `resumen` reutilizando `calcularPromedioCuatrimestre(contenidos.length, notasRegistradas, calificacionManual)` para garantizar coherencia exacta con la grilla de Calificaciones.

### 2. Buscador global de alumnos en `/trayectoria`
- `listarAlumnosBuscadorTrayectoria(usuarioId)` obtiene todos los alumnos activos (`archivadoAt: null`) de los cursos del usuario junto con `curso` (`id`, `anioEscolar`, `division`, `materia`), `cicloLectivo` (`id`, `anio`) e `institucion` (`id`, `nombre`).
- En el cliente (`BuscadorTrayectoriaClient`), el filtrado por texto normaliza tildes y mayúsculas (`NFD`), buscando coincidencias en `apellido`, `nombre`, `"apellido, nombre"`, `"nombre apellido"` y `documento`.
- Incluye selector de Ciclo lectivo (seleccionando por defecto el ciclo más reciente con cursos) y de Colegio (cuando hay más de uno), y un campo de búsqueda con foco inmediato. Cada fila navega a `/cursos/${cursoId}/alumnos/${alumnoId}/trayectoria?origen=buscador` para que el enlace `"← Volver"` regrese a `/trayectoria` o a `/cursos/${cursoId}/alumnos` según desde dónde entró el docente.

### 3. Ajuste en Inicio (`/`) y Menú lateral (`AppShell`)
- En `src/app/InicioClient.tsx`:
  - La fila del encabezado (`Hola, {nombreUsuario}`) pasa a ser `flex items-start justify-between gap-3`, ubicando a la derecha `<TooltipIconButton testId="inicio-btn-configuracion" label="Configuración" href="/configuracion" icon={<Settings className="h-5 w-5" />} />`.
  - Las 4 tarjetas principales son: `Asistencias` (`/asistencias`), `Calificaciones` (`/calificaciones`), `Trayectoria` (`/trayectoria`) e `Informe Final` (`/informe-final`).
- En `src/components/AppShell.tsx`:
  - Se agrega `{ href: "/trayectoria", label: "Trayectoria", icon: TrendingUp }` (o `Award` / `Route`) entre `Calificaciones` e `Informe Final`, marcándolo activo tanto en `/trayectoria` como en `/cursos/[id]/alumnos/[alumnoId]/trayectoria`.

### 4. Generación de PDF A4 (`src/lib/services/trayectoria-pdf.ts`)
- Formato A4 vertical (`portrait`), tipografía limpia con `jsPDF` + `jspdf-autotable`:
  - Encabezado con nombre completo del alumno (y DNI si posee), Curso (`Año División — Materia`), Ciclo Lectivo y Colegio, más fecha de emisión.
  - Por cada cuatrimestre (`1.º Cuatrimestre` y `2.º Cuatrimestre`): bloque de resumen (`Calificación`, `Valoración TEA/TEP/TED`, cantidades `Adeuda / Desaprobó / Aprobado`) y tabla clara con columnas `Estado`, `Contenido`, `Unidad`, `Tipo de actividad`, `Fecha` y `Nota` (agrupada en orden: primero `Adeuda`, luego `Desaprobó`, luego `Aprobado`, o indicando si el cuatrimestre aún no tiene contenidos cargados).
- Endpoint `GET /api/cursos/[cursoId]/alumnos/[alumnoId]/trayectoria/pdf`:
  - `401` sin sesión, `404` si el curso/alumno no pertenece al usuario o no coincide con `cursoId`, `200` con `application/pdf` y nombre `trayectoria_<apellido>_<nombre>_<ciclo>.pdf`.

## Risks / Trade-offs

- **Cambio en `e2e/inicio-acceso-rapido.spec.ts`:** Ese test buscaba `inicio-btn-configuracion` entre las tarjetas del Inicio. Al mantener `testId="inicio-btn-configuracion"` en el `TooltipIconButton` de la rueda junto al título (y sumar la verificación de `inicio-btn-trayectoria`), se mantiene trazabilidad y se actualiza el test para validar también el tooltip `"Configuración"`.
