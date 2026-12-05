import { redirect } from "next/navigation";

export default async function CursoAusenciasRedirectPage({
  params,
}: {
  params: Promise<{ cursoId: string }>;
}) {
  const { cursoId } = await params;
  redirect(`/cursos/${cursoId}/asistencias`);
}
