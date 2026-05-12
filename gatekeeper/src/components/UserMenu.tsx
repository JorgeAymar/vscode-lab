"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { LogOut, User as UserIcon, Settings, ChevronDown } from "lucide-react";
import { useT } from "@/context/LanguageContext";

export default function UserMenu() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const t = useT();

  if (status !== "authenticated" || !session?.user) return null;

  const name = session.user.name || session.user.email?.split("@")[0] || "User";
  const email = session.user.email || "";
  const role = (session.user as { role?: string }).role || "user";
  const initials =
    name.trim().split(/\s+/).length >= 2
      ? name
          .trim()
          .split(/\s+/)
          .map((p) => p[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : name[0]?.toUpperCase() || "?";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 h-10 pl-2 pr-3 rounded-full hover:bg-white transition-all"
      >
        <div className="w-8 h-8 rounded-full bg-[#e0e7ff] flex items-center justify-center text-[#4338ca] font-semibold text-[12px]">
          {initials}
        </div>
        <div className="hidden md:flex flex-col items-start leading-tight">
          <span className="text-[13px] font-semibold text-slate-900 max-w-[140px] truncate">
            {name}
          </span>
          <span className="text-[11px] text-slate-500 capitalize">{role}</span>
        </div>
        <ChevronDown size={14} className="text-slate-400" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-[240px] bg-white border border-slate-200 rounded-xl shadow-lg z-20 p-1 overflow-hidden">
            <div className="px-3 py-3 border-b border-slate-100">
              <p className="text-[13px] font-semibold text-slate-900 truncate">
                {name}
              </p>
              <p className="text-[12px] text-slate-500 truncate">{email}</p>
            </div>
            <div className="p-1">
              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-[13px] text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <UserIcon size={14} className="text-slate-400" />
                {t.userMenu.profile}
              </Link>
              <Link
                href="/settings"
                onClick={() => setOpen(false)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-[13px] text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Settings size={14} className="text-slate-400" />
                {t.userMenu.settings}
              </Link>
            </div>
            <div className="p-1 border-t border-slate-100">
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-[13px] text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={14} />
                {t.userMenu.signOut}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
