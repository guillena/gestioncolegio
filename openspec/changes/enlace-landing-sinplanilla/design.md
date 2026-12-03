# Design

## Context

Las vistas públicas `src/app/login/page.tsx` y `src/app/registro/page.tsx` comparten una tarjeta centrada con estilo Academic Clean (`#F8FAFC`, borde `#E2E8F0`, acento `#2563EB`). Ver [proposal.md](./proposal.md) para la motivación y alcance.

## Goals / Non-Goals

**Goals:**
- Incorporar un enlace `<a href="https://www.sinplanilla.com">` consistente y accesible en el pie de `/login` y `/registro`.
- Cubrir la verificación en Playwright (desktop `1440×900` y mobile `390×844`) sin depender de tráfico de red externo durante los tests.

**Non-Goals:**
- Cambios en el esquema de base de datos o migraciones Prisma (no aplica).
- Navegación externa real hacia `www.sinplanilla.com` dentro de Playwright (se valida visibilidad, rol accesible y atributo `href`).

## Decisions

- **Elemento `<a>` estándar en misma pestaña**: Se usa `<a href="https://www.sinplanilla.com">` con icono `ArrowLeft` de `lucide-react` y texto `"Volver a sinplanilla.com"` debajo del enlace de cambio entre login y registro. No se utiliza `target="_blank"` para ofrecer una navegación directa de retorno a la landing.
- **Impacto en base de datos**: Ninguno (sin cambios en `prisma/schema.prisma`, migraciones ni `prisma/seed.ts`).
- **Estrategia de pruebas E2E con Playwright**: Ampliar `e2e/auth.spec.ts` para verificar que el link accesible `"Volver a sinplanilla.com"` esté visible y tenga `href="https://www.sinplanilla.com"` tanto en `/login` como en `/registro` en ambos proyectos configurados (`desktop` y `mobile`).

## Risks / Trade-offs

- **Riesgo**: Tests E2E frágiles si navegan a un dominio externo → **Mitigación**: Validar el atributo `href` y visibilidad del enlace sin hacer clic hacia el dominio externo.
