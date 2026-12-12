# contents-and-grading Spec Delta

## ADDED Requirements

### Requirement: Control Mostrar u Ocultar promedio como icono con tooltip en Calificaciones
En `/cursos/[cursoId]/calificaciones`, la opción de la barra superior para mostrar u ocultar la columna `Promedio` SHALL representarse como un botón compacto de solo icono sin etiqueta de texto visible interna, exhibiendo al posar el cursor o recibir foco un tooltip dinámico con `"Mostrar promedio"` cuando está oculta u `"Ocultar promedio"` cuando está visible.

#### Scenario: Visualización de solo icono y tooltip dinámico en el toggle de Promedio
- **WHEN** el docente abre `/cursos/[cursoId]/calificaciones`, posa el cursor sobre el icono de promedio, hace clic para mostrar la columna `Promedio` y vuelve a posar el cursor sobre el icono
- **THEN** el botón se muestra siempre solo con su icono sin texto visible interno, exhibe primero el tooltip `"Mostrar promedio"`, despliega la columna `Promedio` al hacer clic y actualiza su tooltip a `"Ocultar promedio"`
