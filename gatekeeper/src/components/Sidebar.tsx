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
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  if (status === "loading" || !session || pathname === "/login") return null;

  const isAdmin = session.user.role === "admin";

  const links = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutGrid },
    { label: "AI Chat", href: "/ai-chat", icon: MessageSquare },
    { label: "Projects", href: "/projects", icon: Folder },
    { label: "Activity", href: "/activity", icon: Activity },
    ...(isAdmin ? [{ label: "Users", href: "/users", icon: Users }] : []),
  ];

  return (
    <aside className="w-[260px] h-full bg-[#f4f5fb] border-r border-slate-200/70 flex flex-col shrink-0 z-10">
      {/* Brand */}
      <div className="px-7 pt-8 pb-6">
        <Link href="/dashboard" className="block">
          <h1 className="text-[22px] font-bold tracking-tight text-slate-900">VSCode Lab</h1>
          <p className="text-[12px] text-slate-500 mt-1">Soft Professional IDE</p>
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
          href="#"
          className="flex items-center gap-3 px-4 h-11 rounded-lg text-slate-600 hover:bg-white/70 hover:text-slate-900 transition-all"
        >
          <Settings size={18} />
          <span className="text-[14px]">Settings</span>
        </Link>
        <Link
          href="#"
          className="flex items-center gap-3 px-4 h-11 rounded-lg text-slate-600 hover:bg-white/70 hover:text-slate-900 transition-all"
        >
          <HelpCircle size={18} />
          <span className="text-[14px]">Help</span>
        </Link>
      </div>
    </aside>
  );
}
