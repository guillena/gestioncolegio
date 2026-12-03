# Proposal

## Why

La aplicación ya cuenta con su enlace hacia la landing `sinplanilla.com`, pero su interfaz todavía usa el nombre provisional "Gestión Colegio", un ícono genérico (`GraduationCap`), una paleta de colores anterior y carece de favicon. Adoptar el Kit de Marca de **Sin Planilla** unifica la identidad visual del producto en el acceso, la navegación, la pestaña del navegador y los estados de la interfaz.

## What Changes

- **Isotipo vectorial SVG transparente**: Crear el isotipo de Sin Planilla (tres barras diagonales redondeadas en `#0A58A8`, `#7CCB2B` y `#E53935`, sin fondo) como componente React reutilizable y asset vectorial.
- **Branding en acceso y navegación**:
  - En `/login` y `/registro`, reemplazar el ícono genérico por el isotipo de Sin Planilla, mostrar el nombre **"Sin Planilla"** y el subtítulo **"Menos planilla. Más tiempo."** (preservando el enlace a `https://www.sinplanilla.com`).
  - En la parte superior del menú (`AppShell.tsx`), mostrar el isotipo junto al nombre y subtítulo en desktop expandido, solo el isotipo en sidebar colapsado y el isotipo con nombre en la barra mobile/tablet.
- **Favicon y metadatos**: Agregar `src/app/icon.svg` con el isotipo limpio sobre fondo transparente y actualizar el `<title>` en `src/app/layout.tsx` a **"Sin Planilla"**.
- **Paleta de colores con Tailwind v4**: Definir tokens semánticos mediante `@theme` en `src/app/globals.css` aplicando los 4 colores del kit (`#0A58A8` principal + hover `#084685`, `#E9EEF4` fondo de aplicación, `#7CCB2B` apoyo/progreso con texto de contraste accesible y `#E53935` alerta/destructivo/bajo desempeño) y migrar los valores hex hardcodeados de la UI web.

## Out of Scope

- **Tipografía**: No se modifica la fuente actual (`Inter` con `tabular-nums` y `JetBrains Mono`); no se incorpora *Montserrat*.
- **PDF de informe final**: No se altera el diseño ni los colores de la planilla oficial exportada por `/api/cursos/[cursoId]/informe-final/pdf`.
- **Base de datos y APIs**: Sin cambios en `prisma/schema.prisma`, migraciones, seed ni contratos de backend.
- **Íconos de sistema**: No se rediseña el set completo de íconos Lucide; solo el isotipo de marca y el favicon.

## Capabilities

### New Capabilities

- `identidad-visual-marca`: Identidad visual de Sin Planilla en la aplicación web: isotipo SVG transparente en login, registro y cabecera del menú (expandido, colapsado y mobile), favicon en pestaña, metadatos de título y tokens de paleta de colores en Tailwind v4 conservando la tipografía actual.

### Modified Capabilities

<!-- Sin capacidades existentes en openspec/specs/ para modificar. -->

## Impact

- **Estilos globales**: `src/app/globals.css` (tokens `@theme` de Tailwind v4 y variables base).
- **Layout y favicon**: `src/app/layout.tsx`, `src/app/icon.svg`.
- **Componentes y páginas UI**: Nuevo componente `src/components/BrandLogo.tsx`, `src/components/AppShell.tsx`, `src/components/StatusBadge.tsx`, `src/app/login/page.tsx`, `src/app/registro/page.tsx` y páginas cliente que referencian `#2563EB`, `#1D4ED8`, `#F8FAFC` y colores de estado.
- **Pruebas**: Nuevo/actualizado test E2E en Playwright verificando logo, nombre, subtítulo, favicon y paleta en desktop (`1440px`) y mobile (`390px`).
