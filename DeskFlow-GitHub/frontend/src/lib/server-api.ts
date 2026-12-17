import "server-only";

import { cookies } from "next/headers";

const API_URL =
  process.env.API_INTERNAL_URL || "http://localhost:3000";

export async function serverApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get("deskflow_access")?.value;

  const response = await fetch(`${API_URL}/api/v1/${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "API request failed");
  }

  return result as T;
}
