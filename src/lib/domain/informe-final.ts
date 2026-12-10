import {
  NOTA_APROBACION,
  obtenerValoracionIntermedia,
  type ValoracionIntermedia,
} from "@/lib/domain/calificaciones";

export type { ValoracionIntermedia };

export interface DatosCierreAlumno {
  intenC1: number | null;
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
  intenC1: number | null;
  califFinalCalculada: number | null;
  califFinal: number | null;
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

  const intenC1 = cierre?.intenC1 ?? null;
  const califFinalManual = cierre?.califFinalManual ?? null;
  const diciembre = cierre?.diciembre ?? null;
  const febrero = cierre?.febrero ?? null;
  const trayectoria = cierre?.trayectoria ?? "";
  const califDefManual = cierre?.califDefManual ?? null;
  const observaciones = cierre?.observaciones ?? "";

  const infInterm1 = valoracionIntermedia(cuatrim1);
  const infInterm2 = valoracionIntermedia(cuatrim2);

  // Nota aprobada de C1: directa (>=7) o recuperada en intensificación de C1 (>=7)
  const notaAprobadaC1 =
    cuatrim1 !== null && cuatrim1 >= NOTA_APROBACION
      ? cuatrim1
      : intenC1 !== null && intenC1 >= NOTA_APROBACION
        ? intenC1
        : null;

  const notaAprobadaC2 =
    cuatrim2 !== null && cuatrim2 >= NOTA_APROBACION ? cuatrim2 : null;

  const califFinalCalculada =
    notaAprobadaC1 !== null && notaAprobadaC2 !== null
      ? Math.round(((notaAprobadaC1 + notaAprobadaC2) / 2) * 100) / 100
      : null;

  const califFinal = califFinalManual ?? califFinalCalculada;
  const aprobadoEnCursada = califFinal !== null && califFinal >= NOTA_APROBACION;

  let califDefCalculada: number | null = null;
  if (califFinal !== null) {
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
