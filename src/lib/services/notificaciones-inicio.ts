import { prisma } from "@/lib/prisma";
import { generarFechasCursada, toIsoDate } from "@/lib/domain/ciclo-lectivo";
import {
  PREFERENCIAS_NOTIFICACIONES_DEFAULT,
  calcularNotificacionesInicio,
  type CursoNotificacionInput,
  type NotificacionInicio,
  type PreferenciasNotificaciones,
} from "@/lib/domain/notificaciones-inicio";
import { preferenciasNotificacionesSchema } from "@/lib/validations/schemas";

interface PreferenciasRow {
  nombre: string;
  alertaAusenciasActiva: boolean;
  alertaAusenciasMinimo: number;
  alertaCalificacionesActiva: boolean;
  alertaCalificacionesMinimo: number;
}

async function obtenerUsuarioYPreferencias(usuarioId: string): Promise<{
  nombreUsuario: string;
  preferencias: PreferenciasNotificaciones;
}> {
  const rows = await prisma.$queryRaw<PreferenciasRow[]>`
    SELECT
      "nombre",
      "alertaAusenciasActiva",
      "alertaAusenciasMinimo",
      "alertaCalificacionesActiva",
      "alertaCalificacionesMinimo"
    FROM "Usuario"
    WHERE "id" = ${usuarioId}
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) {
    return {
      nombreUsuario: "",
      preferencias: { ...PREFERENCIAS_NOTIFICACIONES_DEFAULT },
    };
  }

  return {
    nombreUsuario: row.nombre ?? "",
    preferencias: {
      alertaAusenciasActiva: Boolean(row.alertaAusenciasActiva),
      alertaAusenciasMinimo: Number(row.alertaAusenciasMinimo),
      alertaCalificacionesActiva: Boolean(row.alertaCalificacionesActiva),
      alertaCalificacionesMinimo: Number(row.alertaCalificacionesMinimo),
    },
  };
}

export async function obtenerPreferenciasNotificaciones(
  usuarioId: string
): Promise<PreferenciasNotificaciones> {
  const { preferencias } = await obtenerUsuarioYPreferencias(usuarioId);
  return preferencias;
}

export async function actualizarPreferenciasNotificaciones(
  usuarioId: string,
  input: unknown
): Promise<PreferenciasNotificaciones> {
  const data = preferenciasNotificacionesSchema.parse(input);

  await prisma.$executeRaw`
    UPDATE "Usuario"
    SET
      "alertaAusenciasActiva" = ${data.alertaAusenciasActiva},
      "alertaAusenciasMinimo" = ${data.alertaAusenciasMinimo},
      "alertaCalificacionesActiva" = ${data.alertaCalificacionesActiva},
      "alertaCalificacionesMinimo" = ${data.alertaCalificacionesMinimo},
      "updatedAt" = NOW()
    WHERE "id" = ${usuarioId}
  `;

  return data;
}

function obtenerHoyArgentinaIso(): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date());
}

export async function obtenerResumenNotificacionesInicio(
  usuarioId: string,
  hoyIso: string = obtenerHoyArgentinaIso()
): Promise<{
  nombreUsuario: string;
  preferencias: PreferenciasNotificaciones;
  notificaciones: NotificacionInicio[];
}> {
  const [{ nombreUsuario, preferencias }, cursosDb] = await Promise.all([
    obtenerUsuarioYPreferencias(usuarioId),
    prisma.curso.findMany({
      where: {
        institucion: { usuarioId },
        cicloLectivo: { usuarioId },
      },
      include: {
        institucion: { select: { id: true, nombre: true } },
        cicloLectivo: {
          select: {
            id: true,
            anio: true,
            c1Inicio: true,
            c1Fin: true,
            c2Inicio: true,
            c2Fin: true,
          },
        },
        horarios: { select: { diaSemana: true } },
        diasSinClase: { select: { fecha: true } },
        contenidos: { select: { id: true, fecha: true } },
        alumnos: {
          where: { archivadoAt: null },
          select: {
            id: true,
            apellido: true,
            nombre: true,
            archivadoAt: true,
            ausencias: { select: { fecha: true, tipo: true } },
            calificaciones: { select: { contenidoId: true } },
          },
        },
      },
      orderBy: [
        { cicloLectivo: { anio: "desc" } },
        { anioEscolar: "asc" },
        { division: "asc" },
        { materia: "asc" },
      ],
    }),
  ]);

  if (cursosDb.length === 0) {
    return { nombreUsuario, preferencias, notificaciones: [] };
  }

  // Tomar los cursos del ciclo lectivo más reciente que tenga cursos
  const anioActivo = cursosDb[0].cicloLectivo.anio;
  const cursosCicloActivo = cursosDb.filter(
    (c) => c.cicloLectivo.anio === anioActivo
  );

  const cursosInput: CursoNotificacionInput[] = cursosCicloActivo.map((c) => {
    const diasSemana = [...new Set(c.horarios.map((h) => h.diaSemana))];
    const fechasC1 = generarFechasCursada(c.cicloLectivo, 1, diasSemana);
    const fechasC2 = generarFechasCursada(c.cicloLectivo, 2, diasSemana);
    const fechasCursadaIso = [...fechasC1, ...fechasC2];

    const diasSinClaseIso = c.diasSinClase.map((d) => toIsoDate(d.fecha));
    const contenidos = c.contenidos.map((cont) => ({
      id: cont.id,
      fechaIso: toIsoDate(cont.fecha),
    }));

    const alumnos = c.alumnos.map((al) => {
      const ausenciasPorFecha: Record<
        string,
        "AUSENTE" | "JUSTIFICADA" | "TARDE" | undefined
      > = {};
      for (const aus of al.ausencias) {
        ausenciasPorFecha[toIsoDate(aus.fecha)] = aus.tipo;
      }

      return {
        id: al.id,
        apellido: al.apellido,
        nombre: al.nombre,
        archivado: al.archivadoAt !== null,
        ausenciasPorFecha,
        contenidosCalificadosIds: al.calificaciones.map(
          (cal) => cal.contenidoId
        ),
      };
    });

    return {
      id: c.id,
      etiquetaCurso: `${c.anioEscolar} ${c.division} — ${c.materia}`,
      institucionNombre: c.institucion.nombre,
      fechasCursadaIso,
      diasSinClaseIso,
      contenidos,
      alumnos,
    };
  });

  const notificaciones = calcularNotificacionesInicio({
    cursos: cursosInput,
    preferencias,
    hoyIso,
  });

  return { nombreUsuario, preferencias, notificaciones };
}
