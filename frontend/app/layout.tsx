import type { Metadata } from "next";
import "./globals.css";
import { AppNav } from "@/components/app-nav";

export const metadata: Metadata = {
  title: "Over The Board",
  description: "Find nearby players and organize your next OTB match.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 to-blue-500" aria-hidden />
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100/80 pt-1">
          <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
            <header className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Over The Board
              </h1>
              <p className="mt-1.5 text-base text-slate-600">
                Find nearby players and organize your next OTB match.
              </p>
            </header>
            <AppNav />
            <main className="mt-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
