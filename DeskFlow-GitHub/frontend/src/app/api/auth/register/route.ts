import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/lib/validation";

const API = process.env.API_INTERNAL_URL || "http://localhost:3000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({
        success: false,
        message: "Please correct the registration fields.",
        errors: validation.error.flatten().fieldErrors,
      }, { status: 400 });
    }

    const upstream = await fetch(`${API}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validation.data),
      cache: "no-store",
    });

    const result = await upstream.json();

    return NextResponse.json(result, { status: upstream.status });
  } catch {
    return NextResponse.json({
      success: false,
      message: "Registration service unavailable.",
    }, { status: 503 });
  }
}
