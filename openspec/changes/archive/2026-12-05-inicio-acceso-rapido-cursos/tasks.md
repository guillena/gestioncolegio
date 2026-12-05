# Tasks

## 1. Pantalla de Inicio operativa con datos reales

- [x] 1.1 Crear `src/app/InicioClient.tsx` con: cabecera de fecha local, selector de ciclo lectivo (por defecto el más reciente) y filtro opcional de colegio; sección `"Clases de hoy"` ordenada por hora de inicio (oculta si no hay clases hoy) y sección `"Tus cursos"` con accesos en 1 clic a `Ausencias`, `Calificaciones` e `Informe` sin botones CRUD; estado vacío con enlace a `/cursos` cuando el usuario no tiene cursos; verificar compilación (`npx tsc --noEmit`).
- [x] 1.2 Actualizar `src/app/page.tsx` como Server Component `force-dynamic` autenticado (`requirePageSession`) que carga `listarCursos`, `listarInstituciones` y `listarCiclosLectivos` y renderiza `<InicioClient />`; verificar que compila sin errores (`npx tsc --noEmit`).

## 2. Pruebas E2E (desktop 1440px y mobile 390px) y verificación integral

- [x] 2.1 Agregar `e2e/inicio-acceso-rapido.spec.ts` cubriendo en `desktop` (1440px) y `mobile` (390px): visualización de `"Clases de hoy"` un martes con horario `15:15–17:15` (usando reloj fijo de Playwright) y ocultamiento un domingo, filtrado por ciclo lectivo y colegio, navegación en 1 clic a `/cursos/[id]/ausencias`, `/cursos/[id]/calificaciones` y `/cursos/[id]/informe-final`, y ausencia de botones CRUD en `/`; verificar con `npx playwright test e2e/inicio-acceso-rapido.spec.ts`.
- [x] 2.2 Ejecutar `npm run build`, `npm test` y `npm run test:e2e` para confirmar cero regresiones en todo el proyecto.
