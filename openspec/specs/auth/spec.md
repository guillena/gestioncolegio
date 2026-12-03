# auth Specification

## Purpose

Protege todas las páginas, Server Actions y endpoints API (incluida la descarga del Informe Final en PDF) detrás de un inicio de sesión para la cuenta única `admin` configurada por variables de entorno, mediante cookies `HttpOnly` firmadas con HMAC-SHA256.

## Requirements

### Requirement: Protección de páginas y endpoints API sin sesión
El sistema SHALL redirigir a `/login` cualquier solicitud de página protegida que no cuente con una cookie de sesión válida y SHALL responder con código HTTP `401` a cualquier solicitud sin sesión hacia endpoints `/api/**` (excepto `/api/auth/login` y `/api/auth/logout`).

#### Scenario: Redirección a login al acceder a una página protegida sin sesión
- **WHEN** un visitante sin sesión accede a `/` o `/cursos`
- **THEN** el sistema lo redirige automáticamente a `/login`

#### Scenario: Bloqueo con HTTP 401 al solicitar un PDF sin sesión
- **WHEN** una solicitud sin cookie de sesión intenta acceder a `/api/cursos/<id>/informe-final/pdf`
- **THEN** el sistema responde con estado HTTP `401` sin entregar el archivo PDF

### Requirement: Inicio de sesión con credenciales de administrador
El sistema SHALL validar las credenciales ingresadas en `/login` contra `ADMIN_USERNAME` y `ADMIN_PASSWORD` del entorno; ante credenciales válidas SHALL emitir una cookie de sesión `HttpOnly` firmada con HMAC-SHA256 y redirigir a `/`, y ante credenciales inválidas SHALL rechazar el ingreso mostrando un mensaje de error.

#### Scenario: Inicio de sesión exitoso con cuenta admin
- **WHEN** el usuario ingresa usuario y contraseña válidos en `/login` y envía el formulario
- **THEN** el sistema emite la cookie de sesión `HttpOnly` y redirige al inicio de la aplicación permitiendo navegar por cursos, ausencias, calificaciones e informes

#### Scenario: Rechazo ante credenciales incorrectas
- **WHEN** el usuario ingresa una contraseña incorrecta en `/login`
- **THEN** el sistema rechaza el acceso con estado `401` y muestra un mensaje indicando credenciales inválidas sin emitir cookie

### Requirement: Cierre de sesión y protección de Server Actions
El sistema SHALL proveer un botón **Cerrar sesión** en la navegación principal que invalide/elimine la cookie de sesión y redirija a `/login`, y SHALL verificar la sesión válida antes de ejecutar cualquier Server Action de mutación.

#### Scenario: Cierre de sesión exitoso
- **WHEN** el usuario autenticado presiona **Cerrar sesión**
- **THEN** el sistema elimina la cookie de sesión, redirige a `/login` y bloquea el acceso posterior a `/cursos` hasta volver a iniciar sesión
