import { requirePageSession } from "@/lib/auth-server";
import { listarCiclosLectivos } from "@/lib/services/institutions-and-cycles";
import { CiclosClient } from "./CiclosClient";

export const dynamic = "force-dynamic";

export default async function CiclosPage() {
  const session = await requirePageSession();
  const ciclos = await listarCiclosLectivos(session.uid);
  return <CiclosClient ciclos={ciclos} />;
}
