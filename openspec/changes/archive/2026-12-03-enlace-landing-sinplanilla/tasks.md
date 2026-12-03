# Tasks

## 1. Enlace a Landing en Login y Registro

- [x] 1.1 Agregar el enlace **"Volver a sinplanilla.com"** (`href="https://www.sinplanilla.com"`, misma pestaña) en `src/app/login/page.tsx` y `src/app/registro/page.tsx` manteniendo el diseño responsive; verificar con `npm run build` sin errores.

## 2. Verificación E2E (Playwright)

- [x] 2.1 Ampliar `e2e/auth.spec.ts` para comprobar visibilidad y atributo `href="https://www.sinplanilla.com"` del enlace **"Volver a sinplanilla.com"** en `/login` y `/registro`, ejecutando `npx playwright test e2e/auth.spec.ts` en viewports desktop (`1440×900`) y mobile (`390×844`).
