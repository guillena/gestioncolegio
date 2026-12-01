# Análisis de Mercado: Soluciones para la Generación Automática de Horarios Escolares

**Fecha de relevamiento:** Noviembre de 2026  
**Ámbito:** Contexto escolar hispanohablante (Latinoamérica y España) + referentes internacionales  
**Problema objetivo:** Armar el horario lectivo completo al inicio del año escolar cargando asignaturas por curso, incorporando restricciones de disponibilidad docente y generando automáticamente grillas por curso con **cero superposiciones de docentes ni de cursos**.

---

## 1. Resumen Ejecutivo

**Sí existen soluciones maduras, probadas y listas para usar** que resuelven exactamente el problema planteado —incluso a costo cero en el caso de software libre— sin necesidad de encarar un desarrollo a medida desde cero.

El hallazgo estructural más importante del mercado educativo hispanohablante es la **separación en dos capas**:

1. **Generadores dedicados de horarios (resuelven el problema exactamente):** Herramientas especializadas cuyo núcleo es un motor algorítmico de satisfacción de restricciones (*Constraint Programming* o metaheurísticas). Destacan **aSc TimeTables (aSc Horarios)**, **Peñalara GHC**, **FET (Free Timetabling Software)**, **Untis** y **KronoWin Plus**, además de opciones web internacionales como **Prime Timetable**.
2. **ERPs y plataformas de gestión escolar (parcialmente aplicables):** Plataformas muy difundidas en España y Latinoamérica (**Clickedu, Alexia, Educamos, Acadeu, Phidias, Colegium/GoSchool**) gestionan la base de datos académica y publican el horario, pero en la práctica **no reemplazan a un motor de optimización**: operan con carga manual/asistida o dependen de **importar el horario generado previamente** en Peñalara GHC, Untis o FET.

> [!IMPORTANT]
> **Conclusión directa:** Si el objetivo es resolver el horario de una institución educativa, **no conviene un desarrollo a medida**; conviene adoptar un generador dedicado (como **FET**, **aSc TimeTables** o **Peñalara GHC**). Un desarrollo a medida con motores como **Google OR-Tools (CP-SAT)** o **Timefold Solver** solo se justifica si el objetivo es **embeber la funcionalidad como producto propio dentro de un software de gestión escolar** que se comercializa o desarrolla internamente.

---

## 2. Clasificación del Mercado frente al Requisito Central

### A. Soluciones que resuelven EXACTAMENTE el caso descripto
Cumplen los tres requisitos de forma nativa: carga de asignaturas por curso, restricciones de disponibilidad docente (duras y blandas) y generación automática libre de superposiciones de docentes y cursos.

#### 1. **FET (Free Timetabling Software)**
* **Tipo de solución:** Software dedicado de horarios, 100 % libre y de código abierto (licencia GNU AGPL).
* **Idioma y adopción:** Interfaz completa en **español**; amplia comunidad en España y Latinoamérica, y compatibilidad de importación en plataformas como Clickedu.
* **Generación y motor:** Totalmente **automática** mediante algoritmo recursivo de intercambio y restricciones ponderadas (pesos de 0 % a 100 %). Mantenimiento muy activo: la versión estable **FET 7.13.0** fue lanzada el **24 de noviembre de 2026** (fuente: sitio oficial `lalescu.ro/liviu/fet/`).
* **Restricciones docentes:** Más de 300 tipos de reglas de tiempo y espacio: horas no disponibles por docente (peso 100 % estricto), máximo de horas huecas (ventanas) diarias/semanales, máximo de horas consecutivas, días mínimos/máximos de asistencia, preferencias horarias (< 100 %) y aulas específicas.
* **Costo:** **Gratuito (0 USD)**. Multiplataforma (Windows, macOS, Linux).
* **Limitaciones:** Interfaz de escritorio clásica y poco amigable para usuarios no técnicos; no incluye portal web/móvil de comunicación diaria ni gestión de sustituciones (exporta HTML y CSV). La edición manual posterior a la generación es más rígida que en productos comerciales.

