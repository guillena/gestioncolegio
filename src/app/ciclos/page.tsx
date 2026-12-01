import { listarCiclosLectivos } from "@/lib/services/institutions-and-cycles";
import { CiclosClient } from "./CiclosClient";

export const dynamic = "force-dynamic";

export default async function CiclosPage() {
  const ciclos = await listarCiclosLectivos();
  return <CiclosClient ciclos={ciclos} />;
}
