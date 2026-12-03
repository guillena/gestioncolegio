# Design

## Context

Ver [proposal.md](./proposal.md) para la motivación y el alcance. Actualmente la aplicación usa Next.js 15 App Router con Tailwind CSS v4 (`@import "tailwindcss";` en `src/app/globals.css`), fuentes `Inter` y `JetBrains Mono` en `src/app/layout.tsx`, y colores hex hardcodeados (`#2563EB`, `#1D4ED8`, `#F8FAFC`) repartidos en más de 100 clases arbitrarias en `src/`. No existe `public/` ni archivos de favicon en `src/app/`. Además, el cambio reciente `enlace-landing-sinplanilla` incorporó el enlace `Volver a sinplanilla.com` en `/login` y `/registro`, que debe mantenerse intacto.

## Goals / Non-Goals

**Goals:**
- Contar con una única representación vectorial limpia del isotipo de Sin Planilla (fondo transparente, 3 barras diagonales redondeadas en `#0A58A8`, `#7CCB2B` y `#E53935`) reutilizable tanto en UI React como en el favicon.
- Centralizar los colores de marca en tokens `@theme` de Tailwind v4 dentro de `src/app/globals.css` y migrar las referencias hardcodeadas de la UI web para evitar inconsistencias.
- Mantener legibilidad y contraste WCAG AA al incorporar `#7CCB2B` y `#E53935` en badges, alertas y botones.
- Mantener sin cambios las fuentes `Inter` y `JetBrains Mono`.

**Non-Goals:**
- No se agregan dependencias de procesamiento de imágenes ni librerías de íconos adicionales.
- No se modifica el generador de PDF (`src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts`).
- No se realizan cambios en el esquema de base de datos ni en endpoints API.

## Decisions

### 1. Vectorización del isotipo en SVG transparente (`BrandLogo.tsx` + `src/app/icon.svg`)
- **Decisión**: Recrear el isotipo geométrico de las 3 barras diagonales redondeadas en SVG puro con `viewBox` cuadrado y fondo transparente:
  - Barra superior azul `#0A58A8`
  - Barra intermedia verde `#7CCB2B`
  - Barra inferior roja `#E53935`
  Exponerlo mediante `src/components/BrandLogo.tsx` (props `size` / `className` / `showText` opcional) y replicar el mismo SVG en `src/app/icon.svg` para que Next.js App Router lo sirva automáticamente como favicon.
- **Alternativa considerada**: Recortar el isotipo del JPEG del manual y quitar el fondo a PNG. Se descartó por pérdida de nitidez al escalar entre 16px (favicon), 32px (sidebar colapsado) y 56px (login), y por artefactos de compresión JPEG.

### 2. Tokens de color en Tailwind v4 (`@theme` en `src/app/globals.css`)
- **Decisión**: Declarar en `src/app/globals.css` un bloque `@theme` con tokens semánticos mapeados a la paleta del kit:
  - `--color-brand-primary: #0A58A8;`
  - `--color-brand-primary-hover: #084685;`
  - `--color-brand-primary-soft: #E6F0FA;` (para estado activo del menú e ítems seleccionados, reemplazando `bg-blue-50`)
  - `--color-brand-bg: #E9EEF4;` (fondo de aplicación, reemplazando `#F8FAFC`)
  - `--color-brand-support: #7CCB2B;`
  - `--color-brand-support-soft: #ECF9DF;` y `--color-brand-support-text: #2F5D0A;` (contraste accesible sobre fondo suave para badges como "Aprobado")
  - `--color-brand-alert: #E53935;`
  - `--color-brand-alert-hover: #C62828;`
  - `--color-brand-alert-soft: #FDECEC;` y `--color-brand-alert-text: #991B1B;`
  Actualizar también `:root` (`--bg-app: #e9eef4;`, `--color-primary: #0a58a8;`, `--color-primary-hover: #084685;`) y reemplazar en los componentes las clases arbitrarias `bg-[#2563EB]`, `text-[#2563EB]`, `hover:bg-[#1D4ED8]`, `focus:border-[#2563EB]`, `bg-[#F8FAFC]`, `bg-blue-50` y los rojos destructivos por las utilidades generadas por `@theme` (`bg-brand-primary`, `bg-brand-bg`, `bg-brand-alert`, etc.).
