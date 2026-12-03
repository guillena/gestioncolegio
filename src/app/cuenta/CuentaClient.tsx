"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { KeyRound, Save, UserCircle } from "lucide-react";
import {
  actualizarPasswordAction,
  actualizarPerfilAction,
} from "@/app/actions";

export function CuentaClient({
  initialProfile,
}: {
  initialProfile: { nombre: string; login: string };
}) {
  const router = useRouter();
  const [nombre, setNombre] = useState(initialProfile.nombre);
  const [login, setLogin] = useState(initialProfile.login);
  const [profileMsg, setProfileMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [profilePending, startProfileTransition] = useTransition();

  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [passMsg, setPassMsg] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [passPending, startPassTransition] = useTransition();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    startProfileTransition(async () => {
      const res = await actualizarPerfilAction({ nombre, login });
      if (!res.ok) {
        setProfileMsg({
          type: "error",
          text: res.error ?? "No se pudo actualizar el perfil.",
        });
        return;
      }
      if (res.data) {
        setNombre(res.data.nombre);
        setLogin(res.data.login);
      }
      setProfileMsg({
        type: "ok",
        text: "Datos de cuenta actualizados correctamente.",
      });
      router.refresh();
    });
  };

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    startPassTransition(async () => {
      const res = await actualizarPasswordAction({
        passwordActual,
        passwordNueva,
        confirmacion,
      });
      if (!res.ok) {
        setPassMsg({
          type: "error",
          text: res.error ?? "No se pudo actualizar la contraseña.",
        });
        return;
      }
      setPasswordActual("");
      setPasswordNueva("");
      setConfirmacion("");
      setPassMsg({
        type: "ok",
        text: "Contraseña actualizada correctamente.",
      });
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#0F172A]">Mi cuenta</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Actualizá tu nombre, usuario de inicio de sesión o contraseña.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <UserCircle className="h-5 w-5 text-brand-primary" />
            <h2 className="text-base font-semibold text-[#0F172A]">
              Datos personales y acceso
            </h2>
          </div>

          {profileMsg && (
            <div
              role="alert"
              className={`rounded-lg border px-3.5 py-2.5 text-sm ${
                profileMsg.type === "ok"
                  ? "border-brand-support/40 bg-brand-support-soft text-brand-support-text"
                  : "border-amber-200 bg-[#FEF3C7] text-[#92400E]"
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label
                htmlFor="cuenta-nombre"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Nombre completo
              </label>
              <input
                id="cuenta-nombre"
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cuenta-login"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Usuario (login)
              </label>
              <input
                id="cuenta-login"
                type="text"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={profilePending}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60 transition-colors"
            >
              <Save className="h-4 w-4" />
              {profilePending ? "Guardando..." : "Guardar datos"}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-brand-primary" />
            <h2 className="text-base font-semibold text-[#0F172A]">
              Cambiar contraseña
            </h2>
          </div>

          {passMsg && (
            <div
              role="alert"
              className={`rounded-lg border px-3.5 py-2.5 text-sm ${
                passMsg.type === "ok"
                  ? "border-brand-support/40 bg-brand-support-soft text-brand-support-text"
                  : "border-amber-200 bg-[#FEF3C7] text-[#92400E]"
              }`}
            >
              {passMsg.text}
            </div>
          )}

          <form onSubmit={handleSavePassword} className="space-y-4">
            <div>
              <label
                htmlFor="cuenta-pass-actual"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Contraseña actual
              </label>
              <input
                id="cuenta-pass-actual"
                type="password"
                autoComplete="current-password"
                required
                value={passwordActual}
                onChange={(e) => setPasswordActual(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cuenta-pass-nueva"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Nueva contraseña
              </label>
              <input
                id="cuenta-pass-nueva"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cuenta-pass-confirm"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Confirmar nueva contraseña
              </label>
              <input
                id="cuenta-pass-confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmacion}
                onChange={(e) => setConfirmacion(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={passPending}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60 transition-colors"
            >
              <KeyRound className="h-4 w-4" />
              {passPending ? "Actualizando..." : "Actualizar contraseña"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
