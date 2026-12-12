import { requirePageSession } from "@/lib/auth-server";
import { listarDatosBuscadorTrayectoria } from "@/lib/services/trayectoria";
import { BuscadorTrayectoriaClient } from "./BuscadorTrayectoriaClient";

export const dynamic = "force-dynamic";

export default async function TrayectoriaBuscadorPage() {
  const session = await requirePageSession();
  const datos = await listarDatosBuscadorTrayectoria(session.uid);

  return (
    <BuscadorTrayectoriaClient
      alumnos={datos.alumnos}
      ciclos={datos.ciclos}
      instituciones={datos.instituciones}
    />
  );
}
