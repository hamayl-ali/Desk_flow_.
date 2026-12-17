import { NextRequest, NextResponse } from "next/server";

const API = process.env.API_INTERNAL_URL || "http://localhost:3000";

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get("deskflow_refresh")?.value;

  if (!refreshToken) {
    return NextResponse.json({ message: "Session expired" }, { status: 401 });
  }

  try {
    const upstream = await fetch(`${API}/api/v1/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });

    const result = await upstream.json();

    if (!upstream.ok) {
      const response = NextResponse.json(result, { status: upstream.status });
      response.cookies.set("deskflow_access", "", { path: "/", maxAge: 0 });
      response.cookies.set("deskflow_refresh", "", { path: "/", maxAge: 0 });
      return response;
    }

    const response = NextResponse.json({ success: true });

    response.cookies.set("deskflow_access", result.data.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 900,
    });

    response.cookies.set("deskflow_refresh", result.data.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 604800,
    });

    return response;
  } catch {
    return NextResponse.json({ message: "Refresh failed" }, { status: 503 });
  }
}
