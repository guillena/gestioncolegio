import { listarInstituciones } from "@/lib/services/institutions-and-cycles";
import { ColegiosClient } from "./ColegiosClient";

export const dynamic = "force-dynamic";

export default async function ColegiosPage() {
  const instituciones = await listarInstituciones();
  return <ColegiosClient instituciones={instituciones} />;
}