#### 2. **aSc TimeTables (aSc Horarios)**
* **Tipo de solución:** Software dedicado de horarios con ecosistema web complementario (*EduPage* / *Timetables Online*).
* **Idioma y adopción:** Disponible en **español**; uno de los más utilizados globalmente y con fuerte penetración en colegios de Latinoamérica y España.
* **Generación y motor:** **Automática** de alta velocidad, combinada con edición manual asistida (si el usuario mueve un bloque a mano, el sistema alerta en tiempo real cualquier superposición). Incluye herramientas de diagnóstico (*Test extendido* y *Analizar por generación*) para detectar imposibilidades antes de calcular.
* **Restricciones docentes:** Alta granularidad: matriz visual de disponibilidad horaria por docente (días/franjas prohibidas o preferidas), límite de ventanas/huecos, topes diarios de horas cátedra, distribución semanal equilibrada y aulas compartidas.
* **Costo aproximado:** Modelo de licencia perpetua con 2 años de actualizaciones/soporte incluidos, más mantenimiento anual opcional a partir del 3.er año (~79 USD/año). Según distribuidores y tramos de escuela, las licencias van desde ~99–199 USD/EUR (ediciones Standard/Primaria) hasta ~500 USD/EUR (Premium) y hasta 1.995 USD/EUR (PRO para horarios individuales complejos de grandes instituciones). *Nota de verificación:* En búsquedas aparecieron referencias aisladas a 39,95 USD en páginas promocionales antiguas o parciales que no se pudieron confirmar como tarifa vigente institucional completa; se recomienda validar el precio exacto por país en el portal de compra oficial. Ofrece prueba gratuita ilimitada en tiempo (permite generar el horario completo, pero bloquea exportación e imprime con marca de agua).
* **Limitaciones:** Curva de aprendizaje inicial para modelar reglas complejas; funciones avanzadas en la nube y sustituciones diarias requieren suscripción/mantenimiento en EduPage.

#### 3. **Peñalara GHC (Generador de Horarios para Centros Educativos)**
* **Tipo de solución:** Software dedicado de horarios (Planificador + Motor *GHC Optimum* + Editor + *GHC App*).
* **Idioma y adopción:** Desarrollado en **España**; referente histórico en centros públicos, concertados y privados de España y ampliamente utilizado en Latinoamérica. Integración nativa/estándar con ERPs como Clickedu, Alexia y Educamos.
* **Generación y motor:** **Automática** (*GHC Optimum*) con separación formal entre condiciones **estrictas** (obligatorias) y **ponderables** (preferencias), más un editor visual de ajuste manual y diagnóstico de conflictos irresolubles.
* **Restricciones docentes:** Muy robusto para la realidad escolar hispanohablante: franjas de indisponibilidad, docentes compartidos entre sedes o colegios, reducciones horarias, minimización de horas huecas, límites diarios/semanales, guardias y vinculación de materias a aulas específicas.
* **Costo aproximado:** Suscripción anual escalada según la cantidad de profesores del centro. *GHC Lite* existe como versión básica/gratuita limitada. Referencias de mercado (Capterra Argentina) mencionan valores de entrada desde ~78 EUR/año para configuraciones mínimas, pero **la escala completa de precios de GHC Optimum no es pública** y requiere cotización directa en `penalara.com`.
* **Limitaciones:** Interfaz percibida como tradicional/antigua frente a herramientas web modernas; ante exceso de restricciones cruzadas, usuarios reportan que requiere mayor ajuste manual o relajación iterativa de condiciones.

