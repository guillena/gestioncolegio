## ADDED Requirements

### Requirement: Navegación por ventana de 4 fechas con flechas laterales de paso 2 y control explícito en la grilla
En `/cursos/[cursoId]/asistencias`, cuando el cuatrimestre posea más de 4 fechas de cursada, el sistema SHALL presentar por defecto la ventana resumida de hasta 4 fechas hasta hoy junto con controles directos en la grilla para desplazarse de a **2 fechas** hacia fechas anteriores o siguientes, e incluir un botón con etiqueta de texto visible **`"Ver todas (N)"`** / **`"Ver 4 fechas"`** junto a la grilla, sin mostrar un ícono de ojo en la barra de herramientas superior.

#### Scenario: Columnas laterales con flechas y contador de fechas ocultas en desktop
- **WHEN** el docente abre `/cursos/[cursoId]/asistencias` en desktop sobre un cuatrimestre con más de 4 fechas en modo resumido
- **THEN** la tabla muestra antes de la primera fecha visible un control `◀` con la cantidad de fechas anteriores ocultas y después de la última fecha visible un control `▶` con la cantidad de fechas siguientes ocultas
- **AND** no se muestra ningún botón ícono de ojo en la barra de herramientas superior

#### Scenario: Desplazamiento de a 2 fechas hacia atrás y hacia adelante
- **WHEN** el docente hace clic en el control de fechas anteriores (`◀`) en desktop o mobile
- **THEN** la ventana visible retrocede **2 fechas** mostrando las 4 fechas correspondientes y actualizando los contadores de fechas anteriores y siguientes
- **AND** al hacer clic en el control de fechas siguientes (`▶`), la ventana avanza **2 fechas** (o hasta el borde disponible) y ofrece la acción **`"Ir a hoy"`** mientras no esté en la ventana inicial

#### Scenario: Alternar entre "Ver todas (N)" y "Ver 4 fechas" desde la barra de la grilla
- **WHEN** el docente hace clic en **`"Ver todas (N)"`** en la barra contextual de la grilla
- **THEN** se despliegan todas las fechas del cuatrimestre ocultando las columnas laterales de flechas, y el botón cambia su texto visible a **`"Ver 4 fechas"`** para regresar a la ventana resumida
