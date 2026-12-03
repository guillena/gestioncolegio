import { notFound } from "next/navigation";
import { CursoHeader } from "@/components/CursoHeader";
import { requirePageSession } from "@/lib/auth-server";
import { toIsoDate } from "@/lib/domain/ciclo-lectivo";
import { obtenerCursoDetalle } from "@/lib/services/institutions-and-cycles";
import { obtenerInformeFinalCurso } from "@/lib/services/final-report";
import { InformeFinalClient } from "./InformeFinalClient";

export const dynamic = "force-dynamic";

export default async function CursoInformeFinalPage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const session = await requirePageSession();
  const { cursoId } = await params;
  const [curso, informe] = await Promise.all([
    obtenerCursoDetalle(session.uid, cursoId),
    obtenerInformeFinalCurso(session.uid, cursoId),
  ]);
  if (!curso || !informe) notFound();

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <CursoHeader curso={curso} />
      <InformeFinalClient informe={informe} fechaHoyIso={toIsoDate(new Date())} />
    </div>
  );
}
