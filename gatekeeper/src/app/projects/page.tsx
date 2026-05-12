"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useSession } from "next-auth/react";
import ConfirmDialog from "@/components/ConfirmDialog";
import UserMenu from "@/components/UserMenu";
import { useT } from "@/context/LanguageContext";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  Plus,
  Search,
  ChevronDown,
  ArrowDownWideNarrow,
  Clock,
  TerminalSquare,
  Trash2,
  ExternalLink,
} from "lucide-react";

type RawProject = {
  id: string;
  name: string;
  description: string | null;
  path: string;
  status: string;
  createdAt: string;
  instances: { port: number }[];
  isShared?: boolean;
  sharedBy?: string;
};

type StatusKey = "live" | "deploying" | "paused";

type EnrichedProject = RawProject & {
  statusKey: StatusKey;
  description: string;
  updatedLabel: string;
};

function relativeTime(iso: string, t: Dictionary): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return t.projects.relativeRecently;
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60_000);
  if (m < 1) return t.projects.relativeJustNow;
  if (m < 60) return t.projects.relativeMinutes.replace("{n}", String(m));
  const h = Math.floor(m / 60);
  if (h < 24) return t.projects.relativeHours.replace("{n}", String(h));
  const d = Math.floor(h / 24);
  return t.projects.relativeDays.replace("{n}", String(d));
}

function statusFromProject(p: RawProject): StatusKey {
  const s = (p.status || "").toLowerCase();
  if (s === "running" || s === "active") return "live";
  if (s === "deploying" || s === "starting") return "deploying";
  return "paused";
}

function enrich(p: RawProject, t: Dictionary): EnrichedProject {
  return {
    ...p,
    statusKey: statusFromProject(p),
    description: p.description || t.projects.noDescription,
    updatedLabel: relativeTime(p.createdAt, t),
  };
}

const STATUS_STYLES: Record<StatusKey, string> = {
  live: "bg-emerald-50 text-emerald-700 border-emerald-100",
  deploying: "bg-blue-50 text-blue-700 border-blue-100",
  paused: "bg-slate-100 text-slate-500 border-slate-200",
};

const STATUS_DOT: Record<StatusKey, string> = {
  live: "bg-emerald-500",
  deploying: "bg-blue-500",
  paused: "bg-slate-400",
};

