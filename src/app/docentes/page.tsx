import { listarDocentes } from "@/lib/services/institutions-and-cycles";
import { DocentesClient } from "./DocentesClient";

export const dynamic = "force-dynamic";

export default async function DocentesPage() {
  const docentes = await listarDocentes();
  return <DocentesClient docentes={docentes} />;
}
