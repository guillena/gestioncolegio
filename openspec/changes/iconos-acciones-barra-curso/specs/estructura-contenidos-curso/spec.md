# estructura-contenidos-curso Spec Delta

## MODIFIED Requirements

### Requirement: Modal de consulta de estructura de contenidos en Calificaciones
La vista de **Calificaciones** SHALL incluir en su barra superior un botón de **solo icono** con nombre accesible **"Ver estructura"** y tooltip visual `"Ver estructura"` al posarse encima o recibir foco, que abra un modal de solo consulta para inspeccionar la estructura pedagógica del curso sin abandonar la grilla de notas. El modal MUST poder cerrarse mediante botón de cierre, tecla `Escape` o clic fuera del contenido, y SHALL NO incluir controles de creación, edición ni eliminación de contenidos.

#### Scenario: Apertura y cierre del modal de estructura desde Calificaciones
- **WHEN** el docente se encuentra en `/cursos/[cursoId]/calificaciones`, posa el cursor sobre el botón icono **"Ver estructura"** y hace clic en él
- **THEN** visualiza el tooltip `"Ver estructura"` sobre el icono y al pulsarlo se abre el modal con el título **"Estructura de contenidos"** mostrando la jerarquía del curso en modo de solo consulta
- **AND** no se renderizan botones de editar ni eliminar dentro del árbol
- **AND** al cerrar el modal, el docente regresa a la grilla de Calificaciones sin perder el estado actual
