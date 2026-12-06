import { NextResponse } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth";
import { AccountValidationError, registerAccount } from "@/lib/services/accounts";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      nombre?: string;
      apellido?: string;
      login?: string;
      password?: string;
      nombreColegio?: string;
    };

    const result = await registerAccount({
      nombre: typeof body.nombre === "string" ? body.nombre : "",
      apellido: typeof body.apellido === "string" ? body.apellido : "",
      login: typeof body.login === "string" ? body.login : "",
      password: typeof body.password === "string" ? body.password : "",
      nombreColegio: typeof body.nombreColegio === "string" ? body.nombreColegio : "",
    });

    const token = await createSessionToken({
      id: result.usuario.id,
      login: result.usuario.login,
    });

    const response = NextResponse.json(
      {
        ok: true,
        user: result.usuario,
      },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    return response;
  } catch (err) {
    if (err instanceof AccountValidationError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : "Error interno al registrar cuenta.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
