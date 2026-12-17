import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/providers/query-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "DeskFlow | Support Workspace",
  description: "A modern multi-tenant support ticket platform.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          {children}
          <Toaster theme="dark" position="top-right" richColors />
        </QueryProvider>
      </body>
    </html>
  );
}
