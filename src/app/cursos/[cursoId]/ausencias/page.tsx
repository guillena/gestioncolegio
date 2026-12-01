import { notFound } from "next/navigation";
import { CursoHeader } from "@/components/CursoHeader";
import { obtenerCursoDetalle } from "@/lib/services/institutions-and-cycles";
import { obtenerGrillaAusencias } from "@/lib/services/attendance-tracking";
import { AusenciasClient } from "./AusenciasClient";

export const dynamic = "force-dynamic";

export default async function CursoAusenciasPage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const { cursoId } = await params;
  const [curso, grillaC1, grillaC2] = await Promise.all([
    obtenerCursoDetalle(cursoId),
    obtenerGrillaAusencias(cursoId, 1),
    obtenerGrillaAusencias(cursoId, 2),
  ]);
  if (!curso || !grillaC1 || !grillaC2) notFound();

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <CursoHeader curso={curso} />
      <AusenciasClient
        cursoId={curso.id}
        grillaC1={grillaC1}
        grillaC2={grillaC2}
      />
    </div>
  );
}
