import { redirect } from "next/navigation";
import { requirePageSession } from "@/lib/auth-server";
import { getUserProfile } from "@/lib/services/accounts";
import { CuentaClient } from "./CuentaClient";

export const dynamic = "force-dynamic";

export default async function CuentaPage() {
  const session = await requirePageSession();
  const profile = await getUserProfile(session.uid);
  if (!profile) {
    redirect("/login");
  }

  return (
    <CuentaClient
      initialProfile={{
        nombre: profile.nombre,
        login: profile.login,
      }}
    />
  );
}
