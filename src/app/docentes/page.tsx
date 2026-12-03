import { requirePageSession } from "@/lib/auth-server";
import { listarDocentes } from "@/lib/services/institutions-and-cycles";
import { DocentesClient } from "./DocentesClient";

export const dynamic = "force-dynamic";

export default async function DocentesPage() {
  const session = await requirePageSession();
  const docentes = await listarDocentes(session.uid);
  return <DocentesClient docentes={docentes} />;
}
