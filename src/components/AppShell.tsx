"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarCheck2,
  ClipboardCheck,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  TrendingUp,
  UserCircle,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const STORAGE_KEY = "gestion_colegio_sidebar_collapsed";

const navItems = [
  { href: "/", label: "Inicio", icon: LayoutDashboard },
  { href: "/asistencias", label: "Asistencias", icon: CalendarCheck2 },
  { href: "/calificaciones", label: "Calificaciones", icon: ClipboardCheck },
  { href: "/trayectoria", label: "Trayectoria", icon: TrendingUp },
  { href: "/informe-final", label: "Informe Final", icon: FileText },
  { href: "/configuracion", label: "Configuración", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!pendingHref) return;
    const timer = window.setTimeout(() => setPendingHref(null), 10000);
    return () => window.clearTimeout(timer);
  }, [pendingHref]);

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

  const handleNavClick = (href: string) => {
    setDrawerOpen(false);
    if (href !== pathname) {
      setPendingHref(href);
    }
  };

  const handleContainerClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
    if (!anchor || anchor.hasAttribute("download") || anchor.target === "_blank") {
      return;
    }
    try {
      const url = new URL(anchor.href, window.location.origin);
      if (
        url.origin === window.location.origin &&
        !url.pathname.startsWith("/api/") &&
        url.pathname !== pathname
      ) {
        setPendingHref(url.pathname);
      }
    } catch {
      // Ignore malformed URLs
    }
  };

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

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/asistencias") {
      return (
        pathname === "/asistencias" ||
        /^\/cursos\/[^/]+\/(asistencias|ausencias)(\/|$)/.test(pathname)
      );
    }
    if (href === "/calificaciones") {
      return (
        pathname === "/calificaciones" ||
        /^\/cursos\/[^/]+\/calificaciones(\/|$)/.test(pathname)
      );
    }
    if (href === "/trayectoria") {
      return (
        pathname === "/trayectoria" ||
        /^\/cursos\/[^/]+\/alumnos\/[^/]+\/trayectoria(\/|$)/.test(pathname)
      );
    }
    if (href === "/informe-final") {
      return (
        pathname === "/informe-final" ||
        /^\/cursos\/[^/]+\/informe-final(\/|$)/.test(pathname)
      );
    }
    if (href === "/configuracion") {
      return (
        pathname.startsWith("/configuracion") ||
        pathname === "/cursos" ||
        pathname.startsWith("/colegios") ||
        pathname.startsWith("/ciclos") ||
        pathname.startsWith("/docentes")
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <div
      onClickCapture={handleContainerClickCapture}
      className="min-h-screen bg-brand-bg text-[#0F172A] flex flex-col lg:flex-row"
    >
      {/* Barra superior de progreso inmediato al navegar */}
      {pendingHref && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 z-[60] h-1 bg-brand-primary/15 overflow-hidden"
        >
          <div className="h-full w-1/2 bg-brand-primary animate-nav-progress" />
        </div>
      )}

      {/* Mobile / Tablet Topbar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3">
        <Link
          href="/"
          onClick={() => handleNavClick("/")}
          className="flex items-center gap-2.5 font-semibold text-[#0F172A]"
        >
          <BrandLogo size={32} className="h-8 w-8 shrink-0" />
          <span className="font-bold tracking-tight">Sin Planilla</span>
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
              onClick={() => handleNavClick("/")}
              title="Sin Planilla"
              className="flex items-center gap-2.5 font-semibold text-[#0F172A] min-w-0"
            >
              <BrandLogo size={36} className="h-9 w-9 shrink-0" />
              <div className={`leading-tight min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
                <div className="text-sm font-bold tracking-tight truncate">Sin Planilla</div>
                <div className="text-[11px] font-normal text-[#475569] truncate">
                  Menos planilla. Más tiempo.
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
              const isPending = pendingHref === item.href;
              const active = isPending || (!pendingHref && isActive(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  onClick={() => handleNavClick(item.href)}
                  className={`flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors ${
                    collapsed ? "lg:justify-center lg:px-2 gap-3 px-3" : "gap-3 px-3"
                  } ${
                    active
                      ? "bg-brand-primary-soft text-brand-primary"
                      : "text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
                  }`}
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                  ) : (
                    <Icon className="h-4 w-4 shrink-0" />
                  )}
                  <span className={collapsed ? "lg:hidden" : ""}>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-[#E2E8F0] p-3 space-y-1">
            <Link
              href="/cuenta"
              title="Mi cuenta"
              onClick={() => handleNavClick("/cuenta")}
              className={`flex items-center rounded-lg py-2 text-sm font-medium transition-colors ${
                collapsed ? "lg:justify-center lg:px-2 gap-3 px-3" : "gap-3 px-3"
              } ${
                pendingHref === "/cuenta" || (!pendingHref && isActive("/cuenta"))
                  ? "bg-brand-primary-soft text-brand-primary"
                  : "text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
              }`}
            >
              {pendingHref === "/cuenta" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <UserCircle className="h-4 w-4 shrink-0" />
              )}
              <span className={collapsed ? "lg:hidden" : ""}>Mi cuenta</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className={`w-full flex items-center rounded-lg py-2 text-sm font-medium text-[#475569] hover:bg-brand-alert-soft hover:text-brand-alert-text transition-colors disabled:opacity-60 ${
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

      <main className="relative flex-1 min-w-0">
        {pendingHref && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-20 flex items-start justify-center bg-brand-bg/70 backdrop-blur-[1px] pt-20"
          >
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 shadow-sm">
              <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
              <span className="text-sm font-medium text-[#0F172A]">Cargando...</span>
            </div>
          </div>
        )}
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
