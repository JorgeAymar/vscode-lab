"use client";

import { useState } from "react";
import Link from "next/link";

const skillsData: Record<string, { name: string; desc: string; color: string }[]> = {
  engineering: [
    { name: "Frontend Developer", desc: "React, UI implementation, performance optimization", color: "cyan" },
    { name: "Backend Architect", desc: "API design, database architecture, scalability", color: "blue" },
    { name: "DevOps Automator", desc: "CI/CD, infrastructure automation, cloud ops", color: "purple" },
    { name: "AI Engineer", desc: "ML models, deployment, AI integration", color: "indigo" },
    { name: "Security Engineer", desc: "Threat modeling, secure code review", color: "red" },
    { name: "Mobile App Builder", desc: "iOS/Android, React Native, Flutter", color: "green" },
    { name: "Rapid Prototyper", desc: "Fast POC development, MVPs", color: "yellow" },
    { name: "Code Reviewer", desc: "Constructive review, security, maintainability", color: "orange" },
    { name: "Database Optimizer", desc: "Schema design, query optimization", color: "teal" },
    { name: "Software Architect", desc: "System design, DDD, trade-off analysis", color: "pink" },
    { name: "SRE", desc: "SLOs, error budgets, observability", color: "violet" },
    { name: "Technical Writer", desc: "Developer docs, API reference, tutorials", color: "slate" },
  ],
  design: [
    { name: "UI Designer", desc: "Visual design, component libraries, design systems", color: "pink" },
    { name: "UX Researcher", desc: "User testing, behavior analysis", color: "green" },
    { name: "UX Architect", desc: "CSS systems, implementation guidance", color: "blue" },
    { name: "Brand Guardian", desc: "Brand identity, consistency, positioning", color: "purple" },
    { name: "Visual Storyteller", desc: "Visual narratives, multimedia content", color: "orange" },
    { name: "Whimsy Injector", desc: "Personality, micro-interactions, delight", color: "yellow" },
    { name: "Image Prompt Engineer", desc: "AI image generation, photography", color: "indigo" },
    { name: "Inclusive Visuals Spec.", desc: "Representation, bias mitigation", color: "teal" },
  ],
  marketing: [
    { name: "Growth Hacker", desc: "Rapid user acquisition, viral loops", color: "green" },
    { name: "Content Creator", desc: "Multi-platform content, storytelling", color: "blue" },
    { name: "SEO Specialist", desc: "Technical SEO, content strategy, links", color: "orange" },
    { name: "Social Media Strategist", desc: "Cross-platform strategy, campaigns", color: "pink" },
    { name: "TikTok Strategist", desc: "Viral content, algorithm optimization", color: "purple" },
    { name: "Twitter Engager", desc: "Real-time engagement, thought leadership", color: "cyan" },
    { name: "Instagram Curator", desc: "Visual storytelling, community", color: "indigo" },
    { name: "Reddit Community Builder", desc: "Authentic engagement, value content", color: "orange" },
    { name: "LinkedIn Content Creator", desc: "Personal branding, B2B content", color: "blue" },
    { name: "Podcast Strategist", desc: "Content strategy, platform optimization", color: "violet" },
    { name: "Email Marketer", desc: "Sequences, automation, lifecycle", color: "teal" },
    { name: "Analytics Tracker", desc: "GA4, conversion tracking, attribution", color: "slate" },
    { name: "CRO Specialist", desc: "Conversion optimization, A/B testing", color: "red" },
    { name: "App Store Optimizer", desc: "ASO, conversion, discoverability", color: "cyan" },
    { name: "AI Citation Strategist", desc: "AEO/GEO, AI recommendation visibility", color: "indigo" },
  ],
  strategy: [
    { name: "Product Manager", desc: "Full lifecycle product ownership", color: "blue" },
    { name: "CEO Advisor", desc: "Strategic decision-making, org development", color: "purple" },
    { name: "CFO Advisor", desc: "Financial modeling, fundraising strategy", color: "green" },
    { name: "CMO Advisor", desc: "Brand positioning, growth model design", color: "pink" },
    { name: "CTO Advisor", desc: "Tech strategy, architecture decisions", color: "red" },
    { name: "COO Advisor", desc: "Process design, OKR execution", color: "orange" },
    { name: "Business Analyst", desc: "Requirements, process improvement", color: "teal" },
    { name: "Competitive Intel", desc: "Competitor analysis, market positioning", color: "indigo" },
    { name: "Board Deck Builder", desc: "Investor updates, board narratives", color: "violet" },
    { name: "Company OS", desc: "EOS, Scaling Up, OKR-native ops", color: "slate" },
  ],
  support: [
    { name: "Support Responder", desc: "Customer service, issue resolution", color: "green" },
    { name: "Analytics Reporter", desc: "Data analysis, dashboards, KPIs", color: "blue" },
    { name: "Finance Tracker", desc: "Financial planning, budget management", color: "teal" },
    { name: "Infrastructure Maintainer", desc: "System reliability, monitoring", color: "purple" },
    { name: "Legal Compliance Checker", desc: "Compliance, regulations, risk", color: "red" },
    { name: "Exec Summary Generator", desc: "C-suite communication, summaries", color: "orange" },
  ],
  testing: [
    { name: "Evidence Collector", desc: "Screenshot-based QA, visual proof", color: "cyan" },
    { name: "Reality Checker", desc: "Evidence-based certification, gates", color: "blue" },
    { name: "Performance Benchmarker", desc: "Speed testing, load testing", color: "orange" },
    { name: "API Tester", desc: "API validation, integration testing", color: "purple" },
    { name: "Accessibility Auditor", desc: "WCAG auditing, screen reader test", color: "green" },
    { name: "Test Results Analyzer", desc: "Test evaluation, coverage reporting", color: "teal" },
    { name: "Workflow Optimizer", desc: "Process analysis, automation", color: "pink" },
    { name: "Tool Evaluator", desc: "Technology assessment, selection", color: "indigo" },
  ],
};

