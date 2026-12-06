"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, UserPlus } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { PasswordInput } from "@/components/PasswordInput";

export default function RegistroPage() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [nombreColegio, setNombreColegio] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmacion) {
      setError("La contraseña y su confirmación no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, apellido, nombreColegio, login, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "No se pudo completar el registro.");
        setLoading(false);
        return;
      }
      router.push("/cursos");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col items-center text-center">
          <BrandLogo size={56} className="h-14 w-14" />
          <p className="mt-3 text-base font-bold tracking-tight text-[#0F172A]">
            Sin Planilla
          </p>
          <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-brand-primary">
            Menos planilla. Más tiempo.
          </p>
          <h1 className="mt-3 text-xl font-semibold text-[#0F172A]">
            Crear cuenta
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Al registrarte configuramos automáticamente tu colegio y el ciclo lectivo actual.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-brand-alert/30 bg-brand-alert-soft px-3.5 py-2.5 text-sm text-brand-alert-text"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="reg-nombre"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Nombre
              </label>
              <input
                id="reg-nombre"
                type="text"
                autoComplete="given-name"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. María"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-apellido"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Apellido
              </label>
              <input
                id="reg-apellido"
                type="text"
                autoComplete="family-name"
                required
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                placeholder="Ej. Gómez"
                className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-colegio"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Nombre del colegio
            </label>
            <input
              id="reg-colegio"
              type="text"
              required
              value={nombreColegio}
              onChange={(e) => setNombreColegio(e.target.value)}
              placeholder="Ej. EES N.º 15"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reg-login"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Usuario (login)
            </label>
            <input
              id="reg-login"
              type="text"
              autoComplete="username"
              required
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              placeholder="ej. mgomez"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-brand-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Contraseña
              </label>
              <PasswordInput
                id="reg-password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mín. 6 caracteres"
              />
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Confirmar contraseña
              </label>
              <PasswordInput
                id="reg-confirm"
                autoComplete="new-password"
                required
                minLength={6}
                value={confirmacion}
                onChange={(e) => setConfirmacion(e.target.value)}
                placeholder="Repetir contraseña"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-primary-hover disabled:opacity-60 transition-colors"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Creando cuenta..." : "Registrarme"}
          </button>
        </form>

        <div className="space-y-3 text-center text-sm text-[#475569] border-t border-[#E2E8F0] pt-4">
          <p>
            ¿Ya tenés cuenta?{" "}
            <Link href="/login" className="font-medium text-brand-primary hover:underline">
              Iniciar sesión
            </Link>
          </p>
          <div className="flex justify-center">
            <a
              href="https://www.sinplanilla.com"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-brand-primary transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a sinplanilla.com</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
