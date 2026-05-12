"use client";

import { useState, useRef, useEffect } from "react";
import { useSession } from "next-auth/react";
import { 
  Sparkles, 
  Cpu, 
  Zap, 
  X, 
  Eraser, 
  MessageSquare, 
  Send, 
  Bot, 
  Terminal, 
  ShieldAlert,
  Brain,
  Layers,
  ChevronRight,
  User,
  Activity
} from "lucide-react";

export default function AIAssistant() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [model, setModel] = useState("deepseek-v4-flash:cloud");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persistence logic
  const storageKey = session?.user?.email ? `vscodelab_chat_${session.user.email}` : null;

  useEffect(() => {
    if (storageKey) {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const { messages: savedMessages, model: savedModel } = JSON.parse(saved);
          setMessages(savedMessages || []);
          setModel(savedModel || "deepseek-v4-flash:cloud");
        } catch (e) {
          console.error("Failed to load chat history");
        }
      }
    }
  }, [storageKey]);

  useEffect(() => {
    if (storageKey && messages.length > 0) {
      const maxMessages = 50;
      const trimmed = messages.length > maxMessages ? messages.slice(-maxMessages) : messages;
      try {
        const serialized = JSON.stringify({ messages: trimmed, model });
        if (serialized.length < 100_000) {
          localStorage.setItem(storageKey, serialized);
        }
      } catch { /* localStorage full */ }
    }
  }, [messages, model, storageKey]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  useEffect(() => {
    const handleOpen = () => {
      if (!session) return;
      setIsOpen(true);
      setTimeout(() => {
        const input = document.querySelector('textarea');
        if (input) (input as HTMLTextAreaElement).focus();
      }, 100);
    };
    window.addEventListener('open-ai-assistant', handleOpen);
    return () => window.removeEventListener('open-ai-assistant', handleOpen);
  }, [session]);

  const handleClear = () => {
    setMessages([]);
    if (storageKey) localStorage.removeItem(storageKey);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: [...messages, userMessage],
          model: model 
        }),
      });

      if (!response.body) return;
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = { role: "assistant", content: "" };
      setMessages(prev => [...prev, assistantMessage]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            if (data.message?.content) {
              assistantMessage.content += data.message.content;
              setMessages(prev => {
                const next = [...prev];
                next[next.length - 1] = { ...assistantMessage };
                return next;
              });
            }
          } catch (e) {
            // Not JSON
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Toggle */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/40 hover:scale-110 active:scale-95 transition-all z-[100] border border-white/20 group"
          aria-label="Open AI Assistant"
        >
          <Sparkles className="text-white group-hover:rotate-12 transition-transform" size={24} />
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#020617] animate-pulse"></div>
        </button>
      )}

      {/* Full-Screen Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-[200] animate-in fade-in duration-500">
          <div className="absolute inset-0 bg-[#020617]/95 backdrop-blur-2xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,_rgba(99,102,241,0.15),_transparent_80%)]" />

        <div className="relative h-full flex flex-col max-w-6xl mx-auto px-6 py-12 lg:py-16">
          
          {/* Header */}
          <div className="flex justify-between items-start mb-16 px-4">
            <div className="flex items-center gap-10">
              <div className="relative group">
                <div className="absolute -inset-2 bg-indigo-500/20 rounded-[32px] blur-xl opacity-50 group-hover:opacity-100 transition duration-500"></div>
                <div className="relative w-20 h-20 bg-gradient-to-tr from-indigo-500 to-violet-600 rounded-[28px] flex items-center justify-center shadow-2xl shadow-indigo-500/30">
                  <Bot size={40} className="text-white" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_#10b981]"></div>
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500/80 italic">Neural Engine Online</p>
                </div>
                <h1 className="text-5xl font-black text-white italic tracking-tightest leading-none uppercase">
                  INTELLIGENCE <br/>
                  <span className="text-indigo-500 not-italic tracking-[0.1em]">LABORATORY</span>
                </h1>
              </div>
            </div>
            
            <div className="flex items-center gap-6 pt-2">
              <button 
                onClick={handleClear} 
                className="flex items-center gap-2 text-[10px] font-black text-zinc-500 hover:text-red-400 uppercase tracking-[0.2em] transition-all bg-white/[0.03] px-4 py-2 rounded-lg border border-white/[0.05]"
              >
                <Eraser size={12} /> Clear Registry
              </button>
              <button 
                onClick={() => setIsOpen(false)} 
                className="w-14 h-14 rounded-2xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all group"
              >
                <X size={24} className="group-hover:rotate-90 transition-transform" />
              </button>
            </div>
          </div>

          {/* Conversation Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto pr-6 space-y-10 scrollbar-industrial px-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-20">
                <div className="w-24 h-24 bg-white/[0.02] border border-white/5 rounded-[40px] flex items-center justify-center mb-10 shadow-inner group">
                  <Brain size={48} className="text-zinc-800 group-hover:text-indigo-500/40 transition-colors" />
                </div>
                <h3 className="text-3xl font-black text-white mb-6 uppercase tracking-tightest italic">System Ready for Inquiry</h3>
                <p className="text-xs text-zinc-500 leading-relaxed font-bold uppercase tracking-[0.3em] max-w-md">
                  Deeply integrated workspace intelligence. Access project diagnostics, cluster logs, and security protocols via neural bridge.
                </p>
                <div className="mt-12 flex flex-wrap justify-center gap-4">
                  {[
                    { label: "Analyze Cluster", icon: Activity },
                    { label: "Review Security", icon: ShieldAlert },
                    { label: "Instance Metrics", icon: Terminal }
                  ].map(suggestion => (
                    <button 
                      key={suggestion.label}
                      onClick={() => setInput(suggestion.label)}
                      className="flex items-center gap-3 px-6 py-3 rounded-xl bg-white/[0.03] border border-white/[0.05] text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:bg-white hover:text-black hover:border-white transition-all group"
                    >
                      <suggestion.icon size={12} className="group-hover:text-black" />
                      {suggestion.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`relative px-10 py-8 rounded-[32px] text-base leading-relaxed transition-all ${
                  m.role === 'user' 
                    ? 'bg-indigo-600 text-white font-bold rounded-tr-none max-w-[75%] shadow-2xl shadow-indigo-500/20' 
                    : 'glass-card border-white/[0.05] rounded-tl-none max-w-[85%] font-medium'
                }`}>
                  <div className="whitespace-pre-wrap font-mono text-[14px] leading-relaxed tracking-tight">
                    {m.content}
                  </div>
                </div>
                <div className={`mt-4 flex items-center gap-3 px-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                    m.role === 'user' ? 'bg-zinc-800 border-zinc-700 text-zinc-400' : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                  }`}>
                    {m.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <span className="text-[9px] font-black text-zinc-600 uppercase tracking-[0.3em] italic">
                    {m.role === 'user' ? 'Lead Operator' : 'Core Intelligence'}
                  </span>
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex items-center gap-5 bg-indigo-500/5 border border-indigo-500/10 px-10 py-6 rounded-3xl w-fit animate-pulse">
                <div className="flex gap-2">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span className="text-[10px] font-black text-indigo-400/60 uppercase tracking-[0.4em] italic">Synthesizing Response...</span>
              </div>
            )}
          </div>

          {/* Footer Input */}
          <div className="mt-12 bg-white/[0.01] border-t border-white/[0.03] pt-12 px-4">
            <div className="flex gap-3 mb-10 overflow-x-auto scrollbar-hide pb-2 justify-center">
              {[
                { id: "deepseek-v4-flash:cloud", label: "DEEPSEEK V4" },
                { id: "llama-3-8b", label: "LLAMA 3" },
                { id: "gpt-4-turbo", label: "GPT-4" },
                { id: "claude-3-5-sonnet", label: "CLAUDE 3" }
              ].map(m => (
                <button 
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  className={`px-8 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border ${
                    model === m.id 
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl shadow-indigo-500/20' 
                      : 'bg-white/[0.03] border-white/[0.05] text-zinc-600 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            
            <form onSubmit={handleSend} className="relative max-w-4xl mx-auto group">
              <div className="absolute -inset-1 bg-indigo-500/10 rounded-[30px] blur-lg opacity-0 group-focus-within:opacity-100 transition duration-700"></div>
              <textarea 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e as any);
                  }
                }}
                placeholder="Initialize Neural Bridge..."
                className="relative w-full bg-black/60 border border-white/10 rounded-[28px] px-10 py-8 text-lg text-white placeholder:text-zinc-800 outline-none focus:border-indigo-500/50 transition-all resize-none pr-32 backdrop-blur-xl font-mono tracking-tight"
                rows={2}
              />
              <button 
                type="submit"
                disabled={loading || !input.trim()}
                className="absolute right-5 bottom-5 w-16 h-16 bg-white text-black rounded-2xl flex items-center justify-center hover:bg-indigo-500 hover:text-white transition-all disabled:opacity-20 shadow-2xl active:scale-95 group/btn"
              >
                <Send size={24} className="group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
              </button>
            </form>
            <div className="flex items-center justify-center gap-6 mt-10">
              <div className="flex items-center gap-2 opacity-20">
                <ShieldAlert size={12} className="text-indigo-400" />
                <span className="text-[9px] font-black text-white uppercase tracking-[0.5em] italic">Quantum-Secure Channel</span>
              </div>
              <div className="w-1 h-1 rounded-full bg-zinc-800"></div>
              <div className="flex items-center gap-2 opacity-20">
                <Layers size={12} className="text-indigo-400" />
                <span className="text-[9px] font-black text-white uppercase tracking-[0.5em] italic">Neural Processing Hub</span>
              </div>
            </div>
          </div>
        </div>
      </div>)}
    </>
  );
}

