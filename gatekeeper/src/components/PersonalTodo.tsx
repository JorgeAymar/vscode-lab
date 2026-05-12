"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Plus, 
  Filter,
  CheckCircle,
  AlertCircle,
  Calendar
} from "lucide-react";

type Priority = "high" | "medium" | "low";
type TodoItem = {
  id: string;
  text: string;
  done: boolean;
  priority: Priority;
  createdAt: string;
};

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; ring: string }> = {
  high:   { label: "High",   color: "bg-rose-500", ring: "ring-rose-500/20" },
  medium: { label: "Medium", color: "bg-amber-500", ring: "ring-amber-500/20" },
  low:    { label: "Low",    color: "bg-indigo-400", ring: "ring-indigo-400/20" },
};

export default function PersonalTodo() {
  const { data: session } = useSession();
  const storageKey = session?.user?.email ? `lab_todo_${session.user.email}` : null;

  const [items, setItems] = useState<TodoItem[]>([]);
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");

  // Load from localStorage
  useEffect(() => {
    if (!storageKey) return;
    const saved = localStorage.getItem(storageKey);
    if (saved) setItems(JSON.parse(saved));
  }, [storageKey]);

  // Persist on change
  useEffect(() => {
    if (storageKey && items.length >= 0) {
      localStorage.setItem(storageKey, JSON.stringify(items));
    }
  }, [items, storageKey]);

  const add = () => {
    if (!input.trim()) return;
    setItems(prev => [{
      id: Date.now().toString(),
      text: input.trim(),
      done: false,
      priority,
      createdAt: new Date().toISOString(),
    }, ...prev]);
    setInput("");
  };

  const toggle = (id: string) =>
    setItems(prev => prev.map(i => i.id === id ? { ...i, done: !i.done } : i));

  const remove = (id: string) =>
    setItems(prev => prev.filter(i => i.id !== id));

  const filtered = items.filter(i =>
    filter === "all" ? true : filter === "done" ? i.done : !i.done
  );

  const pendingCount = items.filter(i => !i.done).length;

  return (
    <div className="glass-card !p-0 flex flex-col h-full overflow-hidden border-white/[0.05] shadow-2xl">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/[0.05] bg-white/[0.01]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-4 bg-indigo-500 rounded-full shadow-[0_0_8px_var(--accent)]"></div>
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-white">
              Tactical Registry
            </h3>
          </div>
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/[0.03]">
            {(["all", "pending", "done"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest transition-all ${
                  filter === f 
                    ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-zinc-500">
            <AlertCircle size={12} className="text-indigo-400/60" />
            <span className="text-[10px] font-bold uppercase tracking-tight">{pendingCount} Pending Ops</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-zinc-800"></div>
          <div className="flex items-center gap-1.5 text-zinc-500">
            <CheckCircle size={12} className="text-emerald-400/60" />
            <span className="text-[10px] font-bold uppercase tracking-tight">{items.length - pendingCount} Finalized</span>
          </div>
        </div>
      </div>

      {/* Input Section */}
      <div className="p-6 bg-white/[0.01] border-b border-white/[0.03] space-y-3">
        <div className="relative group">
          <input
            className="input !h-11 !pl-11 !bg-black/40 border-white/[0.05] focus:border-indigo-500/50 text-sm font-medium tracking-tight"
            placeholder="Initialize new objective..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && add()}
          />
          <Plus className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-indigo-400 transition-colors" size={16} />
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <select
              value={priority}
              onChange={e => setPriority(e.target.value as Priority)}
              className="input !h-10 !pl-10 !bg-black/40 border-white/[0.05] text-[10px] font-black uppercase tracking-widest cursor-pointer appearance-none"
            >
              {(Object.keys(PRIORITY_CONFIG) as Priority[]).map(p => (
                <option key={p} value={p} className="bg-zinc-900">{PRIORITY_CONFIG[p].label} Priority</option>
              ))}
            </select>
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" size={14} />
          </div>
          <button onClick={add} className="btn btn-primary !h-10 px-6 text-[10px] font-black uppercase tracking-widest">
            Execute
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto scrollbar-industrial min-h-0">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-center justify-center mb-4">
              <CheckCircle2 size={24} className="text-zinc-700" />
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">
              {filter === "done" ? "Telemetry: No logs found" : "Cluster: No pending objectives"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.03]">
            {filtered.map(item => (
              <div
                key={item.id}
                className={`flex items-center gap-4 px-6 py-4 transition-all group hover:bg-white/[0.02] ${
                  item.done ? "opacity-40" : "opacity-100"
                }`}
              >
                {/* Priority Indicator */}
                <div className={`w-1 h-8 rounded-full flex-shrink-0 transition-all group-hover:scale-y-110 ${PRIORITY_CONFIG[item.priority].color} shadow-lg shadow-black/40`}></div>
                
                {/* Checkbox Trigger */}
                <button 
                  onClick={() => toggle(item.id)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                    item.done 
                      ? "bg-indigo-500 border-indigo-500 text-white" 
                      : "border-white/10 text-transparent hover:border-indigo-500/50"
                  }`}
                >
                  <CheckCircle size={12} strokeWidth={4} />
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold tracking-tight transition-all truncate ${
                    item.done ? "text-zinc-600 line-through" : "text-zinc-300"
                  }`}>
                    {item.text}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar size={10} className="text-zinc-700" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-zinc-700">
                      Log: {new Date(item.createdAt).toLocaleDateString([], { month: 'short', day: '2-digit' })}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <button
                  onClick={() => remove(item.id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

