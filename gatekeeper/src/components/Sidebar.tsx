"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutGrid,
  MessageSquare,
  Folder,
  Activity,
  Users,
  Settings,
  HelpCircle,
  CheckSquare,
} from "lucide-react";
import { useT } from "@/context/LanguageContext";

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const t = useT();

  if (status === "loading" || !session || pathname === "/login") return null;

  const isAdmin = session.user.role === "admin";

  const links = [
    { label: t.nav.dashboard, href: "/dashboard", icon: LayoutGrid },
    { label: t.nav.aiChat, href: "/ai-chat", icon: MessageSquare },
    { label: t.nav.projects, href: "/projects", icon: Folder },
    { label: t.nav.todo, href: "/todo", icon: CheckSquare },
    ...(isAdmin
      ? [
          { label: t.nav.activity, href: "/activity", icon: Activity },
          { label: t.nav.users, href: "/users", icon: Users },
        ]
      : []),
  ];

  return (
    <aside className="w-[260px] h-full bg-[#f4f5fb] border-r border-slate-200/70 flex flex-col shrink-0 z-10">
      {/* Brand */}
      <div className="px-7 pt-8 pb-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <img
            src="/icon.svg"
            width={36}
            height={36}
            alt="VSCode Lab"
            className="rounded-[10px] shadow-sm shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-[20px] font-bold tracking-tight text-slate-900 leading-tight">
              VSCode Lab
            </h1>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-tight truncate">
              {t.brand.tagline}
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3">
        <div className="space-y-0.5">
          {links.map((link) => {
            const isActive =
              pathname === link.href || pathname.startsWith(link.href + "/");
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 h-11 rounded-lg transition-all ${
                  isActive
                    ? "bg-[#e0e7ff] text-[#2563eb] font-semibold"
                    : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[14px]">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="px-3 pb-6 pt-4 border-t border-slate-200/70 space-y-0.5">
        <Link
          href="/settings"
          className={`flex items-center gap-3 px-4 h-11 rounded-lg transition-all ${
            pathname === "/settings"
              ? "bg-[#e0e7ff] text-[#2563eb] font-semibold"
              : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
          }`}
        >
          <Settings size={18} strokeWidth={pathname === "/settings" ? 2.5 : 2} />
          <span className="text-[14px]">{t.nav.settings}</span>
        </Link>
        <Link
          href="/profile"
          className={`flex items-center gap-3 px-4 h-11 rounded-lg transition-all ${
            pathname === "/profile"
              ? "bg-[#e0e7ff] text-[#2563eb] font-semibold"
              : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
          }`}
        >
          <HelpCircle size={18} strokeWidth={pathname === "/profile" ? 2.5 : 2} />
          <span className="text-[14px]">{t.nav.help}</span>
        </Link>
      </div>
    </aside>
  );
}
