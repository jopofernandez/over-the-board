"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
  { href: "/match", label: "Match" },
  { href: "/settings", label: "Settings" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="mb-8 flex gap-1 rounded-lg border border-slate-200 bg-white p-1 shadow-sm" role="navigation">
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href === "/" && pathname === "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-md px-4 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
