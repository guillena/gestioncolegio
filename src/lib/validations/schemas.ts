import { z } from "zod";
import { esNotaCuartoValida } from "@/lib/domain/calificaciones";
import { MOTIVOS_SIN_CLASE } from "@/lib/domain/dias-sin-clase";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const institucionSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre del colegio o institución es obligatorio"),
});

export const cicloLectivoSchema = z
  .object({
    anio: z.coerce
      .number()
      .int("El año debe ser un número entero")
      .min(2000, "Año inválido")
      .max(2100, "Año inválido"),
    c1Inicio: z.string().regex(isoDateRegex, "Fecha de inicio de C1 inválida"),
    c1Fin: z.string().regex(isoDateRegex, "Fecha de fin de C1 inválida"),
    c2Inicio: z.string().regex(isoDateRegex, "Fecha de inicio de C2 inválida"),
    c2Fin: z.string().regex(isoDateRegex, "Fecha de fin de C2 inválida"),
  })
  .superRefine((data, ctx) => {
    if (data.c1Inicio >= data.c1Fin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["c1Fin"],
        message: "La fecha de inicio del 1.º cuatrimestre debe ser anterior a su fecha de fin",
      });
    }
    if (data.c2Inicio >= data.c2Fin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["c2Fin"],
        message: "La fecha de inicio del 2.º cuatrimestre debe ser anterior a su fecha de fin",
      });
    }
    if (data.c1Fin >= data.c2Inicio) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["c2Inicio"],
        message: "El 1.º y el 2.º cuatrimestre no pueden superponerse",
      });
    }
  });

