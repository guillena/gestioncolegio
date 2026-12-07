import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { getServerSession } from "@/lib/auth-server";
import { ForbiddenResourceError } from "@/lib/services/ownership";
import { confirmarImportacionAlumnos } from "@/lib/services/student-import";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ cursoId: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { cursoId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  try {
    const result = await confirmarImportacionAlumnos(session.uid, cursoId, body);
    revalidatePath(`/cursos/${cursoId}/alumnos`);
    revalidatePath(`/cursos/${cursoId}/asistencias`);
    revalidatePath(`/cursos/${cursoId}/calificaciones`);
    revalidatePath(`/cursos/${cursoId}/informe-final`);
    revalidatePath("/cursos");
    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (err) {
    if (err instanceof ForbiddenResourceError) {
      return NextResponse.json({ error: "Curso no encontrado" }, { status: 404 });
    }
    if (err instanceof ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message ?? "Datos inválidos." },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json(
      { error: "No se pudieron importar los alumnos." },
      { status: 500 }
    );
  }
}
