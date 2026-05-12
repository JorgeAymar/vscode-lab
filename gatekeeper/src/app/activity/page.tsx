"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import UserMenu from "@/components/UserMenu";
import {
  Search,
  Bell,
  Settings,
  Download,
  Rocket,
  Bot,
  PlusCircle,
  GitCommit,
  ChevronDown,
  AlertCircle,
  Folder,
  Filter,
} from "lucide-react";

type LogItem = {
  id: string;
  action: string;
  details: string | null;
  createdAt: string;
  project?: { name: string } | null;
};

type EventMeta = {
  title: string;
  badge: string;
  badgeTone: "success" | "info" | "neutral" | "danger";
  icon: typeof Rocket;
  iconTone: "success" | "info" | "neutral" | "danger";
};

const ACTION_META: Record<string, EventMeta> = {
  OPEN_PROJECT: {
    title: "Proyecto Abierto",
    badge: "Éxito",
    badgeTone: "success",
    icon: Rocket,
    iconTone: "success",
  },
  CREATE_PROJECT: {
    title: "Proyecto Creado",
    badge: "Verificado",
    badgeTone: "info",
    icon: PlusCircle,
    iconTone: "info",
  },
  CREATE_USER: {
    title: "Usuario Creado",
    badge: "Sistema",
    badgeTone: "info",
    icon: PlusCircle,
    iconTone: "info",
  },
  UPDATE_USER: {
    title: "Usuario Actualizado",
    badge: "Completado",
    badgeTone: "info",
    icon: Bot,
    iconTone: "info",
  },
  DELETE_USER: {
    title: "Usuario Eliminado",
    badge: "Acción",
    badgeTone: "danger",
    icon: AlertCircle,
    iconTone: "danger",
  },
};

function metaFor(action: string): EventMeta {
  return (
    ACTION_META[action] || {
      title: action,
      badge: "Evento",
      badgeTone: "neutral",
      icon: GitCommit,
      iconTone: "neutral",
    }
  );
}

const BADGE_STYLES: Record<EventMeta["badgeTone"], string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-100",
  info: "bg-[#e0e7ff] text-[#4338ca] border-[#c7d2fe]",
  neutral: "bg-slate-100 text-slate-600 border-slate-200",
  danger: "bg-red-50 text-red-700 border-red-100",
};

const ICON_STYLES: Record<EventMeta["iconTone"], string> = {
  success: "bg-emerald-50 text-emerald-600 border-emerald-100",
  info: "bg-[#e0e7ff] text-[#2563eb] border-[#c7d2fe]",
  neutral: "bg-slate-100 text-slate-500 border-slate-200",
  danger: "bg-red-50 text-red-600 border-red-100",
};

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "Justo ahora";
  if (m < 60) return `Hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Hace ${h} ${h === 1 ? "hora" : "horas"}`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Ayer";
  return `Hace ${d} días`;
}

