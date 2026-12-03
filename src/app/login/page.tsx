"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, GraduationCap, Lock, LogIn } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Usuario o contraseña incorrectos.");
        setLoading(false);
        return;
      }
      const next = searchParams.get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB] text-white">
            <GraduationCap className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-semibold text-[#0F172A]">
            Gestión Colegio
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Iniciá sesión para acceder a cursos, ausencias, calificaciones e informes.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-amber-200 bg-[#FEF3C7] px-3.5 py-2.5 text-sm text-[#92400E]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Usuario
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
          <p className="text-center text-sm text-[#475569]">
            ¿Todavía no tenés cuenta?{" "}
            <Link
              href="/registro"
              className="font-medium text-[#2563EB] hover:underline"
            >
              Crear cuenta
            </Link>
          </p>
          <div className="flex justify-center">
            <a
              href="https://www.sinplanilla.com"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#2563EB] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a sinplanilla.com</span>
            </a>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#475569]">
            <Lock className="h-3.5 w-3.5" />
            <span>Acceso restringido para datos académicos</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-sm text-[#475569]">
          Cargando...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
