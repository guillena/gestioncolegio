import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { generarPlantillaAlumnosExcel } from "@/lib/services/student-import";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const buffer = await generarPlantillaAlumnosExcel();
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="plantilla_alumnos.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}
