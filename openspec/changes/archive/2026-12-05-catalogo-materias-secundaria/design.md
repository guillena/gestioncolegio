# Design

## Context

El modal compartido de creación y edición de cursos en `src/app/cursos/CursosClient.tsx` utiliza actualmente un `<input id="curso-materia">` simple para capturar `Curso.materia` (`String` en PostgreSQL). Ver [proposal.md](./proposal.md) para la motivación y [spec.md](./specs/catalogo-materias-secundaria/spec.md) para los requisitos.

## Goals / Non-Goals

**Goals:**
- Proveer una lista curada y reutilizable de las 24 materias más habituales del nivel secundario argentino en la capa de dominio.
- Implementar un combobox accesible y consistente en desktop y mobile (evitando las limitaciones visuales de `<datalist>` nativo en navegadores móviles).
- Mantener 100% compatibilidad hacia atrás con el modelo `Curso` en base de datos y con los tests existentes que usan `getByLabel("Materia *").fill(...)`.

**Non-Goals:**
- Tabla de materias en PostgreSQL o migraciones Prisma.
- Restringir `cursoSchema` a una enumeración cerrada.

## Decisions

### 1. Módulo de dominio puro (`src/lib/domain/materias-secundaria.ts`)
Se define `MATERIAS_SECUNDARIA_ARGENTINA: readonly string[]` ordenada alfabéticamente y una función pura `filtrarMateriasSecundaria(query: string): string[]` que normaliza texto con `.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()` para comparar sin distinguir tildes ni mayúsculas:
- Si `query` está vacío, devuelve todas las materias del catálogo.
- Si `query` tiene texto, devuelve las materias cuyo nombre normalizado incluya `query` normalizado.

### 2. Combobox accesible en lugar de `<datalist>` HTML nativo
**Alternativa descartada**: `<datalist>` nativo. En Android/iOS y WebKit móvil el desplegable nativo suele no mostrar todas las opciones, no filtra ignorando tildes y no es inspeccionable de forma uniforme en Playwright.

**Elección**: Combobox liviano sobre el mismo `<input id="curso-materia">` (conservando `<label htmlFor="curso-materia">Materia *</label>`):
- Botón lateral `aria-label="Mostrar materias sugeridas"` (icono `ChevronDown`) para abrir/cerrar todas las sugerencias en 1 clic.
- Al escribir en el input se abre el menú flotante (`role="listbox"`, `max-h-48 overflow-y-auto`) mostrando `filtrarMateriasSecundaria(materia)`.
- Si hay coincidencia exacta única con el valor ya escrito o `0` coincidencias, el panel flotante se oculta automáticamente para no tapar controles inferiores del modal mientras el usuario escribe una materia personalizada.
- Clic con `onMouseDown={(e) => e.preventDefault()}` en cada opción (`role="option"`) para seleccionar sin perder foco prematuramente, cerrando el listado tras elegir.
- Cierre automático al presionar `Escape` o al perder foco el contenedor.

### 3. Impacto en esquema de base de datos y migraciones
- **Esquema (`prisma/schema.prisma`)**: sin cambios (`Curso.materia` sigue siendo `String`).
- **Migraciones y `prisma/seed.ts`**: no requiere migración ni cambios en el seed.

### 4. Estrategia de pruebas (Vitest y Playwright)
- **Vitest (`src/lib/domain/__tests__/materias-secundaria.test.ts`)**: validar presencia de materias clave del secundario argentino, ordenamiento y filtrado insensible a mayúsculas y tildes (`"matematica"` → `"Matemática"`, `"fisicoquimica"` → `"Fisicoquímica"`).
- **Playwright (`e2e/materias-secundaria.spec.ts`)** en `desktop` (`1440×900`) y `mobile` (`390×844`):
  1. Abrir **Nuevo curso**, desplegar sugerencias, escribir sin tilde (`"biologia"`), elegir **Biología** de la lista y crear el curso.
  2. Editar el curso creado y escribir una materia personalizada fuera del catálogo (`"Taller de Robótica"`), verificando que se guarda y muestra correctamente.

## Risks / Trade-offs

- **Riesgo**: Que el menú desplegable tape el botón **Crear curso** en pantallas chicas o tests automatizados al usar `.fill("Geografía")` → **Mitigación**: Ocultar automáticamente la lista cuando el texto coincide exactamente con la única opción filtrada o cuando no hay coincidencias, limitar altura (`max-h-48`) y cerrar en `blur`/`Escape`.