export default function ActivityPage() {
  const { status } = useSession();
  const [items, setItems] = useState<LogItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [projectFilter, setProjectFilter] = useState<string>("all");

  useEffect(() => {
    if (status === "unauthenticated") redirect("/login");
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated") return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/activity?take=50");
        const data = await res.json();
        setItems(data.items || []);
        setHasMore(data.hasMore || false);
        setCursor(data.nextCursor || null);
      } finally {
        setLoading(false);
      }
    })();
  }, [status]);

  async function loadMore() {
    if (!cursor || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/activity?take=50&cursor=${cursor}`);
      const data = await res.json();
      setItems((prev) => [...prev, ...(data.items || [])]);
      setHasMore(data.hasMore || false);
      setCursor(data.nextCursor || null);
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter((it) => {
      if (eventFilter !== "all" && it.action !== eventFilter) return false;
      if (
        projectFilter !== "all" &&
        (it.project?.name || "") !== projectFilter
      )
        return false;
      if (!q) return true;
      return (
        (it.details || "").toLowerCase().includes(q) ||
        (it.project?.name || "").toLowerCase().includes(q) ||
        it.action.toLowerCase().includes(q)
      );
    });
  }, [items, search, eventFilter, projectFilter]);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deploysToday = items.filter(
      (i) => i.action === "OPEN_PROJECT" && new Date(i.createdAt) >= today,
    ).length;
    const last7 = new Date();
    last7.setDate(last7.getDate() - 7);
    const agentRuns = items.filter(
      (i) => i.action === "OPEN_PROJECT" && new Date(i.createdAt) >= last7,
    ).length;
    const errors = items.filter((i) =>
      /error|fail|denied/i.test(i.action + (i.details || "")),
    ).length;
    return { deploysToday, agentRuns, errors };
  }, [items]);

  const eventTypes = useMemo(
    () => Array.from(new Set(items.map((i) => i.action))),
    [items],
  );
  const projectNames = useMemo(
    () =>
      Array.from(
        new Set(
          items.map((i) => i.project?.name).filter(Boolean) as string[],
        ),
      ),
    [items],
  );

  function exportCsv() {
    const header = "id,action,details,project,createdAt\n";
    const rows = filtered
      .map((it) => {
        const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
        return [
          it.id,
          it.action,
          escape(it.details || ""),
          it.project?.name || "",
          it.createdAt,
        ].join(",");
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[#f4f5fb]">
      {/* Top bar */}
      <header className="h-[64px] px-8 flex items-center justify-between bg-[#f4f5fb] gap-4">
        <div className="relative w-[420px]">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar actividades, proyectos..."
            className="w-full h-10 pl-11 pr-4 bg-white border border-slate-200 rounded-lg text-[14px] text-slate-700 outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] transition-all"
          />
        </div>
        <div className="flex items-center gap-1">
          <button className="w-9 h-9 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 transition-all flex items-center justify-center">
            <Bell size={18} />
          </button>
          <button className="w-9 h-9 rounded-lg text-slate-500 hover:bg-white hover:text-slate-900 transition-all flex items-center justify-center">
            <Settings size={18} />
          </button>
          <div className="ml-2">
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="px-8 pb-12 pt-2">
        {/* Title row */}
        <div className="flex items-start justify-between gap-6 mb-6">
          <div>
            <h1 className="text-[30px] font-bold text-slate-900 tracking-tight leading-tight">
              Registro de Actividad
            </h1>
            <p className="text-[14px] text-slate-500 mt-1.5">
              Monitorea y audita todos los eventos del sistema y acciones de los usuarios.
            </p>
          </div>
          <button
            onClick={exportCsv}
            className="h-10 px-5 bg-white border border-slate-200 rounded-lg text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
          >
            <Download size={16} />
            Exportar CSV
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
          <StatCard
            label="Despliegues Hoy"
            value={stats.deploysToday}
            delta="+12%"
            icon={Rocket}
          />
          <StatCard
            label="Agentes Ejecutados"
            value={stats.agentRuns}
            sublabel="últimos 7 días"
            icon={Bot}
          />
          <StatCard
            label="Errores de Sistema"
            value={stats.errors}
            delta="-5%"
            icon={AlertCircle}
            iconTone="danger"
          />
        </div>

        {/* Filter row */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <FilterDropdown
              icon={Filter}
              label={
                eventFilter === "all"
                  ? "Todos los eventos"
                  : metaFor(eventFilter).title
              }
              options={[
                { value: "all", label: "Todos los eventos" },
                ...eventTypes.map((t) => ({
                  value: t,
                  label: metaFor(t).title,
                })),
              ]}
              onSelect={setEventFilter}
            />
            <FilterDropdown
              icon={Folder}
              label={
                projectFilter === "all" ? "Todos los proyectos" : projectFilter
              }
              options={[
                { value: "all", label: "Todos los proyectos" },
                ...projectNames.map((n) => ({ value: n, label: n })),
              ]}
              onSelect={setProjectFilter}
            />
          </div>
          <span className="text-[13px] text-slate-500">
            Mostrando últimos {filtered.length} eventos
          </span>
        </div>

        {/* Timeline */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {loading && items.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-[13px]">
              Cargando…
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-[13px]">
              No hay eventos para mostrar.
            </div>
          ) : (
            <div className="relative p-6">
              <div className="absolute left-[39px] top-10 bottom-10 w-px bg-slate-100" />
              <div className="space-y-6">
                {filtered.map((it) => (
                  <EventRow key={it.id} item={it} />
                ))}
              </div>
            </div>
          )}

          {hasMore && (
            <button
              onClick={loadMore}
              disabled={loading}
              className="w-full py-4 border-t border-slate-100 text-[13px] font-semibold text-[#2563eb] hover:bg-[#f4f5fb] transition-colors disabled:opacity-50"
            >
              {loading ? "Cargando…" : "Cargar más actividades"}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  sublabel,
  delta,
  icon: Icon,
  iconTone = "info",
}: {
  label: string;
  value: number | string;
  sublabel?: string;
  delta?: string;
  icon: typeof Rocket;
  iconTone?: "info" | "danger";
}) {
  const iconClass =
    iconTone === "danger"
      ? "bg-red-50 text-red-600"
      : "bg-[#e0e7ff] text-[#2563eb]";
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-start gap-4">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconClass}`}
      >
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-slate-700 mb-1">{label}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-[28px] font-bold text-slate-900 leading-none">
            {value}
          </span>
          {delta && (
            <span className="text-[12px] font-semibold text-emerald-600">
              {delta}
            </span>
          )}
          {sublabel && (
            <span className="text-[12px] text-slate-500">{sublabel}</span>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterDropdown({
  icon: Icon,
  label,
  options,
  onSelect,
}: {
  icon: typeof Filter;
  label: string;
  options: { value: string; label: string }[];
  onSelect: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="h-9 px-3 bg-[#f4f5fb] hover:bg-slate-100 rounded-lg text-[13px] font-medium text-slate-700 transition-all flex items-center gap-2"
      >
        <Icon size={14} className="text-slate-400" />
        <span className="truncate max-w-[180px]">{label}</span>
        <ChevronDown size={14} className="text-slate-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 mt-1 w-[240px] max-h-[300px] overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg z-20 p-1">
            {options.map((o) => (
              <button
                key={o.value}
                onClick={() => {
                  onSelect(o.value);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-md text-[13px] text-slate-700 hover:bg-slate-50"
              >
                {o.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function EventRow({ item }: { item: LogItem }) {
  const meta = metaFor(item.action);
  const Icon = meta.icon;
  return (
    <div className="relative flex items-start gap-4 pl-2">
      <div
        className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center border-2 ${ICON_STYLES[meta.iconTone]} bg-white`}
      >
        <Icon size={20} />
      </div>
      <div className="flex-1 min-w-0 pt-1">
        <div className="flex items-center gap-2 mb-1.5">
          <h3 className="text-[15px] font-bold text-slate-900">{meta.title}</h3>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${BADGE_STYLES[meta.badgeTone]}`}
          >
            {meta.badge}
          </span>
        </div>
        {item.details && (
          <p className="text-[13px] text-slate-600 mb-2 leading-relaxed">
            {item.details}
          </p>
        )}
        <div className="flex items-center gap-4 text-[12px] text-slate-400 font-mono">
          {item.project?.name && (
            <span className="flex items-center gap-1.5">
              <Folder size={12} /> {item.project.name}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <GitCommit size={12} /> {item.id.slice(0, 7)}
          </span>
        </div>
      </div>
      <span className="text-[12px] text-slate-400 shrink-0 pt-1 whitespace-nowrap">
        {relativeTime(item.createdAt)}
      </span>
    </div>
  );
}
