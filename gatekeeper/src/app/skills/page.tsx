"use client";

import { useState } from "react";
import Link from "next/link";

const categories = [
  { id: "engineering", name: "Engineering", icon: "🛠️", count: 12 },
  { id: "design", name: "Design", icon: "🎨", count: 8 },
  { id: "marketing", name: "Marketing", icon: "📈", count: 15 },
  { id: "strategy", name: "Strategy", icon: "🧠", count: 10 },
  { id: "support", name: "Support", icon: "🎧", count: 6 },
  { id: "testing", name: "QA & Testing", icon: "🛡️", count: 8 },
];

export default function SkillsPage() {
  const [selectedCategory, setSelectedCategory] = useState("engineering");

  return (
    <div className="min-h-screen bg-[#020617] p-8 lg:p-12 font-sans">
      <div className="max-w-7xl mx-auto space-y-12">
        <header className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">Skills Library</h1>
            <p className="text-slate-500 mt-2 text-lg">Browse and deploy specialized agent identities in VSCode Lab.</p>
          </div>
          <Link href="/dashboard" className="text-sm font-bold text-slate-500 hover:text-white transition-colors">
            ← Back to Projects
          </Link>
        </header>

        {/* Categories Sidebar + Grid */}
        <div className="flex flex-col lg:flex-row gap-12">
          <aside className="lg:w-64 space-y-2">
            <p className="text-[11px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4 ml-4">Categories</p>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all ${
                  selectedCategory === cat.id 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                    : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span>{cat.icon}</span>
                  <span className="font-bold text-sm">{cat.name}</span>
                </div>
                <span className={`text-[10px] font-black ${selectedCategory === cat.id ? "text-blue-100" : "text-slate-700"}`}>
                  {cat.count}
                </span>
              </button>
            ))}
          </aside>

          <main className="flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {/* This would be dynamically mapped from the /skills folder in a real scenario */}
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="group p-8 bg-slate-900/40 border border-slate-800 rounded-[32px] hover:border-blue-500/50 transition-all backdrop-blur-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                    <span className="text-6xl text-white font-black">#{i}</span>
                  </div>
                  
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                    <span className="text-xl">🤖</span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-2">Agent Specialist</h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-8">
                    Expert in complex systems architecture and high-scale production deployments.
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <span className="px-3 py-1 bg-blue-500/10 text-blue-400 text-[10px] font-black uppercase tracking-widest rounded-full">
                      Ready to deploy
                    </span>
                    <button className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                      View Details →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
