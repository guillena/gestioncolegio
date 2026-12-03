import { notFound } from "next/navigation";
import { CursoHeader } from "@/components/CursoHeader";
import { requirePageSession } from "@/lib/auth-server";
import { toIsoDate } from "@/lib/domain/ciclo-lectivo";
import { obtenerCursoDetalle } from "@/lib/services/institutions-and-cycles";
import {
  listarTiposActividad,
  obtenerGrillaCalificaciones,
} from "@/lib/services/contents-and-grading";
import { CalificacionesClient } from "./CalificacionesClient";

export const dynamic = "force-dynamic";

export default async function CursoCalificacionesPage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const session = await requirePageSession();
  const { cursoId } = await params;
  const [curso, tipos, grilla] = await Promise.all([
    obtenerCursoDetalle(session.uid, cursoId),
    listarTiposActividad(),
    obtenerGrillaCalificaciones(session.uid, cursoId),
  ]);
  if (!curso || !grilla) notFound();

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <CursoHeader curso={curso} />
      <CalificacionesClient
        cursoId={curso.id}
        cicloRangos={{
          c1Inicio: toIsoDate(curso.cicloLectivo.c1Inicio),
          c1Fin: toIsoDate(curso.cicloLectivo.c1Fin),
          c2Inicio: toIsoDate(curso.cicloLectivo.c2Inicio),
          c2Fin: toIsoDate(curso.cicloLectivo.c2Fin),
        }}
        unidadesIniciales={curso.unidades}
        tiposIniciales={tipos}
        napsIniciales={curso.naps}
        grilla={grilla}
      />
    </div>
  );
}