- **Alternativa considerada**: Buscar y reemplazar solo los hex literales sin `@theme`. Se descartó porque deja dispersos valores mágicos y desaprovecha Tailwind v4.

### 3. Tratamiento de marca en `/login`, `/registro` y `AppShell.tsx`
- **Decisión**:
  - En `/login` y `/registro`: mostrar `<BrandLogo />` centrado (aprox. `h-14 w-14`), título **"Sin Planilla"** y subtítulo **"Menos planilla. Más tiempo."** (en `/registro` mantener el título contextual de la acción "Crear cuenta" o subtítulo claro sin perder la marca), manteniendo intacto el enlace `Volver a sinplanilla.com`.
  - En `AppShell.tsx`:
    - Desktop expandido: isotipo (`h-9 w-9`) + `"Sin Planilla"` + `"Menos planilla. Más tiempo."`.
    - Desktop colapsado: solo isotipo centrado con `title="Sin Planilla"`.
    - Mobile topbar: isotipo (`h-8 w-8`) + `"Sin Planilla"`.
  - En `layout.tsx`: `title: "Sin Planilla — Menos planilla. Más tiempo."` manteniendo `Inter` y `JetBrains Mono`.

### 4. Impacto en esquema de base de datos y migraciones
- **Ninguno**: Este cambio es exclusivamente de presentación (frontend/assets/CSS). No modifica `prisma/schema.prisma`, no requiere migraciones ni cambios en `prisma/seed.ts`.

### 5. Estrategia de pruebas E2E con Playwright
- Agregar una suite (por ejemplo `e2e/identidad-visual.spec.ts`) o extender las verificaciones existentes cubriendo ambos viewports configurados en Playwright (`desktop` 1440px y `mobile` 390px):
  - En `/login` y `/registro`: presencia del isotipo SVG (`data-testid="brand-logo"`), texto `"Sin Planilla"`, subtítulo `"Menos planilla. Más tiempo."`, ausencia de regresión del enlace `"Volver a sinplanilla.com"`, fondo `rgb(233, 238, 244)` (`#E9EEF4`), botón principal `rgb(10, 88, 168)` (`#0A58A8`) y fuente `Inter`.
  - En `<head>`: presencia de `<link rel="icon">` con respuesta HTTP 200 y `document.title` conteniendo `"Sin Planilla"`.
  - En vistas autenticadas (`/cursos`): cabecera del menú con isotipo y nombre en desktop expandido, comportamiento al colapsar el sidebar en desktop (solo isotipo visible, texto oculto) y barra superior visible en mobile `390px`.
- Ejecutar además `e2e/auth.spec.ts` y la suite completa para confirmar cero regresiones.

## Risks / Trade-offs

- **[Contraste del verde `#7CCB2B` sobre blanco]** → `#7CCB2B` tiene contraste insuficiente para texto pequeño sobre fondo blanco. Mitigación: usarlo únicamente en el isotipo, bordes/indicadores gráficos y superficies suaves (`#ECF9DF`) combinadas con texto oscuro (`#2F5D0A`).
- **[Apariciones dispersas de `#2563EB` / `#F8FAFC` en vistas secundarias]** → Si queda algún hex sin migrar se percibirá inconsistencia visual. Mitigación: realizar una búsqueda exhaustiva en `src/` al finalizar la migración para verificar cero ocurrencias residuales de `#2563EB`, `#1D4ED8` y `#F8FAFC` (fuera de comentarios o PDF).
- **[Tests E2E existentes que busquen texto anterior]** → Ningún test en `e2e/` referencia `"Gestión Colegio"` actualmente, pero sí interactúan con botones de login y sidebar. Mitigación: preservar todos los `aria-label`, `data-testid` y roles accesibles existentes.
