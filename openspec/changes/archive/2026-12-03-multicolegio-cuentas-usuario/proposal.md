# Proposal

## Why

Actualmente la plataforma opera con un único usuario administrador configurado por variables de entorno y todos los datos académicos son globales. Para que distintos colegios o docentes puedan utilizar el sistema de manera independiente y segura, es necesario transformarlo en una plataforma multiusuario donde cada cuenta cuente con su propio espacio completamente aislado.

## What Changes

- **BREAKING**: Migrar la autenticación de credenciales únicas en variables de entorno a cuentas persistidas en PostgreSQL (modelo `Usuario` con contraseña hasheada mediante `scrypt`), migrando la cuenta `admin` existente como propietaria de los datos actuales para evitar pérdida de información.
- Incorporar registro público de usuarios (`/registro`, enlazado desde `/login`) solicitando nombre, usuario (login), contraseña y nombre del colegio.
- Crear automáticamente al completar el registro el colegio inicial (`Institucion`) con el nombre indicado y el ciclo lectivo del año en curso (`CicloLectivo` con fechas estándar de C1 y C2 editables), iniciando sesión de forma automática.
- Aislar completamente los datos por cuenta (`usuarioId` en `Institucion`, `CicloLectivo` y `Docente`, más aislamiento transitivo en `Curso` y sus entidades hijas), validando pertenencia en todas las vistas, Server Actions y endpoints API (incluida la descarga del PDF del Informe Final).
- Conservar toda la funcionalidad actual dentro de cada cuenta aislada (incluyendo la gestión de colegios en `/colegios`).
- Agregar la vista **Mi cuenta** (`/cuenta`) en el menú de navegación para que el usuario edite su nombre, su login (validando unicidad y renovando la sesión) y su contraseña (verificando la contraseña actual).

### Out of Scope

- Múltiples usuarios compartiendo el mismo colegio o gestión de roles/permisos internos por institución.
- Verificación de correo electrónico o recuperación de contraseña por email.
- Códigos de invitación o panel de superadministración sobre otras cuentas.
- Planes, suscripciones o límites de consumo por cuenta.

## Capabilities

### New Capabilities

- `cuentas-multicolegio`: Registro público con aprovisionamiento automático de colegio y ciclo lectivo inicial, autenticación multiusuario persistida en base de datos, aislamiento estricto de datos por usuario en toda la plataforma y gestión de perfil propio (nombre, login y contraseña).

### Modified Capabilities

*(Sin capacidades modificadas en `openspec/specs/`.)*

## Impact

- **Base de datos**: `prisma/schema.prisma`, nueva migración SQL y `prisma/seed.ts` (modelo `Usuario`, relaciones `usuarioId` y restricciones `@@unique` por usuario).
- **Autenticación y sesión**: `src/lib/auth.ts`, `src/lib/auth-server.ts`, `src/middleware.ts` y rutas `src/app/api/auth/**`.
- **Servicios, acciones y endpoints**: `src/lib/services/**`, `src/app/actions.ts` y `src/app/api/cursos/[cursoId]/informe-final/pdf/route.ts`.
- **Interfaz**: `/login`, nueva ruta `/registro`, nueva ruta `/cuenta` y actualización de `src/components/AppShell.tsx`.
- **Pruebas**: suites de Vitest y Playwright (desktop y mobile) cubriendo registro, aislamiento entre cuentas y edición de perfil.
