"use client";

import { useState, useEffect } from "react";
import { 
  Trash2, 
  Share2, 
  ExternalLink, 
  User, 
  Calendar, 
  Box, 
  MoreVertical,
  Search,
  LayoutGrid,
  List as ListIcon,
  RefreshCw,
  Terminal,
  Activity,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight
} from "lucide-react";

export default function AdminProjectsList() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/projects");
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      console.error("Failed to fetch projects", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you absolutely sure? This will PERMANENTLY destroy all data associated with this cluster.")) return;
    const res = await fetch(`/api/admin/projects?id=${id}`, { method: "DELETE" });
    if (res.ok) fetchProjects();
  };

  const filtered = projects.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-[600px]">
      {/* List Toolbar */}
      <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search clusters or owners..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-14 pl-12 pr-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
          />
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={fetchProjects}
            className="h-12 px-6 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-100 transition-all flex items-center gap-2 shadow-sm"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            <span className="text-[10px] font-black uppercase tracking-widest">Refresh Registry</span>
          </button>
        </div>
      </div>

      {/* Projects Grid/List */}
      <div className="flex-1 p-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 rounded-[32px] bg-slate-50 animate-pulse border border-slate-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-24 h-24 rounded-[32px] bg-slate-50 border border-slate-100 flex items-center justify-center mb-8">
              <Box size={40} className="text-slate-200" />
            </div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tightest italic mb-2">Registry Empty</h3>
            <p className="text-sm font-medium text-slate-400">No active development clusters found matching your query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {filtered.map((project: any) => (
              <div 
                key={project.id}
                className="group relative bg-white border border-slate-200 rounded-[40px] p-8 hover:border-indigo-300 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500"
              >
                {/* Status Indicator */}
                <div className="absolute top-8 right-8 flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Active Cluster</span>
                </div>

                {/* Project Identity */}
                <div className="flex items-center gap-5 mb-8">
                  <div className="w-16 h-16 rounded-[24px] bg-slate-50 border border-slate-100 flex items-center justify-center group-hover:bg-indigo-50 group-hover:border-indigo-100 transition-colors">
                    <Terminal size={28} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tightest italic truncate">
                      {project.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <User size={12} className="text-slate-300" />
                      <span className="text-[10px] font-bold text-slate-400 truncate">{project.user.email}</span>
                    </div>
                  </div>
                </div>

                {/* Cluster Metadata */}
                <div className="space-y-4 mb-10">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 group-hover:bg-white group-hover:border-indigo-100 transition-all">
                    <div className="flex items-center gap-3">
                      <Calendar size={14} className="text-slate-300" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Deployed At</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-600">{new Date(project.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100 group-hover:bg-white group-hover:border-indigo-100 transition-all">
                    <div className="flex items-center gap-3">
                      <Activity size={14} className="text-slate-300" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Protocol</span>
                    </div>
                    <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-widest">SSH / WebSocket</span>
                  </div>
                </div>

                {/* Actions Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <a 
                    href={`/editor?folder=/workspace/${project.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-[0.98] shadow-xl shadow-slate-900/10 group-hover:bg-indigo-600 group-hover:shadow-indigo-600/20"
                  >
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Launch</span>
                    <ArrowUpRight size={16} />
                  </a>
                  
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleDelete(project.id)}
                      className="flex-1 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all active:scale-[0.98]"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button 
                      className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50 transition-all active:scale-[0.98]"
                    >
                      <MoreVertical size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
