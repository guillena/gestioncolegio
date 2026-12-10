import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarRange,
  GraduationCap,
  Users,
} from "lucide-react";
import { requirePageSession } from "@/lib/auth-server";
import {
  listarCiclosLectivos,
  listarCursos,
  listarDocentes,
  listarInstituciones,
} from "@/lib/services/institutions-and-cycles";
import { obtenerPreferenciasNotificaciones } from "@/lib/services/notificaciones-inicio";
import { ConfiguracionNotificacionesClient } from "./ConfiguracionNotificacionesClient";

export const dynamic = "force-dynamic";

export default async function ConfiguracionPage() {
  const session = await requirePageSession();
  const [cursos, instituciones, ciclos, docentes, preferencias] =
    await Promise.all([
      listarCursos(session.uid),
      listarInstituciones(session.uid),
      listarCiclosLectivos(session.uid),
      listarDocentes(session.uid),
      obtenerPreferenciasNotificaciones(session.uid),
    ]);

  const cards = [
    {
      href: "/cursos",
      titulo: "Cursos",
      descripcion: "Creá cursos, asigná materias y configurá días y horarios.",
      cantidad: `${cursos.length} ${cursos.length === 1 ? "curso" : "cursos"}`,
      Icon: GraduationCap,
    },
    {
      href: "/colegios",
      titulo: "Colegios",
      descripcion: "Agregá o editá las instituciones donde dictás clases.",
      cantidad: `${instituciones.length} ${
        instituciones.length === 1 ? "colegio" : "colegios"
      }`,
      Icon: Building2,
    },
    {
      href: "/ciclos",
      titulo: "Ciclos Lectivos",
      descripcion: "Definí las fechas de inicio y fin de cada cuatrimestre.",
      cantidad: `${ciclos.length} ${ciclos.length === 1 ? "ciclo" : "ciclos"}`,
      Icon: CalendarRange,
    },
    {
      href: "/docentes",
      titulo: "Docentes",
      descripcion: "Gestioná el listado de profesores asociados a tus cursos.",
      cantidad: `${docentes.length} ${
        docentes.length === 1 ? "docente" : "docentes"
      }`,
      Icon: Users,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="space-y-1.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al Inicio
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Configuración
        </h1>
        <p className="text-sm text-[#475569]">
          Administrá tus cursos, colegios, ciclos lectivos, docentes y las
          alertas del Inicio.
        </p>
      </div>

      <section
        aria-label="Secciones de administración"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {cards.map(({ href, titulo, descripcion, cantidad, Icon }) => (
          <Link
            key={href}
            href={href}
            data-testid={`config-card-${href.slice(1)}`}
            className="group flex items-start justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs hover:border-brand-primary hover:shadow-md transition-all"
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-primary shrink-0 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                <Icon className="h-5 w-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-[#0F172A] group-hover:text-brand-primary transition-colors">
                    {titulo}
                  </h2>
                  <span className="rounded-full bg-brand-bg px-2.5 py-0.5 text-xs font-medium text-[#475569] tabular-nums">
                    {cantidad}
                  </span>
                </div>
                <p className="text-sm text-[#475569] leading-snug">
                  {descripcion}
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-brand-primary shrink-0 mt-1 transition-colors" />
          </Link>
        ))}
      </section>

      <ConfiguracionNotificacionesClient inicial={preferencias} />
    </div>
  );
}
