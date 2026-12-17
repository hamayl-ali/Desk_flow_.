"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Zap } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subdomain: form.get("subdomain"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Login failed");
      toast.success("Welcome back!");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid place-items-center p-5">
      <div className="panel w-full max-w-md p-8">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold mb-8">
          <Zap className="text-violet-400" /> DeskFlow
        </Link>
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="muted text-sm mt-2 mb-7">Sign in to your workspace.</p>
        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm">Workspace subdomain
            <input name="subdomain" className="field mt-2" placeholder="acme" required />
          </label>
          <label className="block text-sm">Email
            <input name="email" type="email" className="field mt-2" placeholder="you@company.com" required />
          </label>
          <label className="block text-sm">Password
            <input name="password" type="password" className="field mt-2" placeholder="Your password" required />
          </label>
          <button disabled={loading} className="btn w-full py-3 disabled:opacity-50">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="text-sm muted text-center mt-6">New to DeskFlow? <Link className="text-violet-400" href="/register">Create an account</Link></p>
      </div>
    </main>
  );
}
