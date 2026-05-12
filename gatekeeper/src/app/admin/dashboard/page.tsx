import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminQuickOps from "@/components/AdminQuickOps";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    redirect("/dashboard");
  }

  const userCount = await prisma.user.count();
  const projectCount = await prisma.project.count();
  const recentLogs = await prisma.usageLog.findMany({
    take: 6,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
  });

  return (
    <div id="main-content" className="pt-16 min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--text)" }}>Admin Dashboard</h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-2)" }}>
              VSCode Lab Intelligence Hub
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{ background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--accent)" }}>
            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
            Operational
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Users", value: userCount, icon: "👥" },
            { label: "Projects", value: projectCount, icon: "📁" },
            { label: "Active", value: "—", icon: "⚡" },
            { label: "System", value: "Online", icon: "🔒" },
          ].map(s => (
            <div key={s.label} className="card p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{s.icon}</span>
                <span className="label text-[10px]">{s.label}</span>
              </div>
              <p className="text-2xl font-bold font-mono" style={{ color: "var(--accent)" }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Activity Feed */}
          <div className="lg:col-span-2 card p-6">
            <h2 className="label text-xs mb-4">Recent Activity</h2>
            <div className="space-y-3">
              {recentLogs.map(log => (
                <div key={log.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-colors">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
                    style={{ background: "color-mix(in srgb, var(--accent) 10%, transparent)", color: "var(--accent)" }}
                  >
                    {(log.user.name || log.user.email)[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
                      {log.user.name || log.user.email.split("@")[0]}
                    </p>
                    <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-3)" }}>
                      {log.action}: {log.details}
                    </p>
                  </div>
                  <time className="text-xs font-mono flex-shrink-0" style={{ color: "var(--text-3)" }}>
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </time>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Operations */}
          <div className="lg:col-span-1">
            <AdminQuickOps />
          </div>
        </div>

        {/* Footer */}
        <div className="pt-6 border-t border-slate-800/50 flex justify-between items-center">
          <p className="text-[10px] font-medium" style={{ color: "var(--text-3)" }}>
            VSCode Lab Admin Panel v2.0
          </p>
          <div className="flex gap-3">
            <Link href="/admin" className="text-xs font-medium" style={{ color: "var(--accent)" }}>
              Manage Invitations →
            </Link>
            <Link href="/users" className="text-xs font-medium" style={{ color: "var(--accent)" }}>
              Manage Users →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