#### 4. **KronoWin Plus (Adossis)**
* **Tipo de solución:** Software dedicado de horarios escolares (escritorio + publicación web *miHorario*).
* **Idioma y adopción:** Desarrollado en **España**, orientado al mercado hispanohablante.
* **Generación y motor:** **Automática** con motor de alta velocidad y soporte explícito para "profesores temporales/desconocidos" al inicio del armado del año lectivo.
* **Restricciones docentes:** Cuadros de preferencias y restricciones estrictas por docente (disponibilidad parcial, compatibilidades, turnos, reducciones), además de aulas específicas.
* **Costo aproximado:** Tarifario público transparente por cantidad de profesores (precios orientativos con IVA en Europa, sitio oficial `kronowin.com`):
  * Hasta 10 profesores: **Gratuito**
  * Hasta 20 profesores: **118 EUR** (renovación ~75 EUR/año)
  * Hasta 30 profesores: **219 EUR** (renovación ~129 EUR/año)
  * Hasta 40 profesores: **329 EUR** (renovación ~193 EUR/año)
  * Hasta 50 profesores: **416 EUR** (renovación ~245 EUR/año)
  * Sin límite de profesores: **956 EUR**
* **Limitaciones:** Menor presencia comercial y soporte local en Latinoamérica en comparación con aSc o Peñalara; ecosistema centrado en escritorio (Windows).

#### 5. **Untis / WebUntis**
* **Tipo de solución:** Software dedicado de horarios de gama empresarial + suite web/móvil de gestión diaria (*WebUntis*, *Untis Mobile*).
* **Idioma y adopción:** Origen europeo (Austria), con versión completa en **español**, adaptado a normativa española (LOMLOE) y con integración directa con ERPs como **Alexia** (incluso con presencia en Chile/LatAm).
* **Generación y motor:** **Automática** con optimización avanzada, muy sólida en sustituciones, guardias y multi-departamento.
* **Restricciones docentes:** Perfiles exhaustivos de disponibilidad, días libres, incompatibilidades, profesores compartidos y límites de horas consecutivas.
* **Costo aproximado:** **No publica lista de precios** (modular por cantidad de alumnos/profesores y módulos contratados; requiere presupuesto en `untis.at`). Por posicionamiento de mercado suele ser una de las opciones más costosas, orientada a colegios medianos-grandes o redes educativas.
* **Limitaciones:** Complejidad de implantación y costo más elevado; exceso de alcance si solo se requiere el horario anual.

#### 6. **Prime Timetable** *(Referente internacional 100 % web)*
* **Tipo de solución:** Software SaaS dedicado exclusivamente a horarios escolares.
* **Idioma y adopción:** Internacional (más de 100 países), pero **su interfaz nativa opera principalmente en inglés** (no es prioritariamente hispanohablante, aunque admite nombres de materias/grupos en español).
* **Generación y motor:** **Automática** en la nube + edición *drag-and-drop* con bloqueo de tarjetas fijas y validación visual de conflictos.
* **Restricciones docentes:** Franjas prohibidas o no deseadas, control de huecos (*gaps*), cambios de edificio y restricciones por curso/aula.
* **Costo aproximado:** Suscripción anual según docentes (fuentes: `primetimetable.com`, EdTech Impact):
  * Prueba gratuita: 30 días
  * Plan Basic (hasta 40 profesores): **149 USD/año**
  * Plan Premium (hasta 100 profesores): **299 USD/año**
  * Más de 100 profesores: cotización a medida (con descuentos multianuales de hasta 40–50 %).
* **Limitaciones:** Barrera idiomática en la interfaz administrativa (inglés) y falta de integraciones nativas con ERPs escolares de LatAm/España.

---

### B. Soluciones PARCIALMENTE aplicables

#### 1. **ERPs y Plataformas de Gestión Escolar (Clickedu, Alexia, Educamos, Acadeu, Phidias, Colegium/GoSchool)**
* **Por qué son solo parcialmente aplicables:** Están diseñadas para administrar legajos, asistencia, calificaciones, facturación y comunicación con familias.
  * **Acadeu** (muy usado en Argentina): su módulo de *Cronograma* requiere **carga manual** de bloques horarios por curso para alimentar la toma de asistencia.
  * **Clickedu, Alexia y Educamos** (España y LatAm): resuelven la generación compleja **delegándola externamente** mediante pasarelas de exportación/importación hacia **Peñalara GHC**, **Untis** o **FET**.
  * **Phidias y Colegium/GoSchool** (LatAm): gestionan agendas y grillas estructuradas manualmente o se complementan con generadores externos.
