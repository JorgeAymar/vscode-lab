import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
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

const healthStats: HealthStat[] = [
  { label: "CPU Load", value: "42", unit: "%", percent: 42, icon: Cpu },
  { label: "Memory", value: "68", unit: "%", percent: 68, icon: MemoryStick },
  { label: "Network", value: "1.2", unit: "GB/s", percent: 60, icon: Globe },
];

type TaskRow = {
  title: string;
  project: string;
  percent: number;
  icon: typeof Code2;
};

const tasks: TaskRow[] = [
  { title: "Refactoring Core Module", project: "Project: Alpha", percent: 75, icon: Code2 },
  { title: "Generating i18n Locales", project: "Project: Beta", percent: 30, icon: Languages },
  { title: "Compiling Usage Report", project: "System", percent: 95, icon: BarChart3 },
];

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  return (
    <div className="min-h-screen bg-[#f4f5fb]">
      {/* Top bar */}
      <header className="h-[64px] px-8 flex items-center justify-between sticky top-0 z-30 bg-[#f4f5fb]">
        <div className="relative w-[360px]">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search..."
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
          <div className="w-9 h-9 rounded-full ml-3 overflow-hidden border border-slate-200 bg-slate-100">
            <img
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </header>

      <main className="px-8 pb-12">
        {/* Title row */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-[30px] font-bold text-slate-900 tracking-tight leading-tight">
              Executive Overview
            </h1>
            <p className="text-[14px] text-slate-500 mt-1">
              Real-time system health and generation metrics.
            </p>
          </div>
          <button className="h-9 px-4 bg-white border border-slate-200 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm">
            <Download size={15} />
            Export
          </button>
        </div>

        {/* Top metric cards: 3 cards en una fila, proporción ~50/25/25 */}
        <div className="flex gap-5 mb-5 min-w-0">
          {/* System Health */}
          <section className="flex-[2] min-w-0 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-[#2563eb]" />
                <h2 className="text-[17px] font-bold text-slate-900">
                  System Health
                </h2>
              </div>
              <span className="text-[12px] font-semibold text-[#2563eb] bg-[#e0e7ff] px-3 py-1 rounded-full whitespace-nowrap">
                All Systems Nominal
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {healthStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="bg-[#f4f5fb] rounded-xl p-4 min-w-0"
                  >
                    <div className="flex items-center gap-1.5 text-slate-500 text-[12px] mb-2">
                      <Icon size={14} />
                      <span className="truncate">{stat.label}</span>
                    </div>
                    <div className="text-[24px] font-bold text-slate-900 leading-none mb-3 flex items-baseline">
                      {stat.value}
                      {stat.unit && (
                        <span className="text-[12px] font-semibold text-slate-500 ml-1">
                          {stat.unit}
                        </span>
                      )}
                    </div>
                    <div className="h-1.5 w-full bg-slate-200/70 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2563eb] rounded-full"
                        style={{ width: `${stat.percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Active Users */}
          <section className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <p className="text-[10px] font-bold tracking-widest uppercase text-slate-500 mb-2">
              Active Users
            </p>
            <div className="text-[36px] font-bold text-slate-900 tracking-tight leading-none">
              2,491
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-[#2563eb] text-[12px] font-semibold">
              <TrendingUp size={13} />
              +12% from last hour
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-[13px]">
              <div className="flex justify-between text-slate-600">
                <span>US-East</span>
                <span className="font-mono text-slate-900">1,200</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>EU-West</span>
                <span className="font-mono text-slate-900">850</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>AP-South</span>
                <span className="font-mono text-slate-900">441</span>
              </div>
            </div>
          </section>

          {/* API Requests */}
          <section
            className="flex-1 min-w-0 rounded-2xl p-6 shadow-md text-white relative overflow-hidden"
            style={{
              background:
                "linear-gradient(135deg, #2563eb 0%, #1e40af 60%, #1e3a8a 100%)",
            }}
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 blur-3xl rounded-full" />
            <p className="text-[10px] font-bold tracking-widest uppercase text-white/80 mb-2 relative">
              API Requests / min
            </p>
            <div className="text-[36px] font-bold tracking-tight leading-none relative">
              14.2k
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-white/90 text-[12px] font-semibold relative">
              <CheckCircle2 size={13} />
              99.9% Success Rate
            </div>
          </section>
        </div>

        {/* Active AI Generation Tasks */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[17px] font-bold text-slate-900">
              Active AI Generation Tasks
            </h2>
            <a
              href="/activity"
              className="text-[13px] font-semibold text-[#2563eb] hover:text-[#1d4ed8] transition-colors"
            >
              View All
            </a>
          </div>

          <div className="space-y-4">
            {tasks.map((task) => {
              const Icon = task.icon;
              return (
                <div key={task.title} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#e0e7ff] flex items-center justify-center text-[#2563eb] shrink-0">
                    <Icon size={18} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-[14px] font-semibold text-slate-900 mb-1.5">
                      {task.title}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden max-w-[380px]">
                        <div
                          className="h-full bg-[#2563eb] rounded-full transition-all"
                          style={{ width: `${task.percent}%` }}
                        />
                      </div>
                      <span className="text-[12px] font-semibold text-slate-500 min-w-[32px]">
                        {task.percent}%
                      </span>
                    </div>
                  </div>

                  <div className="text-[13px] text-slate-500 shrink-0 w-[110px] text-right">
                    {task.project}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
