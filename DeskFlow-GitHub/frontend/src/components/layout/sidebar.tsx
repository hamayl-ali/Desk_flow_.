"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Ticket, Users, LogOut, Zap, CreditCard } from "lucide-react";
import { toast } from "sonner";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/admin/users", label: "Team members", icon: Users },
  { href: "/pricing", label: "Plans", icon: CreditCard },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not log out");
    }
  }

  return (
    <aside className="w-full md:w-64 md:min-h-screen border-b md:border-b-0 md:border-r border-[#252538] bg-[#0d0d16] p-5 flex flex-col">
      <Link href="/dashboard" className="flex items-center gap-3 mb-10">
        <div className="rounded-xl bg-violet-600 p-2"><Zap size={22} /></div>
        <div>
          <div className="text-xl font-bold tracking-tight">DeskFlow</div>
          <div className="text-xs muted">Support workspace</div>
        </div>
      </Link>

      <p className="text-xs uppercase tracking-widest muted mb-3">Workspace</p>
      <nav className="space-y-2">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
              pathname === href || (href === "/tickets" && pathname.startsWith("/tickets/"))
                ? "bg-violet-600/20 text-violet-300 border border-violet-500/20"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}>
            <Icon size={18} /> {label}
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-8">
        <div className="panel p-3 mb-4">
          <div className="text-sm font-semibold">DeskFlow workspace</div>
          <p className="text-xs muted mt-1">Your team&apos;s support hub.</p>
        </div>
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-3 text-sm text-gray-400 hover:text-red-400">
          <LogOut size={18} /> Sign out
        </button>
      </div>
    </aside>
  );
}