* **Costo aproximado:** Suscripción mensual/anual por alumno (cotización B2B a medida, no pública). Adquirir un ERP solo para armar horarios es desproporcionado y no resuelve la generación automática por sí solo.

#### 2. **Plataformas de Gestión Docente con IA (ej. Nuela.ai)**
* **Por qué son parcialmente aplicables:** Su propuesta de valor principal está centrada en la **operación diaria** (control de presencia/fichajes, ausencias y asignación automática de sustituciones/guardias con IA), más que en el armado inicial desde cero de la parrilla lectiva completa con cientos de restricciones curriculares.
* **Costo aproximado:** Licencia institucional B2B a medida (no pública).

#### 3. **Motores de Optimización Genéricos (Google OR-Tools CP-SAT / Timefold Solver)**
* **Tipo de solución:** Librerías/frameworks open-source de programación por restricciones y metaheurísticas (base para un **desarrollo a medida**).
* **Por qué son parcialmente aplicables "fuera de la caja":** No son programas listos para un director o jefe de estudios; requieren ingeniería de software para modelar el dominio, construir la interfaz de carga de cursos/docentes/restricciones, diagnosticar inviabilidades y permitir edición manual posterior.
* **Capacidad técnica real:**
  * **Google OR-Tools (CP-SAT):** Licencia Apache 2.0 (gratuito). Rendimiento sobresaliente en programación por restricciones (Python, C++, Java, .NET) para garantizar cero superposiciones (restricciones duras) y minimizar ventanas (restricciones blandas).
  * **Timefold Solver** (sucesor de OptaPlanner): Licencia Apache 2.0 (gratuito en versión comunitaria; soporte/extensiones enterprise pagos). Ecosistema Java/Kotlin con *quickstarts* oficiales específicos de *School Timetabling* y modelado orientado a objetos muy legible mediante *Constraint Streams*.
* **Costo aproximado:** Licencia del motor = **0 USD**, pero el costo real está en el desarrollo y mantenimiento (estimación típica de un MVP funcional con UI, diagnóstico de conflictos y edición manual: varias semanas a meses de ingeniería, lo que equivale a miles o decenas de miles de USD en horas de desarrollo).

---

## 3. Matriz Comparativa

| Solución | Tipo de solución | Idioma español / Adopción | Manejo de restricciones docentes | Generación del horario | Costo aproximado | Ajuste al requisito central |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FET** | Software dedicado (Open Source) | Sí (completo) / España y LatAm | **Muy alto** (>300 reglas con pesos 0–100 %) | **Automática** | **Gratuito** (GNU AGPL) | **Exacto** (UI básica) |
| **aSc TimeTables** | Software dedicado + Cloud opcional | Sí (completo) / Muy alta en LatAm y España | **Muy alto** (disponibilidad, huecos, topes, aulas) | **Automática** + manual asistida con alertas | **~99 – 1.995 USD** (licencia perpetua; mant. ~79 USD/año desde año 3) | **Exacto** |
| **Peñalara GHC** | Software dedicado + App opcional | Sí (nativo) / Líder en España y alta en LatAm | **Muy alto** (estrictas y ponderables, docentes compartidos) | **Automática** (*Optimum*) + editor visual | Suscripción anual por docentes (desde ~78 EUR/año ref.; **escala completa no pública**) | **Exacto** |
| **KronoWin Plus** | Software dedicado | Sí (nativo) / España | **Alto** (disponibilidad, docentes temporales) | **Automática** + edición visual | **0 EUR** (≤10 prof.) a **118–956 EUR** según docentes | **Exacto** |
| **Untis / WebUntis** | Software dedicado Enterprise + Suite | Sí (completo) / España y colegios grandes LatAm | **Muy alto** (multi-sede, guardias, sustituciones) | **Automática** + operación diaria | **No público** (modular B2B, gama alta) | **Exacto** (sobredimensionado si solo se busca el horario anual) |
| **Prime Timetable** | SaaS dedicado (100 % web) | Interfaz en **inglés** / Internacional | **Alto** (franjas prohibidas, huecos, edificios) | **Automática** + *drag-and-drop* | **149 USD/año** (≤40 prof.) / **299 USD/año** (≤100 prof.) | **Exacto** (barrera de idioma) |
| **Clickedu / Alexia / Educamos / Acadeu / Phidias** | ERP / Gestión Escolar | Sí (nativo) / Muy alta en España y LatAm | **Básico a medio** (validación de choques, no optimización masiva) | **Manual asistida** o **importación externa** (GHC/Untis/FET) | **No público** (suscripción por alumno) | **Parcial** |
| **Google OR-Tools / Timefold** | Motor de optimización genérico (Desarrollo a medida) | Depende del desarrollo propio | **Totalmente personalizable** (reglas duras y blandas a medida) | **Automática** (requiere construir UI y diagnóstico) | Motor **0 USD** + alto costo de ingeniería y mantenimiento | **Parcial** (solo motor, no producto terminado) |

