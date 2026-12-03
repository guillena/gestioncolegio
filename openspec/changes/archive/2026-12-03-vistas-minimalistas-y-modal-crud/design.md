# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y el alcance. Las cuatro vistas CRUD principales (`ColegiosClient.tsx`, `CiclosClient.tsx`, `CursosClient.tsx` y `DocentesClient.tsx`) comparten hoy formularios de creación fijos debajo del listado y formularios de edición inline dentro de cada card. Por otro lado, `/cursos/[cursoId]/page.tsx` ya redirige a `/cursos/[cursoId]/ausencias` y `CursoHeader.tsx` ya provee las pestañas de navegación entre Ausencias, Calificaciones e Informe Final.

## Goals / Non-Goals

**Goals:**
- Proveer un componente modal reutilizable (`src/components/CrudModal.tsx`) accesible (`role="dialog"`, `aria-modal="true"`, cierre por `Escape`, botón `X` y clic fuera) con scroll interno para formularios largos como Cursos (que incluye horarios dinámicos) en desktop y mobile.
- Unificar el layout de cabecera (`título` + botón principal `+ Nuevo ...`) y el estilo de cards minimalistas en `/colegios`, `/ciclos`, `/cursos` y `/docentes`.
- Preservar todos los `aria-label` accesibles de editar, eliminar y confirmar eliminación para accesibilidad y claridad de tests E2E.

**Non-Goals:**
- No se incorporan librerías externas de modales (como Radix o Headless UI); un componente propio con Tailwind v4 y manejo de tecla `Escape` es suficiente y liviano.
- No se cambian Server Actions, validaciones Zod ni rutas del servidor.

## Decisions

### 1. Componente compartido `src/components/CrudModal.tsx`
- **Decisión**: Crear `CrudModal` con props `open`, `title`, `onClose`, `children` y tamaño configurable (`max-w-lg` por defecto, `max-w-2xl` para Cursos). Escucha `keydown` (`Escape`) mientras `open` es `true`, bloquea scroll del fondo o permite scroll interno (`max-h-[90vh] overflow-y-auto`) y usa `role="dialog"` + `aria-modal="true"` + `aria-labelledby`.
- **Alternativa considerada**: Usar `<dialog>` nativo con `showModal()`. Se prefirió un overlay React controlado con Tailwind para tener control uniforme de animaciones, responsive en mobile y compatibilidad directa con Playwright sin diferencias entre navegadores.

### 2. Unificación de estado Crear / Editar en un único modal por vista
- **Decisión**: Cada vista cliente maneja un estado de modal (`modalMode: "create" | "edit" | null` + `editingItem`) que abre el mismo `CrudModal` con título `"Nuevo ..."` o `"Editar ..."`, reutilizando el mismo formulario o sus campos con sus etiquetas accesibles. Al guardar con éxito (`res.ok`), se cierra el modal y se llama a `router.refresh()`.
- **Alternativa considerada**: Mantener edición inline dentro de la card y usar modal solo para crear. Se descartó porque en cards minimalistas de 1-2 líneas abrir un formulario inline deforma la grilla y rompe la limpieza visual.

### 3. Cards minimalistas y acciones solo-ícono
- **Decisión**:
  - Cada card usa un layout compacto horizontal (`flex items-start justify-between gap-3`) con el contenido mínimo a la izquierda y los botones ícono `Pencil` y `Trash2` a la derecha (`p-1.5 rounded-lg`, con `aria-label` y `title`, sin texto visible).
  - Cuando `confirmDeleteId === item.id`, el área de acciones de esa card reemplaza temporalmente los dos íconos por una confirmación compacta inline (`¿Eliminar?` + botón `Sí` + botón `No`) para evitar borrados accidentales sin abrir un segundo modal.
  - En **Cursos**, la card contiene un `<Link href={`/cursos/${curso.id}`}>` cubriendo el bloque de título/subtítulo (con efecto hover sutil en el borde/título), mientras que el bloque de acciones (`Editar` / `Eliminar` / confirmación) es hermano dentro de la card (o detiene la propagación) para evitar enlaces anidados inválidos en HTML y evitar navegación accidental al tocar un ícono.
  - En **Cursos**, si faltan colegios o ciclos al abrir el modal de alta, el aviso con enlaces a `/colegios` y `/ciclos` se muestra dentro del propio modal.

### 4. Impacto en esquema de base de datos y migraciones
- **Ninguno**: El cambio es exclusivamente de interfaz de usuario (componentes cliente). No modifica `prisma/schema.prisma`, no requiere migraciones ni cambios en `prisma/seed.ts`.

### 5. Estrategia de pruebas E2E con Playwright
- Actualizar `e2e/institutions-and-cycles.spec.ts` para reflejar el nuevo patrón en ambos viewports (`desktop` 1440px y `mobile` 390px):
  - Verificar que al entrar en `/colegios`, `/ciclos`, `/docentes` y `/cursos` **no** hay formulario de creación visible (`[role="dialog"]` oculto).
  - Abrir el modal desde el botón de cabecera (`Nuevo colegio`, `Nuevo ciclo`, `Nuevo docente`, `Nuevo curso`), crear, verificar cierre automático del modal y visibilidad en el listado.
  - Verificar cards minimalistas (sin botones de texto `Editar`/`Eliminar` ni accesos `Ausencias`/`Calificaciones`/`Informe Final` en la card de curso).
  - Abrir modal de edición desde el ícono lápiz, guardar cambios y verificar actualización.
  - En `/cursos`, hacer clic en la card de un curso y verificar navegación a `/cursos/[id]/ausencias` con las pestañas visibles.
  - Verificar confirmación de borrado y reglas de bloqueo de borrado de colegio con curso asociado.
- Revisar el resto de specs en `e2e/` (por ejemplo `attendance-tracking.spec.ts`, `contents-and-grading.spec.ts`, `final-report.spec.ts`, `multi-tenant.spec.ts`) para confirmar si alguno navegaba usando los links anteriores de la card de curso o el formulario fijo, y actualizar esos selectores si corresponde.

## Risks / Trade-offs

- **[Tests E2E existentes dependían de `create-card` visible o de links directos en la card de curso]** → Mitigación: auditar todos los archivos de `e2e/` al implementar y ejecutar la suite completa `npm run test:e2e` en desktop y mobile.
- **[En Cursos, hacer clic en Editar/Eliminar dentro de una card clickeable podría disparar navegación]** → Mitigación: estructurar el `<Link>` solo sobre el bloque de contenido (hermano del contenedor de botones) en lugar de envolver los `<button>` dentro de un `<a>`, garantizando HTML válido y cero clicks accidentales.
- **[Descubribilidad de Calificaciones e Informe Final desde `/cursos`]** → Trade-off aceptado: se prioriza la simplicidad de la card (Opción 1) apoyándose en que `CursoHeader` muestra las 3 pestañas inmediatamente al entrar al curso.
