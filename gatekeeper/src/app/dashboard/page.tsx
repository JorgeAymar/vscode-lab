import os from "os";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import UserMenu from "@/components/UserMenu";
import { getDict } from "@/lib/i18n/server";
import { prisma } from "@/lib/prisma";
import {
  Search,
  Bell,
  History,
  MessageSquare,
  Download,
  Activity,
  Cpu,
  MemoryStick,
  Globe,
  TrendingUp,
  CheckCircle2,
  Code2,
  FolderGit2,
  UserPlus,
  Trash2,
  Languages,
  BarChart3,
} from "lucide-react";

type HealthStat = {
  label: string;
  value: string;
  unit?: string;
  percent: number;
  icon: typeof Cpu;
};

// Map UsageLog.action → icon for the recent activity section. Everything else
// gets a generic fallback so adding new actions in code doesn't break the UI.
const ACTION_ICON: Record<string, typeof Code2> = {
  OPEN_PROJECT: Code2,
  CREATE_PROJECT: FolderGit2,
  DELETE_PROJECT: Trash2,
  CREATE_USER: UserPlus,
  PASSWORD_CHANGED: Activity,
  LOGIN: Activity,
};

function fmtRelative(d: Date): string {
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  return `${days}d ago`;
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const { t } = await getDict();

  // ── REAL system metrics from the host the gatekeeper runs on ───────────
  const loadAvg1m = os.loadavg()[0];           // 1-min load
  const cpuCount = os.cpus().length;
  const cpuPercent = Math.min(100, Math.round((loadAvg1m / cpuCount) * 100));
  const memFree = os.freemem();
  const memTotal = os.totalmem();
  const memUsedPct = Math.round(((memTotal - memFree) / memTotal) * 100);
  const memUsedGb = ((memTotal - memFree) / 1024 ** 3).toFixed(1);

  const stats: HealthStat[] = [
    { label: t.dashboard.cpuLoad, value: cpuPercent.toString(), unit: "%", percent: cpuPercent, icon: Cpu },
    { label: t.dashboard.memory, value: memUsedPct.toString(), unit: "%", percent: memUsedPct, icon: MemoryStick },
    { label: t.dashboard.network, value: memUsedGb, unit: "GB used", percent: memUsedPct, icon: Globe },
  ];

  // ── REAL DB metrics ─────────────────────────────────────────────────────
  const oneHourAgo = new Date(Date.now() - 60 * 60_000);
  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60_000);

  const [totalUsers, totalProjects, runningInstances, eventsLastHour, eventsPrevHour, distinctActiveUsers, recentLogs] =
    await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.instance.count({ where: { lastActive: { gte: oneHourAgo } } }),
      prisma.usageLog.count({ where: { createdAt: { gte: oneHourAgo } } }),
      prisma.usageLog.count({ where: { createdAt: { gte: twoHoursAgo, lt: oneHourAgo } } }),
      prisma.usageLog.findMany({
        where: { createdAt: { gte: oneHourAgo } },
        distinct: ["userId"],
        select: { userId: true },
      }),
      prisma.usageLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          user: { select: { name: true, email: true } },
          project: { select: { name: true } },
        },
      }),
    ]);

  const activeUsersCount = distinctActiveUsers.length;
  const hourDelta = eventsPrevHour === 0 ? 0 : Math.round(((eventsLastHour - eventsPrevHour) / eventsPrevHour) * 100);

  return (
    <div className="min-h-screen bg-[#f4f5fb]">
      {/* Top bar */}
      <header className="h-[64px] px-8 flex items-center justify-between sticky top-0 z-30 bg-[#f4f5fb]">
        <div className="relative w-[360px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder={t.dashboard.searchPlaceholder}
            className="w-full h-10 pl-11 pr-4 bg-white border border-slate-200 rounded-lg text-[14px] text-slate-700 outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] transition-all"
          />
        </div>

        <div className="flex items-center gap-1">
          <button className="w-9 h-9 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 transition-all flex items-center justify-center">
            <Bell size={18} />
          </button>
          <button className="w-9 h-9 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 transition-all flex items-center justify-center">
            <History size={18} />
          </button>
          <button className="w-9 h-9 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 transition-all flex items-center justify-center">
            <MessageSquare size={18} />
          </button>
          <div className="ml-2">
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="px-8 pb-12">
        {/* Title row */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-[30px] font-bold text-slate-900 tracking-tight leading-tight">{t.dashboard.title}</h1>
            <p className="text-[14px] text-slate-500 mt-1">{t.dashboard.subtitle}</p>
          </div>
          <button className="h-9 px-4 bg-white border border-slate-200 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm">
            <Download size={15} />
            {t.dashboard.export}
          </button>
        </div>

        {/* Top metric cards */}
        <div className="flex gap-5 mb-5 min-w-0">
          {/* System Health */}
          <section className="flex-[2] min-w-0 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-[#2563eb]" />
                <h2 className="text-[17px] font-bold text-slate-900">{t.dashboard.systemHealth}</h2>
              </div>
              <span className="text-[12px] font-semibold text-[#2563eb] bg-[#e0e7ff] px-3 py-1 rounded-full whitespace-nowrap">
                {cpuPercent < 80 && memUsedPct < 90 ? t.dashboard.allSystemsNominal : "Elevated load"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="bg-[#f4f5fb] rounded-xl p-4 min-w-0">
                    <div className="flex items-center gap-1.5 text-slate-500 text-[12px] mb-2">
                      <Icon size={14} />
                      <span className="truncate">{stat.label}</span>
                    </div>
                    <div className="text-[24px] font-bold text-slate-900 leading-none mb-3 flex items-baseline">
                      {stat.value}
                      {stat.unit && (
                        <span className="text-[12px] font-semibold text-slate-500 ml-1">{stat.unit}</span>
                      )}
                    </div>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full overflow-hidden">
                      <div className="h-full bg-[#2563eb] rounded-full" style={{ width: `${stat.percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Active Users — distinct users with activity in last hour */}
          <section className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-2">
              {t.dashboard.activeUsers}
            </p>
            <div className="text-[36px] font-bold text-slate-900 tracking-tight leading-none">
              {activeUsersCount}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[#2563eb] text-[12px] font-semibold">
              <TrendingUp size={13} />
              {hourDelta >= 0 ? "+" : ""}
              {hourDelta}% {t.dashboard.fromLastHour}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-[13px]">
              <div className="flex justify-between text-slate-600">
                <span>Total users</span>
                <span className="font-mono text-slate-900">{totalUsers}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total projects</span>
                <span className="font-mono text-slate-900">{totalProjects}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Running instances</span>
                <span className="font-mono text-slate-900">{runningInstances}</span>
              </div>
            </div>
          </section>

          {/* API Requests — usage events / min over last hour */}
          <section
            className="flex-1 min-w-0 rounded-2xl p-6 shadow-md text-white relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, #2563eb 0%, #1e40af 60%, #1e3a8a 100%)",
            }}
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-3xl rounded-full" />
            <p className="text-[10px] font-bold tracking-widest uppercase text-white/80 mb-2 relative">
              {t.dashboard.apiRequests}
            </p>
            <div className="text-[36px] font-bold tracking-tight leading-none relative">
              {(eventsLastHour / 60).toFixed(1)}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-white/90 text-[12px] font-semibold relative">
              <CheckCircle2 size={13} />
              {eventsLastHour} events / 60 min
            </div>
          </section>
        </div>

        {/* Recent Activity — pulled from UsageLog */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[17px] font-bold text-slate-900">{t.dashboard.activeTasks}</h2>
            <a
              href="/activity"
              className="text-[13px] font-semibold text-[#2563eb] hover:text-[#1d4ed8] transition-colors"
            >
              {t.dashboard.viewAll}
            </a>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-[13px] text-slate-400 py-6 text-center">No recent activity</p>
          ) : (
            <div className="space-y-4">
              {recentLogs.map((log) => {
                const Icon = ACTION_ICON[log.action] || Activity;
                const who = log.user.name || log.user.email;
                return (
                  <div key={log.id} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#e0e7ff] flex items-center justify-center text-[#2563eb] shrink-0">
                      <Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-semibold text-slate-900 mb-0.5">
                        {log.action.replaceAll("_", " ")}
                      </div>
                      <div className="text-[12px] text-slate-500 truncate">
                        {who}
                        {log.project ? ` · ${log.project.name}` : ""}
                      </div>
                    </div>
                    <div className="text-[12px] text-slate-400 shrink-0">{fmtRelative(log.createdAt)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
