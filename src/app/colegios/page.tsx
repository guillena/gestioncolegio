import { requirePageSession } from "@/lib/auth-server";
import { listarInstituciones } from "@/lib/services/institutions-and-cycles";
import { ColegiosClient } from "./ColegiosClient";

export const dynamic = "force-dynamic";

export default async function ColegiosPage() {
  const session = await requirePageSession();
  const instituciones = await listarInstituciones(session.uid);
  return <ColegiosClient instituciones={instituciones} />;
}
