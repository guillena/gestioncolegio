import { notFound } from "next/navigation";
import { CursoHeader } from "@/components/CursoHeader";
import { requirePageSession } from "@/lib/auth-server";
import { obtenerHoyArgentinaIso } from "@/lib/domain/ciclo-lectivo";
import { obtenerCursoDetalle } from "@/lib/services/institutions-and-cycles";
import { obtenerGrillaAusencias } from "@/lib/services/attendance-tracking";
import { AusenciasClient } from "../ausencias/AusenciasClient";

export const dynamic = "force-dynamic";

export default async function CursoAsistenciasPage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const session = await requirePageSession();
  const { cursoId } = await params;
  const [curso, grillaC1, grillaC2] = await Promise.all([
    obtenerCursoDetalle(session.uid, cursoId),
    obtenerGrillaAusencias(session.uid, cursoId, 1),
    obtenerGrillaAusencias(session.uid, cursoId, 2),
  ]);
  if (!curso || !grillaC1 || !grillaC2) notFound();

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <CursoHeader curso={curso} />
      <AusenciasClient
        cursoId={curso.id}
        grillaC1={grillaC1}
        grillaC2={grillaC2}
        hoyIso={obtenerHoyArgentinaIso()}
      />
    </div>
  );
}
