import Link from "next/link";
import {
  Building2,
  CalendarCheck2,
  CalendarRange,
  ClipboardCheck,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
          Gestión Docente por Colegio y Curso
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
          Organizá tus cursos por colegio y ciclo lectivo, tomá asistencia en un clic con
          días auto-generados por cuatrimestre y calificá contenidos con redondeo escolar
          automático.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/colegios"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-brand-primary"
        >
          <Building2 className="h-6 w-6 text-brand-primary" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A] group-hover:text-brand-primary">
            Colegios
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Administrá las escuelas e instituciones donde dictás clases.
          </p>
        </Link>

        <Link
          href="/ciclos"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-brand-primary"
        >
          <CalendarRange className="h-6 w-6 text-brand-primary" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A] group-hover:text-brand-primary">
            Ciclos Lectivos
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Definí las fechas de inicio y fin del 1.º y 2.º cuatrimestre por año.
          </p>
        </Link>

        <Link
          href="/cursos"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-brand-primary"
        >
          <CalendarCheck2 className="h-6 w-6 text-brand-primary" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A] group-hover:text-brand-primary">
            Cursos y Ausencias
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Grilla de asistencia en 1 clic (Ausente, Justificada, Tarde) por horarios de cursada.
          </p>
        </Link>

        <Link
          href="/cursos"
          className="group rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-brand-primary"
        >
          <ClipboardCheck className="h-6 w-6 text-brand-primary" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A] group-hover:text-brand-primary">
            Contenidos y Notas
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Grilla por contenido, notas .25/.50/.75, unidad romana, NAP y promedio por cuatrimestre.
          </p>
        </Link>
      </section>
    </div>
  );
}
