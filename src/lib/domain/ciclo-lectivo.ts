export const DIAS_SEMANA: { value: number; label: string; short: string }[] = [
  { value: 1, label: "Lunes", short: "Lun" },
  { value: 2, label: "Martes", short: "Mar" },
  { value: 3, label: "Miércoles", short: "Mié" },
  { value: 4, label: "Jueves", short: "Jue" },
  { value: 5, label: "Viernes", short: "Vie" },
  { value: 6, label: "Sábado", short: "Sáb" },
  { value: 7, label: "Domingo", short: "Dom" },
];

export function nombreDiaSemana(diaSemana: number): string {
  return DIAS_SEMANA.find((d) => d.value === diaSemana)?.label ?? `Día ${diaSemana}`;
}

export function toIsoDate(date: Date | string): string {
  if (typeof date === "string") {
    return date.slice(0, 10);
  }
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseUtcDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatFechaCorta(iso: string): string {
  const [, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}`;
}

export function formatFechaArgentina(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export interface RangoCicloLectivo {
  c1Inicio: Date | string;
  c1Fin: Date | string;
  c2Inicio: Date | string;
  c2Fin: Date | string;
}

export type CuatrimestreDeducido = 1 | 2 | null;

export function deducirCuatrimestre(
  fecha: Date | string,
  ciclo: RangoCicloLectivo
): CuatrimestreDeducido {
  const f = toIsoDate(fecha);
  const c1i = toIsoDate(ciclo.c1Inicio);
  const c1f = toIsoDate(ciclo.c1Fin);
  const c2i = toIsoDate(ciclo.c2Inicio);
  const c2f = toIsoDate(ciclo.c2Fin);

  if (f >= c1i && f <= c1f) return 1;
  if (f >= c2i && f <= c2f) return 2;
  return null;
}

export const LIMITE_FECHAS_RESUMIDAS_ASISTENCIA = 4;
export const PASO_DESPLAZAMIENTO_FECHAS_ASISTENCIA = 2;

export function obtenerHoyArgentinaIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(now);
}

/**
 * Selecciona las fechas visibles en la vista resumida de Asistencias:
 * - Si existen fechas del cuatrimestre <= hoyIso, devuelve las últimas `limite` (por defecto 4),
 *   incluyendo fechas que estén marcadas como día sin clase.
 * - Si el cuatrimestre aún no tiene fechas <= hoyIso (cuatrimestre futuro), devuelve las primeras `limite` fechas.
 */
export function seleccionarFechasResumidasAsistencia(
  fechas: string[],
  hoyIso: string,
  limite: number = LIMITE_FECHAS_RESUMIDAS_ASISTENCIA
): string[] {
  if (limite <= 0 || fechas.length === 0) return [];
  const hoy = hoyIso.slice(0, 10);
  const fechasHastaHoy = fechas.filter((f) => f <= hoy);
  if (fechasHastaHoy.length > 0) {
    return fechasHastaHoy.slice(-limite);
  }
  return fechas.slice(0, limite);
}

export interface VentanaFechasAsistencia {
  fechasVisibles: string[];
  inicio: number;
  inicioPorDefecto: number;
  anterioresOcultas: number;
  siguientesOcultas: number;
  hayMasFechas: boolean;
  esVentanaInicial: boolean;
}

/**
 * Calcula la ventana deslizante de fechas para Asistencias:
 * - Si `inicioOverride === null`, usa la selección inicial por defecto (`<= hoy`, hasta `limite` fechas).
 * - Si `inicioOverride !== null`, toma un bloque de `limite` fechas desde ese índice (con clamp seguro).
 */
export function calcularVentanaFechasAsistencia(params: {
  fechas: string[];
  hoyIso: string;
  inicioOverride?: number | null;
  limite?: number;
}): VentanaFechasAsistencia {
  const {
    fechas,
    hoyIso,
    inicioOverride = null,
    limite = LIMITE_FECHAS_RESUMIDAS_ASISTENCIA,
  } = params;

  const total = fechas.length;
  if (total === 0 || limite <= 0) {
    return {
      fechasVisibles: [],
      inicio: 0,
      inicioPorDefecto: 0,
      anterioresOcultas: 0,
      siguientesOcultas: 0,
      hayMasFechas: false,
      esVentanaInicial: true,
    };
  }

  if (total <= limite) {
    return {
      fechasVisibles: fechas,
      inicio: 0,
      inicioPorDefecto: 0,
      anterioresOcultas: 0,
      siguientesOcultas: 0,
      hayMasFechas: false,
      esVentanaInicial: true,
    };
  }

  const hoy = hoyIso.slice(0, 10);
  const countHastaHoy = fechas.filter((f) => f <= hoy).length;
  const maxInicio = Math.max(0, total - limite);

  const inicioPorDefecto =
    countHastaHoy === 0
      ? 0
      : Math.max(0, Math.min(countHastaHoy - limite, maxInicio));

  if (inicioOverride === null) {
    const iniciales = seleccionarFechasResumidasAsistencia(
      fechas,
      hoyIso,
      limite
    );
    const inicioReal = Math.max(0, fechas.indexOf(iniciales[0]));
    const finExclusivo = inicioReal + iniciales.length;
    return {
      fechasVisibles: iniciales,
      inicio: inicioReal,
      inicioPorDefecto,
      anterioresOcultas: inicioReal,
      siguientesOcultas: Math.max(0, total - finExclusivo),
      hayMasFechas: total > iniciales.length,
      esVentanaInicial: true,
    };
  }

  const inicio = Math.max(0, Math.min(inicioOverride, maxInicio));
  const fechasVisibles = fechas.slice(inicio, inicio + limite);
  const esMismaQueDefecto =
    (countHastaHoy === 0 || countHastaHoy >= limite) &&
    inicio === inicioPorDefecto;

  return {
    fechasVisibles,
    inicio,
    inicioPorDefecto,
    anterioresOcultas: inicio,
    siguientesOcultas: Math.max(0, total - (inicio + fechasVisibles.length)),
    hayMasFechas: total > fechasVisibles.length,
    esVentanaInicial: esMismaQueDefecto,
  };
}

/**
 * Desplaza el índice de inicio de la ventana de fechas de a `paso` (por defecto 2),
 * asegurando no salir de los límites `[0, total - limite]`.
 */
export function desplazarIndiceVentanaAsistencia(params: {
  totalFechas: number;
  inicioActual: number;
  direccion: "anterior" | "siguiente";
  paso?: number;
  limite?: number;
}): number {
  const {
    totalFechas,
    inicioActual,
    direccion,
    paso = PASO_DESPLAZAMIENTO_FECHAS_ASISTENCIA,
    limite = LIMITE_FECHAS_RESUMIDAS_ASISTENCIA,
  } = params;

  const maxInicio = Math.max(0, totalFechas - limite);
  if (direccion === "anterior") {
    return Math.max(0, inicioActual - paso);
  }
  return Math.min(maxInicio, inicioActual + paso);
}

/**
 * Genera el listado ordenado de fechas ISO (YYYY-MM-DD) dentro de un cuatrimestre
 * que coinciden con los días de semana (1=Lunes..7=Domingo) en que se dicta el curso.
 */
export function generarFechasCursada(
  ciclo: RangoCicloLectivo,
  cuatrimestre: 1 | 2,
  diasSemana: number[]
): string[] {
  const diasSet = new Set(diasSemana);
  if (diasSet.size === 0) return [];

  const inicioIso = toIsoDate(cuatrimestre === 1 ? ciclo.c1Inicio : ciclo.c2Inicio);
  const finIso = toIsoDate(cuatrimestre === 1 ? ciclo.c1Fin : ciclo.c2Fin);

  const cursor = parseUtcDate(inicioIso);
  const fin = parseUtcDate(finIso);
  const fechas: string[] = [];

  while (cursor.getTime() <= fin.getTime()) {
    const jsDay = cursor.getUTCDay(); // 0=Dom, 1=Lun .. 6=Sab
    const isoDay = jsDay === 0 ? 7 : jsDay; // 1=Lun .. 7=Dom
    if (diasSet.has(isoDay)) {
      fechas.push(toIsoDate(cursor));
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return fechas;
}
