"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import ThemeSwitcher from "./ThemeSwitcher";

export default function Navbar() {
  const pathname  = usePathname();
  const { data: session, status } = useSession();

  if (status === "loading" || !session || pathname === "/login") return null;

  const isAdmin = session.user.role === "admin";
  const name    = session.user?.name || session.user?.email?.split("@")[0] || "User";

  const links = [
    { label: "Dashboard",  href: "/dashboard" },
    { label: "Projects",   href: "/projects" },
    { label: "Activity",   href: "/activity" },
    { label: "AI Chat",    href: "/ai-chat" },
    ...(isAdmin ? [{ label: "Users", href: "/users" }] : []),
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only fixed top-3 left-3 z-[2000] btn btn-primary text-xs"
      >
        Skip to content
      </a>

      <nav
        aria-label="Main navigation"
        className="fixed top-0 left-0 right-0 h-14 z-50 flex items-center gap-1 px-4"
        style={{ background: "var(--bg-card)", borderBottom: "1px solid var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Logo */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2 mr-4 font-semibold text-sm flex-shrink-0"
          style={{ color: "var(--text)" }}
        >
          <div className="w-7 h-7 rounded-md flex items-center justify-center text-sm"
            style={{ background: "var(--accent)", color: "#fff" }}>
            ⚡
          </div>
          <span className="hidden sm:block">VSCode Lab</span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-0.5 flex-1">
          {links.map(l => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/");
            return (
              <Link
                key={l.href}
                href={l.href}
                className="px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap"
                style={{
                  background: active ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
                  color:      active ? "var(--accent)" : "var(--text-2)",
                }}
              >
                {l.label}
              </Link>
            );
          })}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <ThemeSwitcher />

          <div className="hidden md:block text-right">
            <p className="text-xs font-medium leading-none" style={{ color: "var(--text)" }}>
              {name}
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: "var(--text-3)" }}>
              {isAdmin ? "Admin" : "Developer"}
            </p>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="btn btn-outline text-xs px-2.5"
            aria-label="Sign out"
          >
            Sign out
          </button>
        </div>
      </nav>
    </>
  );
}
