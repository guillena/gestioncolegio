# Spec Delta: cuentas-multicolegio

## MODIFIED Requirements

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
