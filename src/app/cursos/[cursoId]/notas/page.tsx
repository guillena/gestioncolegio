import { notFound } from "next/navigation";
import { CursoHeader } from "@/components/CursoHeader";
import { requirePageSession } from "@/lib/auth-server";
import { obtenerCursoDetalle } from "@/lib/services/institutions-and-cycles";
import { obtenerNotasCurso } from "@/lib/services/course-notes";
import { NotasCursoClient } from "./NotasCursoClient";

export const dynamic = "force-dynamic";

export default async function CursoNotasPage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const session = await requirePageSession();
  const { cursoId } = await params;
  const [curso, notasData] = await Promise.all([
    obtenerCursoDetalle(session.uid, cursoId),
    obtenerNotasCurso(session.uid, cursoId),
  ]);
  if (!curso || !notasData) notFound();

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <CursoHeader curso={curso} />
      <NotasCursoClient
        cursoId={curso.id}
        initialNotas={notasData.notas}
        initialUpdatedAtIso={notasData.notasUpdatedAtIso}
      />
    </div>
  );
}
