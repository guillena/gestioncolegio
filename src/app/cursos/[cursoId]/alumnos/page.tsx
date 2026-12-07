import { notFound } from "next/navigation";
import { CursoHeader } from "@/components/CursoHeader";
import { requirePageSession } from "@/lib/auth-server";
import { obtenerCursoDetalle } from "@/lib/services/institutions-and-cycles";
import { listarAlumnosCurso } from "@/lib/services/students";
import { AlumnosCursoClient } from "./AlumnosCursoClient";

export const dynamic = "force-dynamic";

export default async function CursoAlumnosPage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const session = await requirePageSession();
  const { cursoId } = await params;
  const [curso, nomina] = await Promise.all([
    obtenerCursoDetalle(session.uid, cursoId),
    listarAlumnosCurso(session.uid, cursoId),
  ]);

  if (!curso || !nomina) notFound();

  return (
    <div className="mx-auto max-w-[1440px] space-y-6">
      <CursoHeader curso={curso} />
      <AlumnosCursoClient
        cursoId={curso.id}
        activos={nomina.activos}
        archivados={nomina.archivados}
      />
    </div>
  );
}
