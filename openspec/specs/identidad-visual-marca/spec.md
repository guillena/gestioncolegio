# identidad-visual-marca Specification

## Purpose

Definir la identidad visual de Sin Planilla en la aplicación web, incluyendo el isotipo SVG transparente en acceso y navegación, el favicon, los metadatos de título, la paleta de colores del kit de marca y la preservación de la tipografía actual.

## Requirements

### Requirement: Isotipo SVG transparente y marca en acceso (login y registro)

La aplicación MUST mostrar en `/login` y `/registro` el isotipo vectorial de Sin Planilla sobre fondo transparente (sin caja de color detrás ni ícono genérico de birrete), acompañado del nombre **"Sin Planilla"** y el subtítulo **"Menos planilla. Más tiempo."**, preservando el enlace existente hacia `https://www.sinplanilla.com`.

#### Scenario: Visualización de identidad de marca en la pantalla de inicio de sesión
- **WHEN** un usuario abre `/login` en desktop o mobile
- **THEN** visualiza el isotipo SVG de Sin Planilla (con los tres trazos en `#0A58A8`, `#7CCB2B` y `#E53935` sobre fondo transparente), el nombre "Sin Planilla", el subtítulo "Menos planilla. Más tiempo." y el enlace "Volver a sinplanilla.com"

#### Scenario: Visualización de identidad de marca en la pantalla de registro
- **WHEN** un usuario abre `/registro` en desktop o mobile
- **THEN** visualiza el isotipo SVG de Sin Planilla, la referencia a la marca "Sin Planilla", el subtítulo "Menos planilla. Más tiempo." y el enlace "Volver a sinplanilla.com"

### Requirement: Isotipo y nombre en la cabecera del menú de navegación

La barra lateral y la barra superior móvil de la aplicación autenticada MUST mostrar el isotipo SVG transparente de Sin Planilla en su parte superior, adaptándose al estado expandido, colapsado y móvil.

#### Scenario: Sidebar expandido en desktop
- **WHEN** un usuario autenticado visualiza la aplicación en viewport desktop (`1440px`) con el menú expandido
- **THEN** la cabecera del menú muestra el isotipo SVG de Sin Planilla junto al texto "Sin Planilla" y el subtítulo "Menos planilla. Más tiempo."

#### Scenario: Sidebar colapsado en desktop
- **WHEN** un usuario autenticado colapsa el menú lateral en desktop
- **THEN** la cabecera del menú muestra únicamente el isotipo SVG de Sin Planilla centrado y oculta los textos sin desbordar el ancho del panel

#### Scenario: Barra superior en mobile
- **WHEN** un usuario autenticado visualiza la aplicación en viewport mobile (`390px`)
- **THEN** la barra superior muestra el isotipo SVG de Sin Planilla junto a "Sin Planilla" y el botón para abrir el menú lateral

### Requirement: Favicon y metadatos de la pestaña del navegador

La aplicación MUST exponer el isotipo de Sin Planilla como favicon y mostrar "Sin Planilla" en el título del documento HTML.

#### Scenario: Favicon disponible y título actualizado
- **WHEN** el navegador carga cualquier vista de la aplicación (incluyendo `/login` y `/cursos`)
- **THEN** el documento incluye un enlace de icono apuntando al favicon SVG de Sin Planilla con respuesta HTTP 200 y el título del documento contiene "Sin Planilla"

### Requirement: Paleta de colores del Kit de Marca conservando la tipografía actual

La interfaz web MUST aplicar la paleta oficial de Sin Planilla (`#0A58A8` principal, `#E9EEF4` fondo de aplicación, `#7CCB2B` apoyo/progreso con contraste legible y `#E53935` alerta/destructivo) sin reemplazar la tipografía actual (`Inter` con `tabular-nums` y `JetBrains Mono`).

#### Scenario: Fondo de aplicación y acción principal con colores del kit
- **WHEN** un usuario navega a `/login` o a las vistas principales autenticadas
- **THEN** el fondo general de la aplicación se renderiza con `#E9EEF4` (`rgb(233, 238, 244)`), los botones y enlaces principales usan `#0A58A8` (`rgb(10, 88, 168)`) y la fuente computada del cuerpo sigue siendo `Inter`

#### Scenario: Estados de aprobación y alertas con colores del kit
- **WHEN** se muestran indicadores de estado positivo (como "Aprobado") o acciones/alertas destructivas (como cerrar sesión o eliminar)
- **THEN** los estados positivos incorporan el verde del kit (`#7CCB2B`) en acento o superficie suave con texto oscuro legible, y las alertas o acciones destructivas utilizan el rojo del kit (`#E53935`) con contraste accesible
