import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { generarPdfAsistenciasCurso } from "@/lib/services/attendance-pdf";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ cursoId: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const cuatParam = request.nextUrl.searchParams.get("cuatrimestre");
  let cuatrimestre: 1 | 2 | undefined;
  if (cuatParam !== null && cuatParam !== "") {
    if (cuatParam === "1") {
      cuatrimestre = 1;
    } else if (cuatParam === "2") {
      cuatrimestre = 2;
    } else {
      return NextResponse.json(
        { error: "El parámetro cuatrimestre debe ser 1 o 2." },
        { status: 400 }
      );
    }
  }

  const fechaParam = request.nextUrl.searchParams.get("fecha");
  const fechaIso =
    fechaParam && /^\d{4}-\d{2}-\d{2}$/.test(fechaParam) ? fechaParam : undefined;

  const { cursoId } = await context.params;
  const result = await generarPdfAsistenciasCurso(session.uid, cursoId, {
    cuatrimestre,
    fechaIso,
  });

  if (!result) {
    return NextResponse.json({ error: "Curso no encontrado" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${result.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
