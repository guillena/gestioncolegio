import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { generarPdfTrayectoriaAlumno } from "@/lib/services/trayectoria-pdf";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ cursoId: string; alumnoId: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { cursoId, alumnoId } = await context.params;
  const result = await generarPdfTrayectoriaAlumno(
    session.uid,
    cursoId,
    alumnoId
  );

  if (!result) {
    return NextResponse.json(
      { error: "Alumno o curso no encontrado" },
      { status: 404 }
    );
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
