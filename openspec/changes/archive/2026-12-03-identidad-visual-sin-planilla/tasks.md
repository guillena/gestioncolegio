# Tasks

## 1. Isotipo SVG transparente, favicon y metadatos

- [x] 1.1 Crear `src/components/BrandLogo.tsx` con el isotipo vectorial SVG transparente de Sin Planilla (tres barras diagonales redondeadas en `#0A58A8`, `#7CCB2B` y `#E53935`, `data-testid="brand-logo"`) y verificar que compila sin errores de TypeScript (`npx tsc --noEmit`).
- [x] 1.2 Crear `src/app/icon.svg` con el mismo isotipo vectorial sobre fondo transparente y actualizar `metadata.title` en `src/app/layout.tsx` a `"Sin Planilla — Menos planilla. Más tiempo."` manteniendo sin cambios `Inter` y `JetBrains Mono`; verificar con `npm run build` que el favicon se genera correctamente.

## 2. Tokens de paleta en Tailwind v4 y migración de colores en la UI

- [x] 2.1 Definir los tokens `@theme` de Tailwind v4 (`brand-primary`, `brand-primary-hover`, `brand-primary-soft`, `brand-bg`, `brand-support`, `brand-support-soft`, `brand-support-text`, `brand-alert`, `brand-alert-hover`, `brand-alert-soft`, `brand-alert-text`) y actualizar `:root` en `src/app/globals.css`; verificar que el build CSS con Tailwind v4 compila sin warnings.
- [x] 2.2 Migrar las clases de colores hardcodeadas (`#2563EB`, `#1D4ED8`, `#F8FAFC`, `bg-blue-50`, estados de aprobación en `src/components/StatusBadge.tsx` y botones/alertas destructivas) en `src/` hacia los nuevos tokens del kit sin alterar el PDF en `src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts`; verificar mediante búsqueda en `src/` que no queden ocurrencias residuales de `#2563EB`, `#1D4ED8` ni `#F8FAFC`.

## 3. Branding en login, registro y cabecera del menú

- [x] 3.1 Actualizar `src/app/login/page.tsx` y `src/app/registro/page.tsx` para mostrar `<BrandLogo />`, el nombre `"Sin Planilla"`, el subtítulo `"Menos planilla. Más tiempo."` y los nuevos tokens de paleta preservando el enlace `"Volver a sinplanilla.com"`; verificar con `npx playwright test e2e/auth.spec.ts` en desktop y mobile.
- [x] 3.2 Actualizar `src/components/AppShell.tsx` para mostrar `<BrandLogo />` junto a `"Sin Planilla"` y `"Menos planilla. Más tiempo."` en desktop expandido, solo el isotipo centrado en sidebar colapsado y `<BrandLogo />` + `"Sin Planilla"` en la barra superior mobile/tablet; verificar que el toggle de colapsar/ampliar y el drawer móvil funcionen sin desbordes.

## 4. Verificación E2E integral (desktop 1440px y mobile 390px)

- [x] 4.1 Agregar `e2e/identidad-visual.spec.ts` cubriendo en ambos viewports (`desktop` 1440px y `mobile` 390px): isotipo SVG y textos de marca en `/login`, `/registro` y cabecera del menú (incluyendo estado colapsado en desktop), `<link rel="icon">` con HTTP 200 y `<title>` con `"Sin Planilla"`, colores computados de fondo (`#E9EEF4`) y botón principal (`#0A58A8`), y preservación de la fuente `Inter`; verificar que `npx playwright test e2e/identidad-visual.spec.ts` pasa en verde.
- [x] 4.2 Ejecutar `npm run build`, `npm test` y la suite completa `npm run test:e2e` para confirmar cero regresiones en todo el proyecto.
