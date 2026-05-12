"use client";

import { useEffect, useMemo, useState, FormEvent } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Filter,
  Calendar,
  CheckCircle2,
  Trash2,
  X,
} from "lucide-react";
import { useT, useLanguage } from "@/context/LanguageContext";

type Priority = "low" | "medium" | "high";
type Status = "in_progress" | "scheduled" | "completed";

type Todo = {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: Status;
  dueDate: string | null;
  done: boolean;
  createdAt: string;
};

type FilterStatus = "all" | Status;

const PRIORITY_STYLES: Record<Priority, string> = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-slate-50 text-slate-600 border-slate-200",
};

const STATUS_DOT: Record<Status, string> = {
  in_progress: "bg-[#2563eb]",
  scheduled: "bg-slate-400",
  completed: "bg-emerald-500",
};

function formatDue(iso: string | null, locale: string, today: string, tomorrow: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOfDay(d) - startOfDay(now)) / 86_400_000);
  if (diffDays === 0) return today;
  if (diffDays === 1) return tomorrow;
  try {
    return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(d);
  } catch {
    return d.toLocaleDateString();
  }
}

export default function TodoPage() {
  const { status: authStatus } = useSession();
  const router = useRouter();
  const t = useT();
  const { locale } = useLanguage();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  useEffect(() => {
    if (authStatus === "unauthenticated") router.replace("/login");
  }, [authStatus, router]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/todos");
        if (!res.ok) throw new Error("load");
        const data = await res.json();
        if (alive) setTodos(data.todos || []);
      } catch {
        if (alive) setError("load");
      }
    })();
    return () => {
      alive = false;
    };
  }, [authStatus]);

  const filtered = useMemo(
    () => (filter === "all" ? todos : todos.filter((x) => x.status === filter)),
    [todos, filter],
  );

  const grouped = useMemo(() => {
    return {
      in_progress: filtered.filter((x) => x.status === "in_progress"),
      scheduled: filtered.filter((x) => x.status === "scheduled"),
      completed: filtered.filter((x) => x.status === "completed"),
    };
  }, [filtered]);

  async function createTodo(input: Omit<Todo, "id" | "createdAt" | "done">) {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error("create");
    const created = (await res.json()) as Todo;
    setTodos((prev) => [created, ...prev]);
  }

  async function toggleDone(todo: Todo) {
    const nextStatus: Status = todo.status === "completed" ? "in_progress" : "completed";
    setTodos((prev) =>
      prev.map((x) => (x.id === todo.id ? { ...x, status: nextStatus, done: nextStatus === "completed" } : x)),
    );
    try {
      await fetch("/api/todos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: todo.id, status: nextStatus }),
      });
    } catch {
      setTodos((prev) =>
        prev.map((x) => (x.id === todo.id ? { ...x, status: todo.status, done: todo.done } : x)),
      );
    }
  }

  async function remove(id: string) {
    const prev = todos;
    setTodos((p) => p.filter((x) => x.id !== id));
    try {
      await fetch("/api/todos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch {
      setTodos(prev);
    }
  }

  if (authStatus === "loading") return null;

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
            {t.todo.title}
          </h1>
          <p className="text-[14px] text-slate-500 mt-1">{t.todo.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => setShowFilterMenu((v) => !v)}
            className="h-10 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[13px] font-medium flex items-center gap-2 transition-all"
          >
            <Filter size={14} />
            {t.todo.filter}
          </button>
          {showFilterMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowFilterMenu(false)} />
              <div className="absolute right-[140px] top-12 w-[180px] bg-white border border-slate-200 rounded-xl shadow-lg z-20 p-1">
                {([
                  ["all", "All"],
                  ["in_progress", t.todo.statuses.in_progress],
                  ["scheduled", t.todo.statuses.scheduled],
                  ["completed", t.todo.statuses.completed],
                ] as [FilterStatus, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setFilter(key);
                      setShowFilterMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-md text-[13px] transition-colors ${
                      filter === key
                        ? "bg-[#e0e7ff] text-[#2563eb] font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="h-10 px-4 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-[13px] font-semibold flex items-center gap-2 shadow-sm transition-all"
          >
            <Plus size={15} />
            {t.todo.newTask}
          </button>
        </div>
      </header>

      {error && (
        <p className="mb-3 text-[12px] font-medium text-red-600">{error}</p>
      )}

      {todos.length === 0 ? (
        <div className="text-center text-slate-400 text-[14px] py-16">
          {t.todo.empty}
        </div>
      ) : (
        <div className="space-y-8">
          <Section
            label={t.todo.statuses.in_progress}
            statusKey="in_progress"
            count={grouped.in_progress.length}
            items={grouped.in_progress}
            onToggle={toggleDone}
            onRemove={remove}
            locale={locale}
            t={t}
          />
          <Section
            label={t.todo.statuses.scheduled}
            statusKey="scheduled"
            count={grouped.scheduled.length}
            items={grouped.scheduled}
            onToggle={toggleDone}
            onRemove={remove}
            locale={locale}
            t={t}
          />
          <Section
            label={t.todo.statuses.completed}
            statusKey="completed"
            count={grouped.completed.length}
            items={grouped.completed}
            onToggle={toggleDone}
            onRemove={remove}
            locale={locale}
            t={t}
          />
        </div>
      )}

      {showModal && (
        <NewTaskModal
          onClose={() => setShowModal(false)}
          onSave={async (data) => {
            await createTodo(data);
            setShowModal(false);
          }}
          t={t}
        />
      )}
    </div>
  );
}

function Section({
  label,
  statusKey,
  count,
  items,
  onToggle,
  onRemove,
  locale,
  t,
}: {
  label: string;
  statusKey: Status;
  count: number;
  items: Todo[];
  onToggle: (todo: Todo) => void;
  onRemove: (id: string) => void;
  locale: string;
  t: ReturnType<typeof useT>;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <span className={`w-2 h-2 rounded-full ${STATUS_DOT[statusKey]}`} />
        <h2 className="text-[18px] font-bold text-slate-900">{label}</h2>
        <span className="text-[12px] font-semibold text-slate-500 bg-slate-100 rounded-full px-2 py-0.5">
          {count}
        </span>
      </div>
      <ul className="space-y-2">
        {items.map((todo) => (
          <li
            key={todo.id}
            className="group flex items-start gap-4 bg-white border border-slate-200/70 rounded-xl px-5 py-4 hover:border-slate-300 transition-all"
          >
            <button
              onClick={() => onToggle(todo)}
              className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] border-2 flex items-center justify-center shrink-0 transition-all ${
                todo.status === "completed"
                  ? "bg-slate-400 border-slate-400 text-white"
                  : "border-slate-300 hover:border-[#2563eb]"
              }`}
              aria-label="toggle"
            >
              {todo.status === "completed" && <CheckCircle2 size={14} />}
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-[14px] font-semibold ${
                    todo.status === "completed"
                      ? "text-slate-400 line-through"
                      : "text-slate-900"
                  }`}
                >
                  {todo.title}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${PRIORITY_STYLES[todo.priority]}`}
                >
                  {t.todo.priorities[todo.priority]}
                </span>
              </div>
              {todo.description && (
                <p
                  className={`text-[13px] mt-1 ${
                    todo.status === "completed" ? "text-slate-400" : "text-slate-600"
                  }`}
                >
                  {todo.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {todo.dueDate && (
                <div className="flex items-center gap-1.5 text-[12px] text-slate-500">
                  <Calendar size={13} />
                  {formatDue(todo.dueDate, locale, t.todo.today, t.todo.tomorrow)}
                </div>
              )}
              <button
                onClick={() => onRemove(todo.id)}
                title={t.todo.delete}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition-all"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NewTaskModal({
  onClose,
  onSave,
  t,
}: {
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string | null;
    priority: Priority;
    status: Status;
    dueDate: string | null;
  }) => Promise<void>;
  t: ReturnType<typeof useT>;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [status, setStatus] = useState<Status>("in_progress");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setErr(null);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        status,
        dueDate: dueDate || null,
      });
    } catch {
      setErr("save");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-[18px] font-bold text-slate-900">{t.todo.newTask}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 transition-colors"
            aria-label="close"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              {t.todo.titleLabel}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={280}
              required
              autoFocus
              className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              {t.todo.descriptionLabel}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              rows={3}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb] resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                {t.todo.priorityLabel}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
              >
                <option value="low">{t.todo.priorities.low}</option>
                <option value="medium">{t.todo.priorities.medium}</option>
                <option value="high">{t.todo.priorities.high}</option>
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                {t.todo.statusLabel}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as Status)}
                className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
              >
                <option value="in_progress">{t.todo.statuses.in_progress}</option>
                <option value="scheduled">{t.todo.statuses.scheduled}</option>
                <option value="completed">{t.todo.statuses.completed}</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              {t.todo.dueDateLabel}
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-[14px] outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
            />
          </div>
          {err && <p className="text-[12px] text-red-600 font-medium">{err}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[13px] font-semibold transition-all"
            >
              {t.todo.cancel}
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="h-10 px-5 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white rounded-lg text-[13px] font-semibold transition-all"
            >
              {t.todo.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