---

## 4. Limitaciones Críticas frente al Requisito de "Cero Superposiciones"

Incluso con los mejores generadores dedicados del mercado, existen **cuatro limitaciones reales** que toda institución debe contemplar:

1. **Inviabilidad matemática (sobre-restricción):** Ningún software puede generar un horario con cero superposiciones si el conjunto de restricciones estrictas ingresadas por el colegio es matemáticamente contradictorio (por ejemplo, tres cursos que requieren al mismo docente en una única franja en la que ese docente declaró disponibilidad).
   * *Cómo lo resuelven las herramientas:* La diferencia práctica no es "magia", sino la **calidad del diagnóstico** (*Test extendido* en aSc, validador de imposibles en Peñalara GHC, sistema de pesos < 100 % en FET).
2. **Calidad de los datos de entrada:** El 80 % del esfuerzo inicial sigue siendo relevar y estandarizar correctamente la disponibilidad docente, los desdoblamientos de grupos (talleres, idiomas, educación física) y las aulas especiales. Un error de carga bloquea cualquier motor.
3. **Ajustes en caliente durante el año lectivo:** Generar el horario en febrero/marzo es distinto de mantenerlo vivo ante licencias, renuncias o cambios de cátedra en julio. Herramientas puramente de escritorio (como FET) resuelven muy bien el armado inicial, pero carecen de flujos colaborativos para cambios diarios, donde sobresalen **aSc + EduPage**, **Peñalara GHC App** o **WebUntis**.
4. **Integración con el ERP del colegio:** Si la institución ya utiliza un sistema de gestión escolar (para asistencia y calificaciones), generar el horario en un software aislado obliga a **re-tipear** la grilla salvo que exista exportación/importación compatible (como Clickedu ↔ Peñalara/FET o Alexia ↔ Untis).

---

## 5. Fuentes Consultadas y Declaración de Transparencia

### Fuentes públicas verificadas
* **FET (Free Timetabling Software):** Sitio oficial de Liviu Lalescu (`lalescu.ro/liviu/fet/`), historial de versiones 2025–2026 verificando lanzamiento de **FET 7.13.0** el 24/11/2026; documentación de restricciones y licencia GNU AGPL.
* **aSc TimeTables:** Sitio oficial (`asctimetables.com`, `aschorarios.com`), documentación de ayuda en `edupage.org` (*Test extendido* y restricciones), referencias de licenciamiento en distribuidores (`ibn.lt`, `academic-scheduler.com`, `alphasoftware.com`) y perfiles de reseñas en Capterra/G2.
* **Peñalara GHC:** Sitio oficial (`penalara.com`), documentación funcional de Planificador/Optimum/Editor, caso de integración documentado en `clickedu.eu` y referencia de precio inicial en `capterra.com.ar`.
* **KronoWin Plus:** Sitio oficial (`kronowin.com`) con tabla pública de tarifas por tramos de profesores (versión V-6) y guía de uso en portal educativo `aragon.es`.
* **Untis / WebUntis:** Sitio oficial en español (`untis.at`), documentación de integración con Alexia (`alexiaeducacion.cl`, `alexiaeducaria.com`).
* **Prime Timetable:** Sitio oficial (`primetimetable.com`), perfiles de precios e idioma en `edtechimpact.com` y `academic-scheduler.com`.
* **ERPs LatAm/España:** Documentación oficial y centros de ayuda de **Acadeu** (`acadeu.com`, módulo Cronograma), **Clickedu** (`clickedu.eu`), **Colegium** (`colegium.com`) y **Phidias** (`phidias.com`).
* **Nuela:** Nota sectorial en `magisnet.com` y fichas oficiales en Google Play / App Store.
* **Motores de optimización:** Documentación oficial de **Timefold** (`timefold.ai`) / OptaPlanner (`optaplanner.io`) y literatura técnica sobre **Google OR-Tools CP-SAT**.