export default function ProjectsPage() {
  const { data: session } = useSession();
  const t = useT();
  const [projects, setProjects] = useState<RawProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/projects");
    const data = await res.json();
    const owned = (data.owned || []).map((p: RawProject) => ({ ...p, isShared: false }));
    const shared = (data.shared || []).map((s: any) => ({
      ...s.project,
      isShared: true,
      sharedBy: s.project.user?.name || s.project.user?.email,
    }));
    setProjects([...owned, ...shared]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    if (showForm) setTimeout(() => inputRef.current?.focus(), 80);
  }, [showForm]);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          description: newDescription.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.projects.failedToCreate);
        return;
      }
      setNewName("");
      setNewDescription("");
      setShowForm(false);
      await load();
    } catch {
      setError(t.projects.networkError);
    } finally {
      setCreating(false);
    }
  }

  const enriched = useMemo(
    () =>
      projects
        .map((p) => enrich(p, t))
        .filter((p) => p.name.toLowerCase().includes(filter.toLowerCase())),
    [projects, filter, t],
  );

  return (
    <div className="min-h-screen bg-[#f4f5fb]">
      {/* Top bar */}
      <header className="h-[64px] px-8 flex items-center gap-10 sticky top-0 z-30 bg-[#f4f5fb]">
        <div className="relative w-[360px]">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder={t.projects.searchPlaceholder}
            className="w-full h-10 pl-11 pr-4 bg-white border border-slate-200 rounded-lg text-[14px] text-slate-700 outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] transition-all"
          />
        </div>
        <nav className="flex items-center gap-8 flex-1">
          <a href="#" className="text-[14px] font-semibold text-slate-700 hover:text-[#2563eb] transition-colors">
            Docs
          </a>
          <a href="#" className="text-[14px] font-semibold text-slate-700 hover:text-[#2563eb] transition-colors">
            Community
          </a>
        </nav>
        <UserMenu />
      </header>

      <main className="px-8 pt-12 pb-12">
        {/* Title row */}
        <div className="flex items-start justify-between gap-6 mb-10">
          <div>
            <h1 className="text-[36px] font-bold text-slate-900 tracking-tight leading-[1.1]">
              {t.projects.title}
            </h1>
            <p className="text-[15px] text-slate-500 mt-2">
              {t.projects.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative w-[280px]">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder={t.projects.filterPlaceholder}
                className="w-full h-12 pl-10 pr-3 bg-white border border-slate-200 rounded-xl text-[13px] text-slate-700 outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] transition-all"
              />
            </div>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="h-12 px-6 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-[14px] font-semibold shadow-sm transition-all flex items-center gap-2"
            >
              <Plus size={18} strokeWidth={2.5} />
              {t.projects.newProject}
            </button>
          </div>
        </div>

        {/* Filter chips row */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-200/70">
          <div className="flex items-center gap-3">
            {[t.projects.statusFilter, t.projects.techStackFilter, t.projects.ownerFilter].map((label) => (
              <button
                key={label}
                className="h-9 px-4 bg-white border border-slate-200 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
              >
                {label}
                <ChevronDown size={14} className="text-slate-400" />
              </button>
            ))}
          </div>
          <button className="text-[13px] font-medium text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-2">
            <ArrowDownWideNarrow size={15} />
            {t.projects.sortByActivity}
          </button>
        </div>

        {/* Create modal */}
        {showForm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowForm(false);
            }}
          >
            <form
              onSubmit={createProject}
              className="bg-white rounded-2xl p-7 shadow-2xl w-[480px] max-w-[92vw] border border-slate-200"
            >
              <div className="mb-5">
                <h2 className="text-[20px] font-bold text-slate-900">{t.projects.newProject}</h2>
              </div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                {t.projects.nameLabel}
              </label>
              <input
                ref={inputRef}
                type="text"
                placeholder={t.projects.namePlaceholder}
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setError("");
                }}
                disabled={creating}
                className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
              />
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5 mt-4">
                {t.projects.descriptionLabel}
              </label>
              <textarea
                placeholder={t.projects.descriptionPlaceholder}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                disabled={creating}
                rows={3}
                maxLength={500}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] resize-none"
              />
              {error && (
                <p className="mt-2 text-[12px] font-medium text-red-600">{error}</p>
              )}
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="h-10 px-4 border border-slate-200 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-slate-50 transition-all"
                >
                  {t.projects.cancel}
                </button>
                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold transition-all"
                >
                  {creating ? t.projects.creating : t.projects.create}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-2xl p-6 h-[280px] animate-pulse"
              />
            ))}
          </div>
        ) : enriched.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#e0e7ff] flex items-center justify-center text-[#2563eb] mx-auto mb-4">
              <TerminalSquare size={24} />
            </div>
            <p className="text-[15px] font-semibold text-slate-700 mb-1">{t.projects.noProjects}</p>
            <p className="text-[13px] text-slate-500 mb-5">
              {t.projects.noProjectsHint}
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-[13px] font-semibold inline-flex items-center gap-2"
            >
              <Plus size={16} strokeWidth={2.5} />
              {t.projects.newProject}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enriched.map((p) => (
              <ProjectCard key={p.id} project={p} onDeleted={load} t={t} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function ProjectCard({
  project,
  onDeleted,
  t,
}: {
  project: EnrichedProject;
  onDeleted: () => void;
  t: Dictionary;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function del() {
    setDeleting(true);
    await fetch("/api/projects", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId: project.id }),
    });
    setShowConfirm(false);
    setDeleting(false);
    onDeleted();
  }

  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm hover:shadow-md transition-all flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-[#e0e7ff] flex items-center justify-center text-[#2563eb] shrink-0">
            <TerminalSquare size={22} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[18px] font-bold text-slate-900 break-words leading-tight">
              {project.name}
            </h3>
            {project.isShared && project.sharedBy && (
              <p className="text-[12px] text-slate-500 mt-1.5">Shared by {project.sharedBy}</p>
            )}
          </div>
        </div>
        <span
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold ${STATUS_STYLES[project.statusKey]}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[project.statusKey]}`} />
          {t.projects.statuses[project.statusKey]}
        </span>
      </div>

      <p className="text-[13.5px] text-slate-600 leading-relaxed mb-6 line-clamp-3">
        {project.description}
      </p>

      <div className="mt-auto pt-5 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] text-slate-500 min-w-0">
          <Clock size={13} className="shrink-0" />
          <span className="truncate">{project.updatedLabel}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!project.isShared && (
            <button
              onClick={() => setShowConfirm(true)}
              disabled={deleting}
              title={t.projects.deleteProject}
              className="h-9 px-3 rounded-lg border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all flex items-center gap-1.5 text-[13px] font-medium"
            >
              <Trash2 size={14} />
              <span>{t.projects.deleteConfirmLabel}</span>
            </button>
          )}
          <button
            type="button"
            title={t.projects.openInVSCode}
            onClick={async () => {
              try {
                const res = await fetch(`/api/vscode/open?projectId=${project.id}`, {
                  method: "POST",
                });
                if (!res.ok) {
                  const data = await res.json().catch(() => ({}));
                  alert(data.error || t.projects.failedToStart);
                  return;
                }
                const { url } = await res.json();
                if (url) window.open(url, "_blank", "noopener,noreferrer");
              } catch {
                alert(t.projects.failedToStart);
              }
            }}
            className="h-9 px-4 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-[13px] font-semibold transition-all flex items-center gap-2 shadow-sm"
          >
            <ExternalLink size={14} />
            {t.projects.openInVSCode}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={showConfirm}
        title={t.projects.deleteConfirmTitle}
        message={t.projects.deleteConfirmMessage.replace("{name}", project.name)}
        confirmLabel={t.projects.deleteConfirmLabel}
        variant="danger"
        onConfirm={del}
        onCancel={() => setShowConfirm(false)}
      />
    </article>
  );
}
