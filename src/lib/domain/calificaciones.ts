export const NOTA_MINIMA = 1;
export const NOTA_MAXIMA = 10;
export const NOTA_APROBACION = 7;

export type EstadoAprobacion = "APROBADO" | "NO_APROBADO" | "SIN_EVALUAR";

export type RangoColorCalificacion = "ROJO" | "VERDE" | "AZUL" | "NEUTRO";

/**
 * Clasifica cromáticamente una calificación o promedio numérico:
 * - 0 < nota < 4 -> "ROJO"
 * - 4 <= nota < 7 -> "VERDE"
 * - 7 <= nota <= 10 -> "AZUL"
 * - vacía o fuera de rango -> "NEUTRO"
 */
export function obtenerRangoColorCalificacion(
  nota: number | null | undefined
): RangoColorCalificacion {
  if (nota === null || nota === undefined || !Number.isFinite(nota)) {
    return "NEUTRO";
  }
  if (nota > 0 && nota < 4) return "ROJO";
  if (nota >= 4 && nota < 7) return "VERDE";
  if (nota >= 7 && nota <= 10) return "AZUL";
  return "NEUTRO";
}

export interface ResumenCuatrimestreAlumno {
  totalContenidos: number;
  contenidosEvaluados: number;
  promedioExacto: number | null;
  notaFinal: number | null;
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
 * Redondeo escolar del promedio de un cuatrimestre:
 * - decimal <= .49 -> hacia abajo
 * - decimal >= .51 -> hacia arriba
 * - decimal === .50 -> hacia arriba si todos los contenidos tienen nota; hacia abajo si falta alguno
 */
export function redondearPromedioEscolar(
  promedioExacto: number,
  todosContenidosConNota: boolean
): number {
  const promedioRedondeado2 = Math.round(promedioExacto * 100) / 100;
  const entero = Math.floor(promedioRedondeado2);
  const centimos = Math.round((promedioRedondeado2 - entero) * 100);

  if (centimos <= 49) return entero;
  if (centimos >= 51) return entero + 1;
  // centimos === 50
  return todosContenidosConNota ? entero + 1 : entero;
}

export function calcularPromedioCuatrimestre(
  totalContenidos: number,
  notasRegistradas: number[]
): ResumenCuatrimestreAlumno {
  for (const nota of notasRegistradas) {
    if (!esNotaCuartoValida(nota)) {
      throw new RangeError(
        "La nota debe estar entre 1 y 10 y usar únicamente decimales .00, .25, .50 o .75."
      );
    }
  }

  const contenidosEvaluados = notasRegistradas.length;
  if (contenidosEvaluados === 0) {
    return {
      totalContenidos,
      contenidosEvaluados: 0,
      promedioExacto: null,
      notaFinal: null,
      estado: "SIN_EVALUAR",
    };
  }

  const suma = notasRegistradas.reduce((acc, n) => acc + n, 0);
  const promedioExacto = Math.round((suma / contenidosEvaluados) * 100) / 100;
  const todosConNota = totalContenidos > 0 && contenidosEvaluados === totalContenidos;
  const notaFinal = redondearPromedioEscolar(promedioExacto, todosConNota);
  const estado: EstadoAprobacion =
    notaFinal >= NOTA_APROBACION ? "APROBADO" : "NO_APROBADO";

  return {
    totalContenidos,
    contenidosEvaluados,
    promedioExacto,
    notaFinal,
    estado,
  };
}
