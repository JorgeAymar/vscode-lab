"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { 
  Activity, 
  Monitor, 
  PlusCircle, 
  Trash2, 
  Share2, 
  Zap, 
  Key, 
  Search,
  RefreshCw,
  Clock,
  ChevronRight,
  Database,
  ShieldCheck,
  LayoutDashboard
} from "lucide-react";

const ACTION_ICON: Record<string, any> = {
  OPEN_VSCODE: Monitor,
  CREATE_PROJECT: PlusCircle,
  DELETE_PROJECT: Trash2,
  SHARE_PROJECT: Share2,
  INITIAL_BOOT: Zap,
  LOGIN: Key,
};

type LogItem = {
  id: string; 
  action: string; 
  details?: string | null;
  createdAt: string; 
  project?: { name: string } | null;
};

export default function ActivityPage() {
  const { data: session } = useSession();
  const [groups, setGroups] = useState<Record<string, LogItem[]>>({});
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);

  const groupByDate = useCallback((items: LogItem[]) => {
    const g: Record<string, LogItem[]> = {};
    for (const log of items) {
      const day = new Date(log.createdAt).toLocaleDateString("en-US", {
        weekday: "long", year: "numeric", month: "long", day: "numeric",
      });
      if (!g[day]) g[day] = [];
      g[day].push(log);
    }
    return g;
  }, []);

  const fetchLogs = useCallback(async (cursorVal?: string) => {
    try {
      const params = new URLSearchParams({ take: "50" });
      if (cursorVal) params.set("cursor", cursorVal);

      const res = await fetch(`/api/activity?${params}`);
      const data = await res.json();

      if (!cursorVal) {
        setGroups(groupByDate(data.items));
        setTotal(data.items.length);
      } else {
        setGroups(prev => {
          const merged = groupByDate(data.items);
          const combined = { ...prev };
          for (const [day, items] of Object.entries(merged)) {
            combined[day] = [...(combined[day] || []), ...items];
          }
          return combined;
        });
        setTotal(prev => prev + data.items.length);
      }

      setCursor(data.nextCursor);
      setHasMore(data.hasMore);
    } catch (error) {
      console.error("Failed to fetch logs", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [groupByDate]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const loadMore = () => {
    setLoadingMore(true);
    fetchLogs(cursor!);
  };

  const count = Object.values(groups).flat().length;

  return (
    <div className="p-10 space-y-12 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600">Live Telemetry Feed</p>
          </div>
          <h1 className="text-4xl font-black tracking-tightest uppercase text-slate-900 italic">System Registry</h1>
          <p className="text-sm mt-2 font-medium text-slate-500">
            Real-time infrastructure signaling and event auditing for all global clusters.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-5 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <Database size={16} className="text-slate-400" />
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">Total Signals: {total}</span>
          </div>
          <button 
            onClick={() => { setLoading(true); fetchLogs(); }}
            className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm active:scale-95"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-12">
        {loading ? (
          <div className="space-y-10">
            {[1, 2].map(i => (
              <div key={i} className="space-y-6">
                <div className="h-4 w-48 rounded bg-slate-200 animate-pulse" />
                <div className="space-y-3">
                  <div className="h-24 w-full rounded-3xl bg-slate-100 animate-pulse" />
                  <div className="h-24 w-full rounded-3xl bg-slate-100 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : count === 0 ? (
          <div className="bg-white border border-slate-200 rounded-[48px] p-24 text-center shadow-sm">
            <div className="w-20 h-20 rounded-[28px] bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-8">
              <Search size={32} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tightest italic mb-3">No Signals Detected</h3>
            <p className="text-sm font-medium text-slate-500 max-w-xs mx-auto leading-relaxed">
              The telemetry monitor is operational, but the system registry is currently empty.
            </p>
          </div>
        ) : (
          <div className="space-y-20">
            {Object.entries(groups).map(([day, entries]) => (
              <section key={day}>
                {/* Date Header */}
                <div className="flex items-center gap-6 mb-10">
                  <div className="flex items-center gap-3 px-5 py-2.5 bg-indigo-50 border border-indigo-100 rounded-xl">
                    <Clock size={14} className="text-indigo-500" />
                    <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-600">
                      {day}
                    </h2>
                  </div>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                {/* Log Entries */}
                <div className="space-y-4">
                  {entries.map(log => {
                    const Icon = ACTION_ICON[log.action] || Activity;
                    return (
                      <div key={log.id} 
                        className="group relative flex items-center gap-8 p-6 bg-white border border-slate-200 rounded-[32px] hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500"
                      >
                        {/* Action Icon */}
                        <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-slate-50 border border-slate-100 shadow-inner group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-all duration-500">
                          <Icon size={24} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-4 mb-2">
                            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-indigo-600 transition-colors">
                              {log.action.replace(/_/g, ' ')}
                            </span>
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-indigo-200 transition-colors" />
                            <time className="text-[11px] font-mono font-bold text-slate-400 group-hover:text-slate-600 transition-colors">
                              {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                            </time>
                          </div>
                          
                          <p className="text-[15px] font-bold text-slate-700 leading-tight mb-4 group-hover:text-slate-900 transition-colors">
                            {log.details || log.action}
                          </p>

                          {log.project && (
                            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:bg-indigo-50 group-hover:border-indigo-100 group-hover:text-indigo-600 transition-all">
                              <LayoutDashboard size={12} />
                              <span className="opacity-40 font-bold">Context:</span> {log.project.name}
                            </div>
                          )}
                        </div>

                        {/* Status Badge */}
                        <div className="hidden md:flex flex-col items-end gap-3 flex-shrink-0">
                          <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 shadow-sm">
                            <ShieldCheck size={14} className="text-emerald-500" />
                            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.1em]">Signal Verified</span>
                          </div>
                          <ChevronRight size={18} className="text-slate-200 group-hover:translate-x-1 group-hover:text-indigo-400 transition-all" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            {hasMore && (
              <div className="flex justify-center pt-8 pb-20">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-12 py-5 rounded-[24px] bg-slate-900 text-white text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-4 hover:bg-slate-800 active:scale-95 transition-all shadow-xl shadow-slate-900/10"
                >
                  {loadingMore ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Syncing Registry...
                    </>
                  ) : (
                    "Fetch Additional Signals"
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
