# attendance-tracking Spec Delta

## ADDED Requirements

### Requirement: Acciones de barra superior en Asistencias como iconos con tooltip descriptivo
En `/cursos/[cursoId]/asistencias`, las opciones de la barra superior para ver todas las fechas (o volver a las últimas 4), gestionar días sin clase, importar alumnos, agregar alumno y descargar PDF SHALL mostrarse como controles compactos de solo icono sin etiqueta de texto visible interna, desplegando un tooltip visual con su descripción al posar el cursor o recibir foco.

#### Scenario: Visualización de solo icono y aparición de tooltip al posarse encima en Asistencias
- **WHEN** el docente abre `/cursos/[cursoId]/asistencias` y posa el cursor sobre cada uno de los iconos de ver todas las fechas, días sin clase, importar alumnos, agregar alumno y descargar PDF
- **THEN** cada control exhibe únicamente su icono sin texto visible interno y despliega un tooltip flotante con la descripción correspondiente (`"Ver todas las fechas (...)"`, `"Días sin clase"`, `"Importar alumnos"`, `"Agregar alumno"` y `"Descargar PDF"`)

#### Scenario: Tooltip dinámico al alternar entre todas las fechas y las últimas 4 fechas
- **WHEN** el docente hace clic en el icono de ver todas las fechas en `/cursos/[cursoId]/asistencias` y vuelve a posar el cursor sobre ese mismo botón
- **THEN** la grilla muestra todas las fechas del cuatrimestre y el tooltip del icono se actualiza indicando la opción para volver a ver las últimas fechas

## MODIFIED Requirements

### Requirement: Botón de descarga de PDF en la vista de Asistencias
La vista `/cursos/[cursoId]/asistencias` SHALL mostrar en su barra de herramientas un control de enlace de **solo icono** con nombre accesible `"Descargar PDF"` y tooltip visual `"Descargar PDF"` al posarse encima o recibir foco, visible tanto en desktop como en mobile, que inicie la descarga directa de `/api/cursos/[cursoId]/asistencias/pdf`.

#### Scenario: Acceso al botón Descargar PDF desde Asistencias en desktop y mobile
- **WHEN** el docente abre `/cursos/[cursoId]/asistencias` en viewport desktop (`1440px`) o mobile (`390px`) y posa el cursor sobre el icono de descarga de PDF
- **THEN** visualiza el enlace de solo icono apuntando a `/api/cursos/[cursoId]/asistencias/pdf` con su tooltip `"Descargar PDF"`, y al accionarlo obtiene un documento `.pdf` válido del curso
