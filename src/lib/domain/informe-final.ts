import {
  NOTA_APROBACION,
  esNotaCuartoValida,
  obtenerRangoColorCalificacion,
  obtenerValoracionIntermedia,
  type RangoColorCalificacion,
  type ValoracionIntermedia,
} from "@/lib/domain/calificaciones";

export type { ValoracionIntermedia };

export type ValorIntenC1 = number | "CI" | null;
export type ValorCalifFinal = number | "CI" | null;

export interface DatosCierreAlumno {
  intenC1: ValorIntenC1;
  intenC1Continua?: boolean;
  califFinalManual: number | null;
  diciembre: number | null;
  febrero: number | null;
  trayectoria: string | null;
  califDefManual: number | null;
  observaciones: string | null;
}

export interface FilaInformeFinalCalculada {
  alumnoId: string;
  documento: string | null;
  apellido: string;
  nombre: string;
  infInterm1: ValoracionIntermedia;
  cuatrim1: number | null;
  infInterm2: ValoracionIntermedia;
  cuatrim2: number | null;
  intenC1: ValorIntenC1;
  califFinalCalculada: ValorCalifFinal;
  califFinal: ValorCalifFinal;
  califFinalManual: number | null;
  aprobadoEnCursada: boolean;
  diciembre: number | null;
  febrero: number | null;
  trayectoria: string;
  califDefCalculada: number | null;
  califDef: number | null;
  califDefManual: number | null;
  inasC1: number;
  inasC2: number;
  porcentajeAsistencia: number | null;
  observaciones: string;
}

export function valoracionIntermedia(notaCuat: number | null): ValoracionIntermedia {
  return obtenerValoracionIntermedia(notaCuat);
}

export function formatearNotaInforme(nota: number | null): string {
  if (nota === null) return "";
  if (Number.isInteger(nota)) return String(nota);
  return nota.toFixed(2).replace(".", ",");
}

export function formatearIntenC1Informe(valor: ValorIntenC1): string {
  if (valor === null) return "";
  if (valor === "CI") return "CI";
  return formatearNotaInforme(valor);
}

/**
 * Formatea CALIF. FINAL siempre con dos decimales exactos (ej. "8,00" o "7,63"),
 * o "CI" cuando continúa intensificando.
 */
export function formatearCalifFinalInforme(valor: ValorCalifFinal): string {
  if (valor === null) return "";
  if (valor === "CI") return "CI";
  return valor.toFixed(2).replace(".", ",");
}

/**
 * Analiza un texto de entrada de INTEN 1° CUATRIM para determinar su rango cromático:
 * - "CI" -> "CI"
 * - número válido 1..10 en múltiplos de 0.25 -> "ROJO" (<4), "VERDE" (4 a <7) o "AZUL" (7 a 10)
 * - vacío o inválido -> "NEUTRO"
 */
export function obtenerRangoColorIntenC1Input(
  raw: string
): RangoColorCalificacion | "CI" {
  const trimmed = raw.trim();
  if (!trimmed) return "NEUTRO";
  if (/^c\.?i\.?$/i.test(trimmed)) return "CI";
  const num = Number(trimmed.replace(",", "."));
  if (!esNotaCuartoValida(num)) return "NEUTRO";
  return obtenerRangoColorCalificacion(num);
}

export function calcularFilaInformeFinal(params: {
  alumnoId: string;
  documento: string | null;
  apellido: string;
  nombre: string;
  cuatrim1: number | null;
  cuatrim2: number | null;
  inasC1: number;
  inasC2: number;
  clasesEfectivas: number;
  cierre?: Partial<DatosCierreAlumno> | null;
}): FilaInformeFinalCalculada {
  const {
    alumnoId,
    documento,
    apellido,
    nombre,
    cuatrim1,
    cuatrim2,
    inasC1,
    inasC2,
    clasesEfectivas,
    cierre,
  } = params;

  const intenC1: ValorIntenC1 =
    cierre?.intenC1 === "CI" || cierre?.intenC1Continua
      ? "CI"
      : typeof cierre?.intenC1 === "number"
        ? cierre.intenC1
        : null;

  const califFinalManual = cierre?.califFinalManual ?? null;
  const diciembre = cierre?.diciembre ?? null;
  const febrero = cierre?.febrero ?? null;
  const trayectoria = cierre?.trayectoria ?? "";
  const califDefManual = cierre?.califDefManual ?? null;
  const observaciones = cierre?.observaciones ?? "";

  const infInterm1 = valoracionIntermedia(cuatrim1);
  const infInterm2 = valoracionIntermedia(cuatrim2);

  let califFinalCalculada: ValorCalifFinal = null;
  if (intenC1 === "CI") {
    califFinalCalculada = "CI";
  } else {
    const notaBaseC1 = typeof intenC1 === "number" ? intenC1 : cuatrim1;
    if (notaBaseC1 !== null && cuatrim2 !== null) {
      califFinalCalculada =
        Math.round(((notaBaseC1 + cuatrim2) / 2) * 100) / 100;
    }
  }

  const califFinal: ValorCalifFinal =
    califFinalManual !== null ? califFinalManual : califFinalCalculada;

  const aprobadoEnCursada =
    typeof califFinal === "number" && califFinal >= NOTA_APROBACION;

  let califDefCalculada: number | null = null;
  if (typeof califFinal === "number" && califFinal >= NOTA_APROBACION) {
    califDefCalculada = califFinal;
  } else if (diciembre !== null && diciembre >= NOTA_APROBACION) {
    califDefCalculada = diciembre;
  } else if (febrero !== null && febrero >= NOTA_APROBACION) {
    califDefCalculada = febrero;
  }

  const califDef = califDefManual ?? califDefCalculada;

  const totalAusentes = inasC1 + inasC2;
  const porcentajeAsistencia =
    clasesEfectivas > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round(((clasesEfectivas - totalAusentes) / clasesEfectivas) * 100)
          )
        )
      : null;

  return {
    alumnoId,
    documento,
    apellido,
    nombre,
    infInterm1,
    cuatrim1,
    infInterm2,
    cuatrim2,
    intenC1,
    califFinalCalculada,
    califFinal,
    califFinalManual,
    aprobadoEnCursada,
    diciembre,
    febrero,
    trayectoria,
    califDefCalculada,
    califDef,
    califDefManual,
    inasC1,
    inasC2,
    porcentajeAsistencia,
    observaciones,
  };
}
