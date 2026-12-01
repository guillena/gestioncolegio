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
