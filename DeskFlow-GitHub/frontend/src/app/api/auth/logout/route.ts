import { NextRequest, NextResponse } from "next/server";

const API = process.env.API_INTERNAL_URL || "http://localhost:3000";

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get("deskflow_refresh")?.value;

  if (refreshToken) {
    try {
      await fetch(`${API}/api/v1/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Cookies are still cleared if the API is unavailable.
    }
  }

  const response = NextResponse.json({ success: true });

  response.cookies.set("deskflow_access", "", {
    httpOnly: true, path: "/", maxAge: 0,
  });

  response.cookies.set("deskflow_refresh", "", {
    httpOnly: true, path: "/", maxAge: 0,
  });

  return response;
}
