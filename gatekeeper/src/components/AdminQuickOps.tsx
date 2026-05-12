"use client";

import Link from "next/link";

const ops = [
  { label: "Projects", icon: "📁", link: "/admin/projects" },
  { label: "Invite",   icon: "👥", link: "/admin" },
  { label: "Logs",     icon: "📋", link: "/activity" },
];

export default function AdminQuickOps() {
  return (
    <div className="card p-6">
      <h2 className="label text-xs mb-4">Quick Operations</h2>
      <div className="grid grid-cols-3 gap-3">
        {ops.map((op) => (
          <Link
            key={op.label}
            href={op.link}
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-indigo-500/30 transition-all group"
          >
            <span className="text-xl">{op.icon}</span>
            <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-2)" }}>
              {op.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
