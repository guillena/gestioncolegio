export const MOTIVOS_SIN_CLASE = [
  "AUSENCIA_DOCENTE",
  "FERIADO",
  "PARO",
  "JORNADA",
  "OTRO",
] as const;

export type MotivoSinClaseValue = (typeof MOTIVOS_SIN_CLASE)[number];

export const MOTIVO_SIN_CLASE_META: Record<
  MotivoSinClaseValue,
  { label: string; shortLabel: string }
> = {
  AUSENCIA_DOCENTE: { label: "Ausencia docente", shortLabel: "Doc." },
  FERIADO: { label: "Feriado", shortLabel: "Fer." },
  PARO: { label: "Paro", shortLabel: "Paro" },
  JORNADA: { label: "Jornada / Acto", shortLabel: "Jorn." },
  OTRO: { label: "Otro", shortLabel: "Otro" },
};
