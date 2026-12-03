"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Building2,
  CalendarRange,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle,
  Users,
  X,
} from "lucide-react";

const STORAGE_KEY = "gestion_colegio_sidebar_collapsed";

const navItems = [
  { href: "/", label: "Inicio", icon: LayoutDashboard },
  { href: "/colegios", label: "Colegios", icon: Building2 },
  { href: "/ciclos", label: "Ciclos Lectivos", icon: CalendarRange },
  { href: "/cursos", label: "Cursos", icon: GraduationCap },
  { href: "/docentes", label: "Docentes", icon: Users },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "true") {
        setCollapsed(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (pathname === "/login" || pathname === "/registro") {
    return <>{children}</>;
  }

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setDrawerOpen(false);
      router.push("/login");
      router.refresh();
      setLoggingOut(false);
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col lg:flex-row">
      {/* Mobile / Tablet Topbar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-[#0F172A]">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span>Gestión Colegio</span>
        </Link>
        <button
          type="button"
          aria-label={drawerOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] p-2 text-[#475569] hover:bg-slate-50"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Sidebar (Collapsible on Desktop, Drawer on Tablet/Mobile) */}
      <aside
        data-testid="sidebar"
        data-collapsed={collapsed ? "true" : "false"}
        className={`fixed inset-y-0 left-0 z-50 w-60 transform border-r border-[#E2E8F0] bg-white transition-all duration-200 ease-in-out lg:static lg:translate-x-0 lg:shrink-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "lg:w-16" : "lg:w-60"}`}
      >
        <div className="flex h-full flex-col">
          <div
            className={`flex items-center border-b border-[#E2E8F0] py-4 ${
              collapsed ? "lg:justify-center lg:px-2 px-5 justify-between" : "justify-between px-5"
            }`}
          >
            <Link
              href="/"
              onClick={() => setDrawerOpen(false)}
              title="Gestión Colegio"
              className="flex items-center gap-2.5 font-semibold text-[#0F172A] min-w-0"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className={`leading-tight ${collapsed ? "lg:hidden" : ""}`}>
                <div className="text-sm font-semibold truncate">Gestión Colegio</div>
                <div className="text-xs font-normal text-[#475569] truncate">
                  Ausencias y Notas
                </div>
              </div>
            </Link>

            <button
              type="button"
              aria-label="Cerrar menú lateral"
              onClick={() => setDrawerOpen(false)}
              className="rounded-md p-1 text-[#475569] hover:bg-slate-100 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>

            {!collapsed && (
              <button
                type="button"
                aria-label="Colapsar menú"
                title="Colapsar menú"
                onClick={toggleCollapsed}
                className="hidden lg:inline-flex rounded-md p-1.5 text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            )}
          </div>

          {collapsed && (
            <div className="hidden lg:flex justify-center border-b border-[#E2E8F0] py-2">
              <button
                type="button"
                aria-label="Ampliar menú"
                title="Ampliar menú"
                onClick={toggleCollapsed}
                className="inline-flex rounded-md p-1.5 text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            </div>
          )}

          <nav className="flex-1 space-y-1 p-3" aria-label="Navegación principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors ${
                    collapsed ? "lg:justify-center lg:px-2 gap-3 px-3" : "gap-3 px-3"
                  } ${
                    active
                      ? "bg-blue-50 text-[#2563EB]"
                      : "text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className={collapsed ? "lg:hidden" : ""}>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-[#E2E8F0] p-3 space-y-1">
            <Link
              href="/cuenta"
              title="Mi cuenta"
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center rounded-lg py-2 text-sm font-medium transition-colors ${
                collapsed ? "lg:justify-center lg:px-2 gap-3 px-3" : "gap-3 px-3"
              } ${
                isActive("/cuenta")
                  ? "bg-blue-50 text-[#2563EB]"
                  : "text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
              }`}
            >
              <UserCircle className="h-4 w-4 shrink-0" />
              <span className={collapsed ? "lg:hidden" : ""}>Mi cuenta</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className={`w-full flex items-center rounded-lg py-2 text-sm font-medium text-[#475569] hover:bg-red-50 hover:text-red-700 transition-colors disabled:opacity-60 ${
                collapsed ? "lg:justify-center lg:px-2 gap-3 px-3" : "gap-3 px-3"
              }`}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span className={collapsed ? "lg:hidden" : ""}>
                {loggingOut ? "Saliendo..." : "Cerrar sesión"}
              </span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
