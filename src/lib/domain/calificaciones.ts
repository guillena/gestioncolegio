export const NOTA_MINIMA = 1;
export const NOTA_MAXIMA = 10;
export const NOTA_APROBACION = 7;

export type EstadoAprobacion = "APROBADO" | "NO_APROBADO" | "SIN_EVALUAR";

export type ValoracionIntermedia = "TED" | "TEP" | "TEA" | "";

export type RangoColorCalificacion = "ROJO" | "VERDE" | "AZUL" | "NEUTRO";

/**
 * Clasifica cromáticamente una calificación o promedio numérico:
 * - 0 <= nota < 4 -> "ROJO"
 * - 4 <= nota < 7 -> "VERDE"
 * - 7 <= nota <= 10 -> "AZUL"
 * - vacía (null/undefined) o fuera de rango -> "NEUTRO"
 */
export function obtenerRangoColorCalificacion(
  nota: number | null | undefined
): RangoColorCalificacion {
  if (nota === null || nota === undefined || !Number.isFinite(nota)) {
    return "NEUTRO";
  }
  if (nota >= 0 && nota < 4) return "ROJO";
  if (nota >= 4 && nota < 7) return "VERDE";
  if (nota >= 7 && nota <= 10) return "AZUL";
  return "NEUTRO";
}

export function obtenerValoracionIntermedia(
  nota: number | null | undefined
): ValoracionIntermedia {
  if (
    nota === null ||
    nota === undefined ||
    !Number.isFinite(nota) ||
    nota < 0 ||
    nota > NOTA_MAXIMA
  ) {
    return "";
  }
  if (nota < 4) return "TED";
  if (nota < NOTA_APROBACION) return "TEP";
  return "TEA";
}

export function obtenerRangoColorIntermedio(
  intermedio: ValoracionIntermedia
): RangoColorCalificacion {
  if (intermedio === "TED") return "ROJO";
  if (intermedio === "TEP") return "VERDE";
  if (intermedio === "TEA") return "AZUL";
  return "NEUTRO";
}

export interface ResumenCuatrimestreAlumno {
  totalContenidos: number;
  contenidosEvaluados: number;
  promedioExacto: number | null;
  calificacionAutomatica: number | null;
  calificacionManual: number | null;
  calificacion: number | null;
  esManual: boolean;
  intermedio: ValoracionIntermedia;
  estado: EstadoAprobacion;
}

/**
 * Valida que la nota esté entre 1 y 10 y tenga únicamente decimales .00, .25, .50 o .75.
 */
export function esNotaCuartoValida(nota: number): boolean {
  if (!Number.isFinite(nota)) return false;
  if (nota < NOTA_MINIMA || nota > NOTA_MAXIMA) return false;
  const centimos = Math.round(nota * 100);
  // Verifica que no haya milésimas (ej. 7.251) y que sea múltiplo de 25 centésimos
  if (Math.abs(nota * 100 - centimos) > 1e-6) return false;
  return centimos % 25 === 0;
}

/**
 * Calcula el resumen cuatrimestral del alumno:
 * - Si no hay ninguna nota cargada en el cuatrimestre (o totalContenidos <= 0):
 *   promedioExacto = null y calificacionAutomatica = null.
 * - Si hay al menos 1 nota cargada, todo contenido sin nota cuenta como 0:
 *   - promedioExacto = suma(notasRegistradas) / totalContenidos (redondeado a 2 decimales)
 *   - calificacionAutomatica = nota máxima si todos los contenidos son >= 7,
 *     o nota más baja (incluyendo 0 por contenidos vacíos) si alguno es < 7.
 * - calificacion = calificacionManual ?? calificacionAutomatica
 * - intermedio = TED ([0, 4)) | TEP ([4, 7)) | TEA ([7, 10]) | "" (null)
 */
export function calcularPromedioCuatrimestre(
  totalContenidos: number,
  notasRegistradas: number[],
  calificacionManual: number | null = null
): ResumenCuatrimestreAlumno {
  for (const nota of notasRegistradas) {
    if (!esNotaCuartoValida(nota)) {
      throw new RangeError(
        "La nota debe estar entre 1 y 10 y usar únicamente decimales .00, .25, .50 o .75."
      );
    }
  }

  if (calificacionManual !== null && calificacionManual !== undefined) {
    if (!esNotaCuartoValida(calificacionManual)) {
      throw new RangeError(
        "La calificación manual debe estar entre 1 y 10 y usar únicamente decimales .00, .25, .50 o .75."
      );
    }
  }

  const contenidosEvaluados = notasRegistradas.length;
  const manualNormalizada =
    calificacionManual !== null && calificacionManual !== undefined
      ? calificacionManual
      : null;

  let promedioExacto: number | null = null;
  let calificacionAutomatica: number | null = null;

  if (totalContenidos > 0 && contenidosEvaluados > 0) {
    const denominador = Math.max(totalContenidos, contenidosEvaluados);
    const faltantes = Math.max(0, totalContenidos - contenidosEvaluados);
    const suma = notasRegistradas.reduce((acc, n) => acc + n, 0);
    promedioExacto = Math.round((suma / denominador) * 100) / 100;

    const valoresEfectivos =
      faltantes > 0
        ? [...notasRegistradas, ...Array<number>(faltantes).fill(0)]
        : notasRegistradas;

    const todasAprobadas = valoresEfectivos.every((n) => n >= NOTA_APROBACION);
    calificacionAutomatica = todasAprobadas
      ? Math.max(...valoresEfectivos)
      : Math.min(...valoresEfectivos);
  }

  const esManual = manualNormalizada !== null;
  const calificacion = esManual ? manualNormalizada : calificacionAutomatica;
  const intermedio = obtenerValoracionIntermedia(calificacion);
  const estado: EstadoAprobacion =
    calificacion === null
      ? "SIN_EVALUAR"
      : calificacion >= NOTA_APROBACION
        ? "APROBADO"
        : "NO_APROBADO";

  return {
    totalContenidos,
    contenidosEvaluados,
    promedioExacto,
    calificacionAutomatica,
    calificacionManual: manualNormalizada,
    calificacion,
    esManual,
    intermedio,
    estado,
  };
}
