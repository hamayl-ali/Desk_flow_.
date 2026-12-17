import Sidebar from "./sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:flex">
      <Sidebar />
      <main className="flex-1 min-w-0 p-5 md:p-9">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