### Afirmaciones no verificables públicamente (declaración explícita)
* **Precios exactos y actualizados a 2026 de licencias B2B cerradas:** No fue posible verificar tarifas oficiales públicas completas de **Peñalara GHC Optimum** (por tramo de docentes), **Untis/WebUntis**, **Nuela**, ni de los ERPs (**Clickedu, Alexia, Educamos, Acadeu, Phidias, Colegium**), ya que operan bajo cotización comercial privada.
* **Discrepancia menor en precio de entrada de aSc TimeTables:** Aunque el rango institucional verificado en distribuidores y referencias es de ~99 a 1.995 USD según edición, una referencia secundaria mostró 39,95 USD sin poder confirmar que corresponda a una licencia institucional completa vigente en 2026.
* **Capacidades ocultas o recientes en módulos cerrados de Phidias y Colegium:** La documentación pública abierta confirma gestión de grillas y complementación con generadores externos, pero no permite descartar al 100 % que existan módulos beta o add-ons privados de generación automática ofrecidos solo a clientes actuales.

---

## 6. Conclusión y Recomendación Estratégica

### ¿Existe una solución lista para usar?
**Sí.** El problema de asignación horaria escolar con restricciones docentes y cero superposiciones está completamente resuelto por software comercial y libre maduro en español.

### ¿Qué elegir según el escenario?

1. **Para resolver el horario de un colegio hoy, sin presupuesto de licencias:**
   * Adoptar **FET (7.13.0)**. Resuelve el problema matemático con máxima potencia y costo 0 USD. Requiere invertir unas horas iniciales en aprender su interfaz y cargar las reglas.
2. **Para un colegio que busca mejor experiencia visual, diagnóstico guiado y publicación web/móvil:**
   * Evaluar **aSc TimeTables** (usando primero su prueba gratuita ilimitada con los datos reales del colegio para validar que el motor resuelve el caso antes de pagar) o **Peñalara GHC** (especialmente si el colegio sigue normativas tipo España o ya usa Clickedu/Alexia/Educamos).
   * Para colegios pequeños de hasta 10 docentes, **KronoWin Plus** ofrece versión gratuita; entre 20 y 50 docentes tiene precios cerrados y previsibles.
3. **¿Cuándo conviene evaluar un desarrollo a medida?**
   * **No conviene** para una sola institución educativa: el costo de ingeniería para igualar el motor, la detección de conflictos y la interfaz de edición manual de FET o aSc superaría ampliamente varios años de licencias comerciales.
   * **Sí conviene** únicamente si el objetivo es **construir o enriquecer un sistema propio de gestión escolar (ERP educativo)** donde el generador de horarios debe estar nativamente integrado con la base de cursos, planes curriculares y docentes sin exportaciones manuales. En ese escenario, la vía recomendada no es programar un algoritmo desde cero, sino **integrar un solver probado** como **Google OR-Tools (CP-SAT)** (ideal para backends en Python o microservicios de optimización) o **Timefold Solver** (ideal para ecosistemas JVM/Java/Kotlin), o bien ofrecer una integración de exportación/importación con el formato XML de **FET** como paso intermedio de bajo costo.
