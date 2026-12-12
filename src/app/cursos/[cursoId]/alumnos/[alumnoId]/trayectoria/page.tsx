import { notFound } from "next/navigation";
import { requirePageSession } from "@/lib/auth-server";
import { obtenerTrayectoriaAlumno } from "@/lib/services/trayectoria";
import { TrayectoriaAlumnoClient } from "./TrayectoriaAlumnoClient";

export const dynamic = "force-dynamic";

export default async function AlumnoTrayectoriaPage({
  params,
  searchParams,
}: {
  params: Promise<{ cursoId: string; alumnoId: string }>;
  searchParams: Promise<{ origen?: string }>;
}) {
  const session = await requirePageSession();
  const [{ cursoId, alumnoId }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const detalle = await obtenerTrayectoriaAlumno(
    session.uid,
    cursoId,
    alumnoId
  );
  if (!detalle) notFound();

  const desdeBuscador = query.origen === "buscador";

  return (
    <TrayectoriaAlumnoClient
      detalle={detalle}
      volverHref={desdeBuscador ? "/trayectoria" : `/cursos/${cursoId}/alumnos`}
      volverLabel={
        desdeBuscador ? "Volver al buscador" : "Volver a alumnos del curso"
      }
    />
  );
}