const categories = [
  { id: "engineering", name: "Engineering", icon: "🛠️", count: 12 },
  { id: "design", name: "Design", icon: "🎨", count: 8 },
  { id: "marketing", name: "Marketing", icon: "📈", count: 15 },
  { id: "strategy", name: "Strategy", icon: "🧠", count: 10 },
  { id: "support", name: "Support", icon: "🎧", count: 6 },
  { id: "testing", name: "QA & Testing", icon: "🛡️", count: 8 },
];

const colorMap: Record<string, string> = {
  cyan: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/30 text-cyan-400",
  blue: "from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-400",
  purple: "from-purple-500/20 to-purple-600/5 border-purple-500/30 text-purple-400",
  indigo: "from-indigo-500/20 to-indigo-600/5 border-indigo-500/30 text-indigo-400",
  red: "from-red-500/20 to-red-600/5 border-red-500/30 text-red-400",
  green: "from-green-500/20 to-green-600/5 border-green-500/30 text-green-400",
  yellow: "from-yellow-500/20 to-yellow-600/5 border-yellow-500/30 text-yellow-400",
  orange: "from-orange-500/20 to-orange-600/5 border-orange-500/30 text-orange-400",
  teal: "from-teal-500/20 to-teal-600/5 border-teal-500/30 text-teal-400",
  pink: "from-pink-500/20 to-pink-600/5 border-pink-500/30 text-pink-400",
  violet: "from-violet-500/20 to-violet-600/5 border-violet-500/30 text-violet-400",
  slate: "from-slate-500/20 to-slate-600/5 border-slate-500/30 text-slate-400",
};

export default function SkillsPage() {
  const [selectedCategory, setSelectedCategory] = useState("engineering");
  const skills = skillsData[selectedCategory] || [];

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
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-slate-500">
                <span className="text-white font-bold">{skills.length}</span> skills in {categories.find(c => c.id === selectedCategory)?.name}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {skills.map((skill, i) => (
                <div key={i} className={`group p-8 bg-gradient-to-br ${colorMap[skill.color] || colorMap.slate} rounded-[32px] border transition-all backdrop-blur-sm relative overflow-hidden hover:shadow-xl`}>
                  <div className="absolute top-0 right-0 p-6 opacity-5">
                    <span className="text-6xl text-white font-black">#{i + 1}</span>
                  </div>
                  
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                    <span className="text-xl">{["🖥️", "🏗️", "🚀", "🤖", "🔒", "📱", "⚡", "👁️", "🗄️", "🏛️", "🛡️", "📚"][i % 12]}</span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-2">{skill.name}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-8">{skill.desc}</p>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <span className="px-3 py-1 bg-white/5 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-white/5">
                      {selectedCategory}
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
