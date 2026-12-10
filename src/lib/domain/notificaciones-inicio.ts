export interface PreferenciasNotificaciones {
  alertaAusenciasActiva: boolean;
  alertaAusenciasMinimo: number;
  alertaCalificacionesActiva: boolean;
  alertaCalificacionesMinimo: number;
}

export const PREFERENCIAS_NOTIFICACIONES_DEFAULT: PreferenciasNotificaciones = {
  alertaAusenciasActiva: true,
  alertaAusenciasMinimo: 4,
  alertaCalificacionesActiva: true,
  alertaCalificacionesMinimo: 3,
};

export type TipoAusenciaRegistro = "AUSENTE" | "JUSTIFICADA" | "TARDE";

export interface AlumnoNotificacionInput {
  id: string;
  apellido: string;
  nombre: string;
  archivado: boolean;
  ausenciasPorFecha: Record<string, TipoAusenciaRegistro | undefined>;
  contenidosCalificadosIds: Set<string> | string[];
}

export interface ContenidoNotificacionInput {
  id: string;
  fechaIso: string;
}

export interface CursoNotificacionInput {
  id: string;
  etiquetaCurso: string; // ej. "3° A — Matemática"
  institucionNombre: string;
  fechasCursadaIso: string[];
  diasSinClaseIso: Set<string> | string[];
  contenidos: ContenidoNotificacionInput[];
  alumnos: AlumnoNotificacionInput[];
}

export type TipoNotificacionInicio =
  | "AUSENCIAS_CONSECUTIVAS"
  | "CALIFICACIONES_PENDIENTES";

export interface NotificacionInicio {
  id: string;
  tipo: TipoNotificacionInicio;
  cursoId: string;
  etiquetaCurso: string;
  institucionNombre: string;
  alumnoId: string;
  alumnoNombreCompleto: string;
  cantidad: number;
  href: string;
}

/**
 * Calcula la racha ACTUAL de registros "AUSENTE" recorriendo las fechas
 * efectivas de clase (<= hoyIso y excluyendo días sin clase) desde la más
 * reciente hacia atrás. Cualquier fecha sin registro (presente) o con
 * "JUSTIFICADA" / "TARDE" corta la racha.
 */
export function calcularRachaAusentesActual(params: {
  fechasCursadaIso: string[];
  diasSinClaseIso: Set<string> | string[];
  ausenciasPorFecha: Record<string, TipoAusenciaRegistro | undefined>;
  hoyIso: string;
}): number {
  const { fechasCursadaIso, diasSinClaseIso, ausenciasPorFecha, hoyIso } =
    params;
  const sinClaseSet =
    diasSinClaseIso instanceof Set ? diasSinClaseIso : new Set(diasSinClaseIso);

  const fechasEfectivas = [...fechasCursadaIso]
    .filter((f) => f <= hoyIso && !sinClaseSet.has(f))
    .sort();

  let racha = 0;
  for (let i = fechasEfectivas.length - 1; i >= 0; i--) {
    const fecha = fechasEfectivas[i];
    const tipo = ausenciasPorFecha[fecha];
    if (tipo === "AUSENTE") {
      racha++;
    } else {
      break;
    }
  }

  return racha;
}

/**
 * Calcula todas las notificaciones activas de un listado de cursos según
 * las preferencias del usuario y la fecha actual `hoyIso` (YYYY-MM-DD).
 */
export function calcularNotificacionesInicio(params: {
  cursos: CursoNotificacionInput[];
  preferencias: PreferenciasNotificaciones;
  hoyIso: string;
}): NotificacionInicio[] {
  const { cursos, preferencias, hoyIso } = params;
  const notificaciones: NotificacionInicio[] = [];

  if (
    !preferencias.alertaAusenciasActiva &&
    !preferencias.alertaCalificacionesActiva
  ) {
    return notificaciones;
  }

  for (const curso of cursos) {
    const sinClaseSet =
      curso.diasSinClaseIso instanceof Set
        ? curso.diasSinClaseIso
        : new Set(curso.diasSinClaseIso);

    const contenidosHastaHoy = curso.contenidos.filter(
      (c) => c.fechaIso <= hoyIso
    );

    const alumnosActivos = [...curso.alumnos]
      .filter((a) => !a.archivado)
      .sort((a, b) =>
        `${a.apellido} ${a.nombre}`.localeCompare(
          `${b.apellido} ${b.nombre}`,
          "es",
          { sensitivity: "base" }
        )
      );

    for (const alumno of alumnosActivos) {
      const alumnoNombreCompleto = `${alumno.apellido}, ${alumno.nombre}`;

      if (preferencias.alertaAusenciasActiva) {
        const racha = calcularRachaAusentesActual({
          fechasCursadaIso: curso.fechasCursadaIso,
          diasSinClaseIso: sinClaseSet,
          ausenciasPorFecha: alumno.ausenciasPorFecha,
          hoyIso,
        });
        if (racha >= preferencias.alertaAusenciasMinimo) {
          notificaciones.push({
            id: `aus:${curso.id}:${alumno.id}`,
            tipo: "AUSENCIAS_CONSECUTIVAS",
            cursoId: curso.id,
            etiquetaCurso: curso.etiquetaCurso,
            institucionNombre: curso.institucionNombre,
            alumnoId: alumno.id,
            alumnoNombreCompleto,
            cantidad: racha,
            href: `/cursos/${curso.id}/asistencias`,
          });
        }
      }

      if (
        preferencias.alertaCalificacionesActiva &&
        contenidosHastaHoy.length >= preferencias.alertaCalificacionesMinimo
      ) {
        const calificadosSet =
          alumno.contenidosCalificadosIds instanceof Set
            ? alumno.contenidosCalificadosIds
            : new Set(alumno.contenidosCalificadosIds);

        let pendientes = 0;
        for (const cont of contenidosHastaHoy) {
          if (!calificadosSet.has(cont.id)) {
            pendientes++;
          }
        }

        if (pendientes >= preferencias.alertaCalificacionesMinimo) {
          notificaciones.push({
            id: `cal:${curso.id}:${alumno.id}`,
            tipo: "CALIFICACIONES_PENDIENTES",
            cursoId: curso.id,
            etiquetaCurso: curso.etiquetaCurso,
            institucionNombre: curso.institucionNombre,
            alumnoId: alumno.id,
            alumnoNombreCompleto,
            cantidad: pendientes,
            href: `/cursos/${curso.id}/calificaciones`,
          });
        }
      }
    }
  }

  return notificaciones.sort((a, b) => {
    if (a.tipo !== b.tipo) {
      return a.tipo === "AUSENCIAS_CONSECUTIVAS" ? -1 : 1;
    }
    if (b.cantidad !== a.cantidad) {
      return b.cantidad - a.cantidad;
    }
    const cmpCurso = a.etiquetaCurso.localeCompare(b.etiquetaCurso, "es", {
      sensitivity: "base",
    });
    if (cmpCurso !== 0) return cmpCurso;
    return a.alumnoNombreCompleto.localeCompare(b.alumnoNombreCompleto, "es", {
      sensitivity: "base",
    });
  });
}
