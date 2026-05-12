"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { 
  Terminal, 
  Database, 
  ShieldCheck, 
  Server,
  LayoutDashboard,
  Box,
  Layers,
  Search
} from "lucide-react";
import AdminProjectsList from "./AdminProjectsList";

export default function AdminProjectsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated" || !session?.user?.role || session.user.role !== "admin") {
      router.push("/dashboard");
    }
  }, [status, session]);

  if (status === "loading") return (
    <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-10 space-y-12 animate-in fade-in duration-700 bg-[#f8f9fc] min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600">Global Asset Management</p>
          </div>
          <h1 className="text-4xl font-black tracking-tightest uppercase text-slate-900 italic">Project Registry</h1>
          <p className="text-sm mt-2 font-medium text-slate-500">
            Audit and manage all development clusters across the global infrastructure network.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-5 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <Server size={16} className="text-indigo-500" />
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">Region: Global-01</span>
          </div>
        </div>
      </div>

      {/* Main List Container */}
      <div className="bg-white border border-slate-200 rounded-[48px] p-1 shadow-sm">
        <AdminProjectsList />
      </div>
    </div>
  );
}
