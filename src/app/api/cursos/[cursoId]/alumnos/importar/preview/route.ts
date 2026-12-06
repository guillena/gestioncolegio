import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";
import { ForbiddenResourceError } from "@/lib/services/ownership";
import { previsualizarImportacionAlumnos } from "@/lib/services/student-import";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ cursoId: string }> }
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { cursoId } = await context.params;
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Debe enviar un formulario con el archivo Excel." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "Debe seleccionar un archivo .xlsx." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "El archivo está vacío o supera el límite de 5 MB." },
      { status: 400 }
    );
  }

  const sheetNameRaw = formData.get("sheetName");
  const sheetName =
    typeof sheetNameRaw === "string" && sheetNameRaw.trim()
      ? sheetNameRaw.trim()
      : undefined;

  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await previsualizarImportacionAlumnos(
      session.uid,
      cursoId,
      Buffer.from(arrayBuffer),
      sheetName
    );
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof ForbiddenResourceError) {
      return NextResponse.json({ error: "Curso no encontrado" }, { status: 404 });
    }
    console.error(err);
    return NextResponse.json(
      { error: "No se pudo analizar el archivo Excel." },
      { status: 500 }
    );
  }
}
