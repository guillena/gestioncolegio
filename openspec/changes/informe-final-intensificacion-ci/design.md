## Context

Actualmente:
- En `prisma/schema.prisma`, `InformeFinalAlumno.intenC1` es `Float?`.
- En `src/lib/validations/schemas.ts`, `informeFinalAlumnoSchema.intenC1` usa `notaOpcionalCuarto`, rechazando cualquier texto como `"CI"`.
- En `src/lib/domain/informe-final.ts`, `calcularFilaInformeFinal` solo calcula `califFinalCalculada` cuando ambos cuatrimestres están aprobados (`>= 7`), y `formatearNotaInforme` omite los decimales en números enteros (`8` en lugar de `8,00` / `8.00`).
- En `InformeFinalClient.tsx`, los inputs de `INTEN 1° CUATRIM` son `type="number"` sin los colores de rango de Calificaciones (`ROJO` / `VERDE` / `AZUL`).

## Goals / Non-Goals

**Goals:**
- Permitir ingresar `"CI"` (Continúa Intensificando) o una nota `1..10` con paso `0.25` en `INTEN 1° CUATRIM` (desktop y mobile).
- Colorear `INTEN 1° CUATRIM` con la escala cromática de Calificaciones (`< 4` rojo, `4 a < 7` verde, `7 a 10` azul) cuando es numérico, y en rojo/alerta cuando es `"CI"`.
- Calcular `CALIF. FINAL` como `"CI"` si `INTEN 1° CUATRIM === "CI"`, o como el promedio exacto en 2 decimales de ambos cuatrimestres cuando ambos tienen calificación numérica.
- Propagar `"CI"` y el formato de 2 decimales de `CALIF. FINAL` al PDF del Informe Final y a la hoja `"Informe Final"` del Excel del curso.

**Non-Goals:**
- No alterar la grilla de Calificaciones ni el cálculo de `1° INF. INTERM` / `2° INF. INTERM`.
- No permitir `"CI"` en `DICIEMBRE`, `FEBRERO` ni `CALIF. DEF.`.

## Decisions

### 1. Representación en base de datos y dominio
- **Persistencia (`InformeFinalAlumno`):** Se agrega la columna booleana aditiva `intenC1Continua Boolean @default(false)` con migración SQL sin pérdida de datos:
  - Vacío → `intenC1 = null`, `intenC1Continua = false`.
  - `"CI"` → `intenC1 = null`, `intenC1Continua = true`.
  - Número `1..10` (múltiplo de `0.25`) → `intenC1 = valor`, `intenC1Continua = false`.
  -*(Nota: en `final-report.ts` se puede leer/escribir `intenC1Continua` mediante SQL parametrizado o Prisma para compatibilidad inmediata sin requerir reinicio forzado de `next dev` en Windows si el DLL de Prisma está bloqueado).*
- **Tipo de dominio:**
  - `ValorIntenC1 = number | "CI" | null`
  - `ValorCalifFinal = number | "CI" | null`

### 2. Regla exacta de `CALIF. FINAL` y `CALIF. DEF.`
En `calcularFilaInformeFinal`:
1. Si `intenC1 === "CI"`:
   - `califFinalCalculada = "CI"`
   - Si no hay `califFinalManual`, `califFinal = "CI"`.
   - `aprobadoEnCursada = false` (quedan habilitadas las instancias `DICIEMBRE` y `FEBRERO`).
   - `califDefCalculada`: solo se completa si aprueba en `DICIEMBRE` (`>= 7`) o `FEBRERO` (`>= 7`), caso contrario `null`.
2. Si `intenC1 !== "CI"`:
   - Nota efectiva del 1.º cuatrimestre para el promedio: si `intenC1` tiene nota numérica cargada se toma `intenC1` (o si `intenC1 === null`, se toma `cuatrim1`). *(Nota: si el docente ingresó una nota de intensificación de C1 reemplaza a la de C1 para el promedio final; si `INTEN 1° CUATRIM` está vacío, promedia directamente `1° CUATRIM` y `2° CUATRIM`).*
   - Si tanto la nota de C1 como `cuatrim2` son numéricas (`!== null`):
     - `califFinalCalculada = Math.round(((notaBaseC1 + cuatrim2) / 2) * 100) / 100`.
   - `califFinal = califFinalManual ?? califFinalCalculada`.
   - `aprobadoEnCursada = typeof califFinal === "number" && califFinal >= 7`.
   - `califDefCalculada`: si `aprobadoEnCursada` (es decir `typeof califFinal === "number" && califFinal >= 7`), toma `califFinal`; si no aprobó en cursada, toma `diciembre` si `>= 7`, o `febrero` si `>= 7`, o `null`.
3. **Formato de dos decimales en `CALIF. FINAL`:**
   - Nueva función `formatearCalifFinalInforme(valor: ValorCalifFinal)`:
     - `null` → `""`
     - `"CI"` → `"CI"`
     - `number` → `valor.toFixed(2).replace(".", ",")` (o `valor.toFixed(2)` en inputs/vistas según convención; en celdas de texto, placeholder, PDF y Excel muestra siempre los 2 decimales exactos, ej. `8,00` / `7,75`).

### 3. Input y colores en `InformeFinalClient.tsx`
- El campo `INTEN 1° CUATRIM` (en desktop y mobile) cambia de `type="number"` a `type="text"` (`inputMode="text"`, `maxLength={5}`):
  - Permite escribir `"CI"` (o `"ci"`, normalizándolo a `"CI"` al salir del campo / guardar) o números `1..10` con `.00`, `.25`, `.50`, `.75` (aceptando punto o coma).
  - Aplica dinámicamente `obtenerRangoColorCalificacion` cuando contiene un número válido (`ROJO` `< 4`, `VERDE` `4 a < 7`, `AZUL` `7 a 10`), y estilo rojo/alerta (`border-brand-alert/40 bg-brand-alert-soft/60 text-brand-alert-text font-semibold`) cuando el valor es `"CI"`.
- En `CALIF. FINAL`:
  - Cuando `intenC1 === "CI"` y no hay override manual, muestra `"CI"` resaltado en rojo/alerta (`Continúa Intensificando`).
  - Cuando es numérico, el placeholder/valor muestra siempre 2 decimales exactos (`toFixed(2)`).

## Risks / Trade-offs

- **Cambio respecto del comportamiento anterior cuando el promedio da `< 7`:** Antes `CALIF. FINAL` quedaba vacía (`null`) si algún cuatrimestre era `< 7`. Con la nueva regla pedida, `CALIF. FINAL` muestra el promedio exacto en 2 decimales de `1° CUATRIM` y `2° CUATRIM` (salvo `"CI"`), pero **ojo**: `aprobadoEnCursada` debe seguir exigiendo `typeof califFinal === "number" && califFinal >= 7` para que si el promedio es p. ej. `5.50`, `DICIEMBRE` y `FEBRERO` sigan habilitados y `CALIF. DEF.` no dé por aprobada la materia con un `5.50`. Esto queda explícitamente cubierto en los tests unitarios de dominio.