export const docenteSchema = z.object({
  apellido: z.string().trim().min(1, "El apellido es obligatorio"),
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  email: z
    .string()
    .trim()
    .email("Correo inválido")
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export const horarioCursadaSchema = z
  .object({
    diaSemana: z.coerce.number().int().min(1).max(7),
    horaInicio: z.string().regex(timeRegex, "Hora de inicio inválida (HH:mm)"),
    horaFin: z.string().regex(timeRegex, "Hora de fin inválida (HH:mm)"),
  })
  .refine((h) => h.horaInicio < h.horaFin, {
    message: "La hora de inicio debe ser anterior a la hora de fin",
    path: ["horaFin"],
  });

export const cursoSchema = z.object({
  institucionId: z.string().trim().min(1, "Debe seleccionar un colegio o institución"),
  cicloLectivoId: z.string().trim().min(1, "Debe seleccionar un ciclo lectivo"),
  anioEscolar: z.string().trim().min(1, "El año escolar es obligatorio (ej. 2do)"),
  division: z.string().trim().min(1, "La división es obligatoria (ej. 2da)"),
  materia: z.string().trim().min(1, "La materia es obligatoria (ej. Geografía)"),
  docenteId: z
    .string()
    .trim()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  preceptor: z
    .string()
    .trim()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  clasesEfectivas: z
    .union([z.coerce.number().int().min(1, "Debe ser >= 1"), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v === null || v === undefined ? undefined : Number(v))),
  horarios: z.array(horarioCursadaSchema).default([]),
});

export const alumnoSchema = z.object({
  cursoId: z.string().trim().min(1, "El curso es obligatorio"),
  apellido: z.string().trim().min(1, "El apellido es obligatorio"),
  nombre: z.string().trim().min(1, "El nombre es obligatorio"),
  documento: z
    .string()
    .trim()
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export const ausenciaSchema = z.object({
  alumnoId: z.string().trim().min(1, "El alumno es obligatorio"),
  cursoId: z.string().trim().min(1, "El curso es obligatorio"),
  fecha: z.string().regex(isoDateRegex, "Fecha inválida"),
  tipo: z.enum(["AUSENTE", "JUSTIFICADA", "TARDE"], {
    errorMap: () => ({
      message: "El tipo de ausencia debe ser AUSENTE, JUSTIFICADA o TARDE",
    }),
  }),
});

export const diaSinClaseSchema = z.object({
  cursoId: z.string().trim().min(1, "El curso es obligatorio"),
  fecha: z.string().regex(isoDateRegex, "Fecha inválida"),
  motivo: z.enum(MOTIVOS_SIN_CLASE, {
    errorMap: () => ({
      message:
        "El motivo debe ser AUSENCIA_DOCENTE, FERIADO, PARO, JORNADA u OTRO",
    }),
  }),
  observacion: z
    .string()
    .trim()
    .max(200, "La observación no puede superar los 200 caracteres")
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
});

export const tipoActividadSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre del tipo de actividad es obligatorio"),
});

export const napSchema = z.object({
  cursoId: z.string().trim().min(1, "El curso es obligatorio"),
  codigo: z.string().trim().min(1, "El código del NAP es obligatorio"),
  descripcion: z.string().trim().min(1, "La descripción del NAP es obligatoria"),
});

export const contenidoSchema = z.object({
  cursoId: z.string().trim().min(1, "El curso es obligatorio"),
  nombre: z.string().trim().min(1, "El nombre del contenido es obligatorio"),
  fecha: z.string().regex(isoDateRegex, "La fecha del contenido es obligatoria"),
  unidadId: z.string().trim().min(1, "Debe seleccionar una unidad"),
  tipoActividadId: z.string().trim().min(1, "Debe seleccionar un tipo de actividad"),
  napId: z.string().trim().min(1, "Debe seleccionar un NAP"),
});

export const calificacionSchema = z.object({
  alumnoId: z.string().trim().min(1, "El alumno es obligatorio"),
  contenidoId: z.string().trim().min(1, "El contenido es obligatorio"),
  nota: z.coerce
    .number()
    .refine(
      (n) => esNotaCuartoValida(n),
      "La nota debe estar entre 1 y 10 con decimales .00, .25, .50 o .75"
    ),
});

const notaOpcionalCuarto = z
  .union([z.coerce.number(), z.literal(""), z.null(), z.undefined()])
  .transform((v) => (v === "" || v === null || v === undefined ? null : Number(v)))
  .refine(
    (n) => n === null || esNotaCuartoValida(n),
    "La nota debe estar entre 1 y 10 con decimales .00, .25, .50 o .75"
  );

export const calificacionCuatrimestreManualSchema = z.object({
  alumnoId: z.string().trim().min(1, "El alumno es obligatorio"),
  cuatrimestre: z.union([z.literal(1), z.literal(2)]),
  nota: notaOpcionalCuarto,
});

const intenC1Schema = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((v): number | "CI" | null => {
    if (v === null || v === undefined) return null;
    if (typeof v === "number") return v;
    const trimmed = v.trim();
    if (trimmed === "") return null;
    if (/^c\.?i\.?$/i.test(trimmed)) return "CI";
    const parsed = Number(trimmed.replace(",", "."));
    return parsed;
  })
  .refine(
    (val) => val === null || val === "CI" || esNotaCuartoValida(val),
    "Debe ingresar CI o una nota entre 1 y 10 con decimales .00, .25, .50 o .75"
  );

export const informeFinalAlumnoSchema = z.object({
  alumnoId: z.string().trim().min(1, "El alumno es obligatorio"),
  intenC1: intenC1Schema,
  califFinalManual: notaOpcionalCuarto,
  diciembre: notaOpcionalCuarto,
  febrero: notaOpcionalCuarto,
  trayectoria: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  califDefManual: notaOpcionalCuarto,
  observaciones: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
});

export const cursoInformeMetaSchema = z.object({
  preceptor: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  clasesEfectivas: z
    .union([z.coerce.number().int().min(1, "Debe ser >= 1"), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === null || v === undefined ? null : Number(v))),
});

export const preferenciasNotificacionesSchema = z.object({
  alertaAusenciasActiva: z.boolean(),
  alertaAusenciasMinimo: z.coerce
    .number()
    .int("El umbral debe ser un número entero")
    .min(1, "El mínimo debe ser al menos 1")
    .max(30, "El máximo permitido es 30"),
  alertaCalificacionesActiva: z.boolean(),
  alertaCalificacionesMinimo: z.coerce
    .number()
    .int("El umbral debe ser un número entero")
    .min(1, "El mínimo debe ser al menos 1")
    .max(30, "El máximo permitido es 30"),
});
