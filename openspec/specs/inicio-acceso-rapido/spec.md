# inicio-acceso-rapido Specification

## Purpose

Proveer una pantalla de Inicio operativa (`/`) que permita al docente acceder en un solo clic a Ausencias, Calificaciones e Informe Final de cada curso, destacando automáticamente las clases programadas para el día actual y filtrando por ciclo lectivo y colegio.

## Requirements

### Requirement: Sección "Clases de hoy" según horarios de cursada del día actual
La pantalla de Inicio (`/`) SHALL detectar automáticamente los cursos del ciclo lectivo y colegio seleccionados que tienen al menos un horario de cursada para el día de la semana actual, ordenados cronológicamente por hora de inicio, mostrando el rango horario y los accesos directos en un clic a **Ausencias**, **Calificaciones** e **Informe**.

#### Scenario: Visualización de cursos que se dictan hoy
- **WHEN** un docente autenticado abre `/` en un día de la semana en el que tiene uno o más cursos con horario configurado en el ciclo seleccionado
- **THEN** se muestra la sección `"Clases de hoy"` arriba del listado general con cada curso ordenado por hora de inicio y con enlaces directos a `/cursos/[id]/ausencias`, `/cursos/[id]/calificaciones` y `/cursos/[id]/informe-final`

#### Scenario: Sin clases programadas para el día actual
- **WHEN** un docente autenticado abre `/` en un día sin horarios de cursada para el ciclo/colegio seleccionado
- **THEN** la sección `"Clases de hoy"` no se muestra y el foco pasa directamente al listado `"Tus cursos"`

### Requirement: Acceso rápido por curso filtrado por ciclo lectivo y colegio
La pantalla de Inicio (`/`) SHALL mostrar un listado compacto de los cursos del usuario filtrados por **Ciclo lectivo** (seleccionando automáticamente el ciclo más reciente por defecto) y opcionalmente por **Colegio** (`"Todos los colegios"` por defecto), con acceso directo en un clic a **Ausencias**, **Calificaciones** e **Informe** y sin controles de edición o eliminación.

#### Scenario: Navegación en un clic desde Inicio hacia Ausencias, Calificaciones e Informe
- **WHEN** el docente hace clic en `"Ausencias"`, `"Calificaciones"` o `"Informe"` de un curso en `/`
- **THEN** navega directamente a `/cursos/[id]/ausencias`, `/cursos/[id]/calificaciones` o `/cursos/[id]/informe-final` respectivamente

#### Scenario: Filtrado por ciclo lectivo y colegio en Inicio
- **WHEN** el docente cambia el selector de ciclo lectivo o elige un colegio específico en `/`
- **THEN** tanto `"Clases de hoy"` (si aplica) como `"Tus cursos"` se actualizan instantáneamente para mostrar únicamente los cursos que coinciden con la selección

### Requirement: Estado vacío para cuentas sin cursos configurados
Cuando el usuario autenticado aún no tiene cursos creados, la pantalla de Inicio (`/`) SHALL mostrar un mensaje claro invitándolo a crear su primer curso con un enlace directo a `/cursos`.

#### Scenario: Usuario recién registrado sin cursos en Inicio
- **WHEN** un usuario autenticado con 0 cursos abre `/`
- **THEN** visualiza el estado vacío con un enlace o botón directo hacia `/cursos` para configurar su primer curso
