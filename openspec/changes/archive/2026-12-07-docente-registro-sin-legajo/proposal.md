# Proposal

## Why

El sistema está orientado a docentes que gestionan sus propios cursos, por lo que no administran un número de legajo institucional ni esperan tener que cargarlo manualmente. Además, al registrarse por primera vez, el docente ya ingresa su nombre y apellido, por lo que obligarlo a volver a cargarse en la sección **Docentes** antes de crear su primer curso agrega fricción innecesaria.

## What Changes

- **Registro con nombre y apellido separados + alta automática de docente:** En `/registro`, reemplazar el campo único `"Nombre completo"` por los campos obligatorios **Nombre** y **Apellido**. Al completar el registro, la transacción atómica creará el `Usuario` (con `nombre = "${nombre} ${apellido}"`), la institución inicial, el ciclo lectivo actual y un registro `Docente` asociado al usuario con ese `nombre` y `apellido`.
- **Eliminación del campo y columna `legajo` (**BREAKING** a nivel de esquema):** Quitar `legajo` del modelo `Docente` en Prisma (con su migración SQL), de las validaciones, acciones, servicios, semillas y del modal de alta/edición en `/docentes`.
- **Preselección del docente único al crear un curso:** Al abrir el modal **Nuevo curso** en `/cursos`, si el usuario tiene exactamente un docente cargado, preseleccionarlo automáticamente en el selector `"Docente"`.

### Out of Scope

- Modificar el formulario de perfil en `/cuenta` para separar `Usuario.nombre` en nombre y apellido o sincronizar ediciones posteriores con `Docente`.
- Migrar o generar docentes retroactivamente para cuentas ya registradas que no tengan docente creado.
- Agregar nuevos campos institucionales al perfil del docente (DNI, teléfono, etc.).

## Capabilities

### New Capabilities

_(Ninguna)_

### Modified Capabilities

- `cuentas-multicolegio`: Solicitar `nombre` y `apellido` por separado en `/registro` y crear automáticamente el `Docente` inicial en la misma transacción de registro.
- `institutions-and-cycles`: Eliminar `legajo` del alta/edición de docentes y preseleccionar al docente único en el modal de creación de cursos.
- `academic-structure`: Actualizar el requerimiento de gestión de docentes eliminando la referencia a `legajo`.

## Impact

- **Base de datos y semillas:** `prisma/schema.prisma`, nueva migración para eliminar la columna `legajo` de `Docente`, y `prisma/seed.ts`.
- **Backend y validación:** `src/lib/validations/schemas.ts`, `src/lib/services/accounts.ts`, `src/lib/services/institutions-and-cycles.ts`, `src/app/api/auth/register/route.ts`, `src/app/actions.ts`.
- **Frontend:** `src/app/registro/page.tsx`, `src/app/docentes/DocentesClient.tsx`, `src/app/cursos/CursosClient.tsx`.
- **Tests:** Tests de integración/servicio (`accounts-and-isolation.test.ts`, `institutions-and-cycles.test.ts`) y suites E2E (`auth.spec.ts`, `multi-tenant.spec.ts`, `institutions-and-cycles.spec.ts`).
