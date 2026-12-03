# Proposal

## Why

Los usuarios que ingresan a las pantallas públicas de acceso (`/login` y `/registro`) necesitan un camino directo para volver o visitar la página institucional del producto en `https://www.sinplanilla.com`.

## What Changes

- Agregar un enlace visible **"Volver a sinplanilla.com"** apuntando a `https://www.sinplanilla.com` (en la misma pestaña) en la pantalla de inicio de sesión (`/login`).
- Replicar el mismo enlace en la pantalla de registro (`/registro`) para mantener consistencia visual y de navegación entre ambas vistas públicas.

### Out of Scope

- Cambios de branding o renombre de "Gestión Colegio" en el resto de la aplicación.
- Modificaciones en el flujo de autenticación, registro o en la landing page externa `www.sinplanilla.com`.

## Capabilities

### New Capabilities

- `enlace-landing`: Navegación directa desde las pantallas públicas de acceso (`/login` y `/registro`) hacia la landing page oficial `https://www.sinplanilla.com`.

### Modified Capabilities

*(Sin capacidades modificadas en `openspec/specs/`.)*

## Impact

- **Interfaz**: `src/app/login/page.tsx` y `src/app/registro/page.tsx`.
- **Pruebas E2E**: verificación en `e2e/auth.spec.ts` (viewports desktop `1440×900` y mobile `390×844`) de la visibilidad y el `href="https://www.sinplanilla.com"` del enlace en `/login` y `/registro`.
