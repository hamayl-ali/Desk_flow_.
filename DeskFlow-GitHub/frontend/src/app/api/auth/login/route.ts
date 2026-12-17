import { NextRequest, NextResponse } from "next/server";
import { loginSchema } from "@/lib/validation";

const API = process.env.API_INTERNAL_URL || "http://localhost:3000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        message: "Please check your login details.",
        errors: validation.error.flatten().fieldErrors,
      }, { status: 400 });
    }

    const upstream = await fetch(`${API}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validation.data),
      cache: "no-store",
    });

    const result = await upstream.json();

    if (!upstream.ok) {
      return NextResponse.json(result, { status: upstream.status });
    }

    const response = NextResponse.json({
      success: true,
      user: result.data.user,
    });

    const secure = process.env.NODE_ENV === "production";

    response.cookies.set("deskflow_access", result.data.accessToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 900,
    });

    response.cookies.set("deskflow_refresh", result.data.refreshToken, {
      httpOnly: true,
      secure,
      sameSite: "lax",
      path: "/",
      maxAge: 604800,
    });

    return response;
  } catch {
    return NextResponse.json({
      success: false,
      message: "Unable to connect to DeskFlow API.",
    }, { status: 503 });
  }
}
