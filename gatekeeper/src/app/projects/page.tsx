"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useSession } from "next-auth/react";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  Plus,
  Search,
  ChevronDown,
  ArrowDownWideNarrow,
  Clock,
  TerminalSquare,
  LayoutDashboard,
  Database,
  GitMerge,
  Trash2,
  ExternalLink,
} from "lucide-react";

type RawProject = {
  id: string;
  name: string;
  path: string;
  status: string;
  createdAt: string;
  instances: { url: string | null; port: number }[];
  isShared?: boolean;
  sharedBy?: string;
};

type StatusKey = "Live" | "Deploying" | "Paused";

type EnrichedProject = RawProject & {
  statusLabel: StatusKey;
  environment: string;
  description: string;
  stack: string[];
  icon: typeof TerminalSquare;
  updatedLabel: string;
};

const STACK_POOL = [
  ["TypeScript", "Node.js", "AWS ECS"],
  ["React", "Next.js", "Vercel"],
  ["Go", "PostgreSQL", "Docker"],
  ["TypeScript", "Apollo", "Kubernetes"],
  ["Python", "FastAPI", "Redis"],
  ["Rust", "Tokio", "gRPC"],
];

const ICON_POOL = [TerminalSquare, LayoutDashboard, Database, GitMerge];
const ENV_POOL = ["Production Environment", "Staging Environment", "Development Environment"];

function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "Recently";
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "Just now";
  if (m < 60) return `Updated ${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Updated ${h}h ago`;
  const d = Math.floor(h / 24);
  return `Updated ${d}d ago`;
}

function statusFromProject(p: RawProject, idx: number): StatusKey {
  const s = (p.status || "").toLowerCase();
  if (s === "running" || s === "active") return "Live";
  if (s === "deploying" || s === "starting") return "Deploying";
  if (s === "paused" || s === "stopped" || s === "offline") return "Paused";
  return (["Live", "Deploying", "Paused"] as StatusKey[])[idx % 3];
}

function enrich(p: RawProject, idx: number): EnrichedProject {
  return {
    ...p,
    statusLabel: statusFromProject(p, idx),
    environment: ENV_POOL[idx % ENV_POOL.length],
    description:
      "Core service workspace. Connected to the team cluster registry for collaborative deployments and shared dependencies.",
    stack: STACK_POOL[idx % STACK_POOL.length],
    icon: ICON_POOL[idx % ICON_POOL.length],
    updatedLabel: relativeTime(p.createdAt),
  };
}

const STATUS_STYLES: Record<StatusKey, string> = {
  Live: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Deploying: "bg-blue-50 text-blue-700 border-blue-100",
  Paused: "bg-slate-100 text-slate-500 border-slate-200",
};

const STATUS_DOT: Record<StatusKey, string> = {
  Live: "bg-emerald-500",
  Deploying: "bg-blue-500",
  Paused: "bg-slate-400",
};

export default function ProjectsPage() {
  const { data: session } = useSession();
  const [projects, setProjects] = useState<RawProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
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
        body: JSON.stringify({ name: newName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create");
        return;
      }
      setNewName("");
      setShowForm(false);
      await load();
    } catch {
      setError("Network error");
    } finally {
      setCreating(false);
    }
  }

  const enriched = useMemo(
    () =>
      projects
        .map((p, i) => enrich(p, i))
        .filter((p) => p.name.toLowerCase().includes(filter.toLowerCase())),
    [projects, filter],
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
            placeholder="Search..."
            className="w-full h-10 pl-11 pr-4 bg-white border border-slate-200 rounded-lg text-[14px] text-slate-700 outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] transition-all"
          />
        </div>
        <nav className="flex items-center gap-8">
          <a href="#" className="text-[14px] font-semibold text-slate-700 hover:text-[#2563eb] transition-colors">
            Docs
          </a>
          <a href="#" className="text-[14px] font-semibold text-slate-700 hover:text-[#2563eb] transition-colors">
            Community
          </a>
        </nav>
      </header>

      <main className="px-8 pt-12 pb-12">
        {/* Title row */}
        <div className="flex items-start justify-between gap-6 mb-10">
          <div>
            <h1 className="text-[36px] font-bold text-slate-900 tracking-tight leading-[1.1]">
              Projects Hub
            </h1>
            <p className="text-[15px] text-slate-500 mt-2">
              Manage and monitor your active deployments and workspaces.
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
                placeholder="Filter projects..."
                className="w-full h-12 pl-10 pr-3 bg-white border border-slate-200 rounded-xl text-[13px] text-slate-700 outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] transition-all"
              />
            </div>
            <button
              onClick={() => setShowForm((v) => !v)}
              className="h-12 px-6 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-xl text-[14px] font-semibold shadow-sm transition-all flex items-center gap-2"
            >
              <Plus size={18} strokeWidth={2.5} />
              New Project
            </button>
          </div>
        </div>

        {/* Filter chips row */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-200/70">
          <div className="flex items-center gap-3">
            {["Status", "Tech Stack", "Owner"].map((label) => (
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
            Sort by Activity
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
                <h2 className="text-[20px] font-bold text-slate-900">New Project</h2>
                <p className="text-[13px] text-slate-500 mt-1">
                  Spin up a fresh workspace in your lab.
                </p>
              </div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                Project name
              </label>
              <input
                ref={inputRef}
                type="text"
                placeholder="e.g. payment-gateway-v2"
                value={newName}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setError("");
                }}
                disabled={creating}
                className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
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
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold transition-all"
                >
                  {creating ? "Creating…" : "Create Project"}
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
            <p className="text-[15px] font-semibold text-slate-700 mb-1">No projects yet</p>
            <p className="text-[13px] text-slate-500 mb-5">
              Spin up your first workspace to get started.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-[13px] font-semibold inline-flex items-center gap-2"
            >
              <Plus size={16} strokeWidth={2.5} />
              New Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enriched.map((p) => (
              <ProjectCard key={p.id} project={p} onDeleted={load} />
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
}: {
  project: EnrichedProject;
  onDeleted: () => void;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const Icon = project.icon;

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
            <Icon size={22} />
          </div>
          <div className="min-w-0">
            <h3 className="text-[18px] font-bold text-slate-900 break-words leading-tight">
              {project.name}
            </h3>
            <p className="text-[13px] text-slate-500 mt-1.5">{project.environment}</p>
          </div>
        </div>
        <span
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold ${STATUS_STYLES[project.statusLabel]}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[project.statusLabel]}`} />
          {project.statusLabel}
        </span>
      </div>

      <p className="text-[13.5px] text-slate-600 leading-relaxed mb-5 line-clamp-3">
        {project.description}
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {project.stack.map((tag) => (
          <span
            key={tag}
            className="px-3 py-1 rounded-md bg-[#eef2ff] text-[#4338ca] text-[12px] font-medium"
          >
            {tag}
          </span>
        ))}
      </div>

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
              title="Delete project"
              className="w-9 h-9 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all flex items-center justify-center"
            >
              <Trash2 size={15} />
            </button>
          )}
          <a
            href={`/api/vscode/open?projectId=${project.id}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Open in new VSCode window"
            className="h-9 px-4 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-[13px] font-semibold transition-all flex items-center gap-2 shadow-sm"
          >
            <ExternalLink size={14} />
            Open in VSCode
          </a>
        </div>
      </div>

      <ConfirmDialog
        open={showConfirm}
        title="Delete Project"
        message={`Permanently delete ${project.name}? This cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={del}
        onCancel={() => setShowConfirm(false)}
      />
    </article>
  );
}
