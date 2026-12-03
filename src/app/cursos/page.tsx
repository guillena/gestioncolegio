import { requirePageSession } from "@/lib/auth-server";
import {
  listarCiclosLectivos,
  listarCursos,
  listarDocentes,
  listarInstituciones,
} from "@/lib/services/institutions-and-cycles";
import { CursosClient } from "./CursosClient";

export const dynamic = "force-dynamic";

export default async function CursosPage() {
  const session = await requirePageSession();
  const [cursos, instituciones, ciclos, docentes] = await Promise.all([
    listarCursos(session.uid),
    listarInstituciones(session.uid),
    listarCiclosLectivos(session.uid),
    listarDocentes(session.uid),
  ]);

  return (
    <CursosClient
      cursos={cursos}
      instituciones={instituciones.map((i) => ({ id: i.id, label: i.nombre }))}
      ciclos={ciclos.map((c) => ({ id: c.id, label: `Ciclo ${c.anio}` }))}
      docentes={docentes.map((d) => ({
        id: d.id,
        label: `${d.apellido}, ${d.nombre}`,
      }))}
    />
  );
}
