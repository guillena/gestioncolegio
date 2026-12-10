import { redirect } from "next/navigation";
import {
  SelectorCursoSeccion,
  type SeccionCursoDestino,
} from "@/components/SelectorCursoSeccion";
import { requirePageSession } from "@/lib/auth-server";
import {
  listarCiclosLectivos,
  listarCursos,
  listarInstituciones,
} from "@/lib/services/institutions-and-cycles";

export async function renderSelectorCursoPage(seccion: SeccionCursoDestino) {
  const session = await requirePageSession();
  const [cursos, instituciones, ciclos] = await Promise.all([
    listarCursos(session.uid),
    listarInstituciones(session.uid),
    listarCiclosLectivos(session.uid),
  ]);

  if (cursos.length === 1) {
    redirect(`/cursos/${cursos[0].id}/${seccion}`);
  }

  return (
    <SelectorCursoSeccion
      seccion={seccion}
      cursos={cursos.map((c) => ({
        id: c.id,
        anioEscolar: c.anioEscolar,
        division: c.division,
        materia: c.materia,
        institucion: { id: c.institucion.id, nombre: c.institucion.nombre },
        cicloLectivo: { id: c.cicloLectivo.id, anio: c.cicloLectivo.anio },
        horarios: c.horarios.map((h) => ({
          id: h.id,
          diaSemana: h.diaSemana,
          horaInicio: h.horaInicio,
          horaFin: h.horaFin,
        })),
      }))}
      instituciones={instituciones.map((i) => ({ id: i.id, label: i.nombre }))}
      ciclos={ciclos.map((c) => ({ id: c.id, label: `Ciclo ${c.anio}` }))}
    />
  );
}
