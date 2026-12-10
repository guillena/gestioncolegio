import { requirePageSession } from "@/lib/auth-server";
import { obtenerResumenNotificacionesInicio } from "@/lib/services/notificaciones-inicio";
import { InicioClient } from "./InicioClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await requirePageSession();
  const { nombreUsuario, notificaciones } =
    await obtenerResumenNotificacionesInicio(session.uid);

  return (
    <InicioClient
      nombreUsuario={nombreUsuario}
      notificaciones={notificaciones}
    />
  );
}
