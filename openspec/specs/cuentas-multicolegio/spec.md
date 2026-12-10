# cuentas-multicolegio Specification

## Purpose

Proveer gestión multiusuario con aislamiento completo de datos por cuenta, permitiendo registro público con aprovisionamiento automático de colegio y ciclo lectivo inicial, autenticación persistida en base de datos y edición del propio perfil (nombre, login y contraseña).

## Requirements

### Requirement: Registro público con aprovisionamiento inicial de colegio y ciclo lectivo

El sistema SHALL permitir el registro público de nuevas cuentas desde `/registro` (accesible desde `/login`) solicitando nombre, apellido, usuario (login), contraseña y nombre del colegio. Al completarse el registro de manera válida, el sistema MUST crear en una operación atómica la cuenta del usuario (con nombre completo compuesto por nombre y apellido), su primer colegio, el ciclo lectivo del año actual y un docente con ese nombre y apellido, e iniciar sesión automáticamente.

#### Scenario: Registro exitoso crea cuenta, colegio y ciclo lectivo inicial
- **WHEN** un visitante accede a `/registro`, completa nombre, apellido, un login disponible, una contraseña válida y el nombre de su colegio, y envía el formulario
- **THEN** el sistema crea la cuenta, crea automáticamente ese colegio, el ciclo lectivo del año calendario actual y un docente asociado con ese nombre y apellido, establece la sesión autenticada y redirige al usuario a la plataforma

#### Scenario: Registro rechazado por login duplicado
- **WHEN** un visitante intenta registrarse utilizando un login que ya pertenece a otro usuario (sin distinguir mayúsculas o espacios en los extremos)
- **THEN** el sistema rechaza el registro, muestra un mensaje claro indicando que el usuario ya existe y no crea ningún colegio, ciclo lectivo ni docente

#### Scenario: Registro rechazado por campos obligatorios faltantes o contraseña inválida
- **WHEN** un visitante envía el formulario de registro sin nombre, apellido, login, nombre de colegio o con una contraseña menor a 6 caracteres
- **THEN** el sistema rechaza la solicitud con un mensaje de validación específico y mantiene al visitante en `/registro`

### Requirement: Autenticación multiusuario en base de datos y continuidad de la cuenta admin

El sistema SHALL autenticar usuarios contra las cuentas persistidas en base de datos validando la contraseña hasheada, emitiendo una sesión firmada que identifique de forma inequívoca al usuario autenticado. Los datos previos a la migración MUST quedar asociados a la cuenta `admin` migrada para garantizar continuidad operativa.

#### Scenario: Inicio de sesión válido con cuenta registrada
- **WHEN** un usuario registrado ingresa su login y contraseña correctos en `/login`
- **THEN** el sistema crea la sesión firmada para esa cuenta y redirige a la aplicación con acceso a sus propios datos

#### Scenario: Rechazo de credenciales inválidas
- **WHEN** un visitante ingresa un login inexistente o una contraseña incorrecta en `/login`
- **THEN** el sistema responde con error de autenticación sin revelar si el usuario existe y mantiene el acceso bloqueado

#### Scenario: Continuidad de datos existentes para la cuenta admin
- **WHEN** se aplica la migración sobre una base de datos con colegios, ciclos y cursos previos y el administrador inicia sesión con la cuenta `admin`
- **THEN** el usuario `admin` visualiza y opera normalmente sobre todos los datos preexistentes

### Requirement: Aislamiento estricto de datos por cuenta

El sistema SHALL aislar todos los colegios, ciclos lectivos, docentes, cursos, horarios, alumnos, ausencias, unidades, NAPs, contenidos, calificaciones e informes finales por propietario de cuenta. Ningún usuario autenticado MUST poder listar, consultar, modificar, eliminar ni descargar PDFs de recursos pertenecientes a otra cuenta.

#### Scenario: Dos cuentas distintas no ven datos entre sí
- **WHEN** el usuario A crea colegios, ciclos, docentes y cursos y luego el usuario B inicia sesión en otra cuenta
- **THEN** el usuario B solo visualiza su propio colegio, ciclo y registros, sin ver ningún dato del usuario A en listados ni formularios

#### Scenario: Bloqueo de acceso directo por URL o API a un curso ajeno
- **WHEN** el usuario B intenta acceder directamente por URL a `/cursos/[cursoId]` (o sus subvistas) o solicitar `GET /api/cursos/[cursoId]/informe-final/pdf` usando el identificador de un curso perteneciente al usuario A
- **THEN** el sistema deniega el acceso (404/403) y no expone ni descarga información del usuario A

#### Scenario: Unicidad independiente por usuario en colegios y ciclos lectivos
- **WHEN** el usuario A y el usuario B tienen ambos un colegio con el mismo nombre o un ciclo lectivo del mismo año calendario
- **THEN** el sistema permite ambas creaciones sin conflicto de unicidad entre cuentas distintas

### Requirement: Gestión de perfil propio (nombre, login y contraseña)

El sistema SHALL proveer una pantalla **Mi cuenta** (`/cuenta`), accesible desde la navegación principal en desktop y mobile, donde el usuario autenticado pueda actualizar su nombre, su login y su contraseña.

#### Scenario: Actualización de nombre y login propio
- **WHEN** un usuario autenticado modifica su nombre y cambia su login por uno disponible en `/cuenta` y guarda los cambios
- **THEN** el sistema persiste los cambios, renueva la sesión activa con el nuevo login y permite volver a iniciar sesión utilizando el nuevo login

#### Scenario: Rechazo de cambio de login a uno ya ocupado
- **WHEN** un usuario autenticado intenta cambiar su login en `/cuenta` por el login de otro usuario existente
- **THEN** el sistema rechaza la actualización con un error claro y conserva el login anterior

#### Scenario: Cambio de contraseña con verificación de clave actual
- **WHEN** un usuario autenticado ingresa su contraseña actual correcta, una nueva contraseña válida y su confirmación en `/cuenta`
- **THEN** el sistema actualiza el hash de la contraseña, invalida la clave anterior y permite iniciar sesión únicamente con la nueva contraseña

#### Scenario: Rechazo de cambio de contraseña con clave actual incorrecta
- **WHEN** un usuario autenticado intenta cambiar su contraseña ingresando una contraseña actual incorrecta
- **THEN** el sistema rechaza la operación y mantiene sin cambios la contraseña vigente
