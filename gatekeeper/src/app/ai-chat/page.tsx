"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import {
  Send,
  Bot,
  User,
  ChevronDown,
  Code,
  Box,
  Bug,
  Paperclip,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  MessageSquare,
} from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

type OllamaModel = {
  name: string;
  size?: number;
  modified_at?: string;
  details?: { parameter_size?: string; family?: string };
};

type ConversationSummary = {
  id: string;
  title: string;
  model: string | null;
  updatedAt: string;
};

export default function AILabPage() {
  const { status } = useSession();
  const [models, setModels] = useState<OllamaModel[]>([]);
  const [modelsError, setModelsError] = useState<string | null>(null);
  const [model, setModel] = useState<string>("");
  const [modelOpen, setModelOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "unauthenticated") redirect("/login");
  }, [status]);

  useEffect(() => {
    if (status !== "authenticated") return;
    (async () => {
      try {
        const res = await fetch("/api/chat/models");
        const data = await res.json();
        if (!res.ok) {
          setModelsError(data.error || "Failed to load models");
          return;
        }
        const list: OllamaModel[] = data.models || [];
        setModels(list);
        if (list.length > 0) setModel(list[0].name);
      } catch (err) {
        setModelsError(err instanceof Error ? err.message : "Network error");
      }
    })();
  }, [status]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  // Load conversation list
  useEffect(() => {
    if (status !== "authenticated") return;
    loadConversations();
  }, [status]);

  async function loadConversations() {
    try {
      const res = await fetch("/api/chat/conversations");
      if (!res.ok) return;
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch {}
  }

  async function openConversation(id: string) {
    try {
      const res = await fetch(`/api/chat/conversations/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      const conv = data.conversation;
      setCurrentId(conv.id);
      setMessages(
        (conv.messages || [])
          .filter((m: { role: string }) => m.role === "user" || m.role === "assistant")
          .map((m: { role: string; content: string }) => ({
            role: m.role as ChatMessage["role"],
            content: m.content,
          })),
      );
      if (conv.model) setModel(conv.model);
      setChatError(null);
    } catch {}
  }

  function newConversation() {
    setCurrentId(null);
    setMessages([]);
    setChatError(null);
    setInput("");
  }

  async function deleteConversation(id: string) {
    if (!confirm("Delete this conversation?")) return;
    await fetch(`/api/chat/conversations/${id}`, { method: "DELETE" });
    if (currentId === id) newConversation();
    loadConversations();
  }

  async function send() {
    if (!input.trim() || streaming || !model) return;
    setChatError(null);
    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, model, conversationId: currentId }),
      });

      const data = await res.json();
      if (!res.ok) {
        setChatError(data.error || `Request failed: ${res.status}`);
        setStreaming(false);
        return;
      }

      const content: string = data?.message?.content ?? "";
      setMessages((m) => [...m, { role: "assistant", content }]);
      if (data.conversationId) setCurrentId(data.conversationId);
      loadConversations();
    } catch (err) {
      setChatError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setStreaming(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="flex h-full bg-[#f4f5fb]">
      {/* Conversation history sidebar */}
      <aside className="w-[280px] bg-[#fafbfd] border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-200">
          <button
            onClick={newConversation}
            className="w-full h-10 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-lg text-[13px] font-semibold transition-all flex items-center justify-center gap-2"
          >
            <Plus size={16} strokeWidth={2.5} />
            New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 px-2 pt-1 pb-2">
            Conversations
          </p>
          {conversations.length === 0 ? (
            <p className="text-[12px] text-slate-400 px-2 py-4">No history yet</p>
          ) : (
            conversations.map((c) => (
              <div
                key={c.id}
                className={`group flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer transition-all ${
                  c.id === currentId
                    ? "bg-[#e0e7ff] text-[#2563eb]"
                    : "hover:bg-slate-100 text-slate-700"
                }`}
                onClick={() => openConversation(c.id)}
              >
                <MessageSquare size={14} className="shrink-0" />
                <span className="flex-1 text-[13px] truncate font-medium">
                  {c.title}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteConversation(c.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 transition-all p-1"
                  title="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[64px] px-8 flex items-center bg-[#f4f5fb]">
          <div>
            <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">AI Chat</h1>
            <p className="text-[12px] text-slate-500">
              Connected to <span className="font-mono">ollama.labshub.cc</span>
            </p>
          </div>
        </header>

        {modelsError && (
          <div className="mx-8 mt-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-[13px] text-red-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Could not load models from ollama.labshub.cc</p>
              <p className="text-[12px] text-red-600 mt-0.5">{modelsError}</p>
              <p className="text-[12px] text-red-600 mt-1">
                If the server requires authentication, set <code className="font-mono bg-red-100 px-1 rounded">OLLAMA_API_KEY</code> in <code className="font-mono bg-red-100 px-1 rounded">gatekeeper/.env</code>.
              </p>
            </div>
          </div>
        )}

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-6 space-y-6">
          {messages.length === 0 && !modelsError && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#e0e7ff] flex items-center justify-center text-[#2563eb] mb-4">
                <Bot size={28} />
              </div>
              <h2 className="text-[18px] font-bold text-slate-900">Start a conversation</h2>
              <p className="text-[14px] text-slate-500 mt-1.5 max-w-md">
                {models.length > 0
                  ? `${models.length} model${models.length === 1 ? "" : "s"} available. Select one above and ask anything.`
                  : "Connecting to Ollama..."}
              </p>
            </div>
          )}

          {messages.map((m, idx) => (
            <Message key={idx} message={m} />
          ))}

          {streaming && messages[messages.length - 1]?.role === "user" && (
            <div className="flex gap-4 max-w-[820px]">
              <div className="w-9 h-9 rounded-lg bg-[#2563eb] flex items-center justify-center shrink-0">
                <Bot className="text-white" size={18} />
              </div>
              <div className="flex items-center gap-1.5 px-5 py-3 bg-white border border-slate-200 rounded-2xl rounded-tl-none">
                <div className="w-1.5 h-1.5 bg-[#2563eb] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-1.5 h-1.5 bg-[#2563eb] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-1.5 h-1.5 bg-[#2563eb] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
        </div>

        {chatError && (
          <div className="mx-8 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-[13px] text-red-700 flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{chatError}</span>
          </div>
        )}

        {/* Input */}
        <footer className="p-6 border-t border-slate-200 bg-white">
          <div className="max-w-[900px] mx-auto space-y-3">
            <div className="flex items-center gap-2">
              {[
                { icon: Code, label: "Analyze Code" },
                { icon: Box, label: "Generate Component" },
                { icon: Bug, label: "Fix Errors" },
              ].map((action) => (
                <button
                  key={action.label}
                  onClick={() => setInput((v) => (v ? v + " " : "") + action.label + ": ")}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-medium text-slate-600 hover:bg-slate-100 transition-all"
                >
                  <action.icon size={14} />
                  {action.label}
                </button>
              ))}
            </div>
            <div className="relative bg-white border border-slate-200 rounded-2xl focus-within:ring-2 focus-within:ring-[#2563eb]/15 focus-within:border-[#2563eb] transition-all">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Ask anything... (Enter to send, Shift+Enter for newline)"
                className="w-full min-h-[90px] max-h-[260px] p-4 text-[14px] text-slate-900 outline-none resize-none bg-transparent rounded-2xl"
                disabled={!model || streaming}
              />
              <div className="flex items-center justify-between px-3 pb-3 gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="p-2 text-slate-400 hover:text-[#2563eb] transition-all"
                    title="Attach file (coming soon)"
                  >
                    <Paperclip size={18} />
                  </button>
                  <button
                    type="button"
                    className="p-2 text-slate-400 hover:text-[#2563eb] transition-all"
                    title="Attach image (coming soon)"
                  >
                    <ImageIcon size={18} />
                  </button>

                  {/* Model picker (moved here from header) */}
                  <div className="relative ml-1">
                    <button
                      type="button"
                      onClick={() => setModelOpen((v) => !v)}
                      disabled={models.length === 0}
                      className="h-9 px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[12px] font-medium text-slate-700 disabled:opacity-60 transition-all flex items-center gap-2 max-w-[260px]"
                    >
                      <Bot size={14} className="text-[#2563eb] shrink-0" />
                      <span className="truncate">
                        {model || (modelsError ? "Models unavailable" : "Loading…")}
                      </span>
                      <ChevronDown size={13} className="text-slate-400 shrink-0" />
                    </button>
                    {modelOpen && models.length > 0 && (
                      <div className="absolute bottom-full left-0 mb-2 w-[320px] max-h-[360px] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg z-30 p-1">
                        {models.map((m) => (
                          <button
                            key={m.name}
                            type="button"
                            onClick={() => {
                              setModel(m.name);
                              setModelOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-lg text-[13px] flex items-center justify-between gap-3 transition-colors ${
                              m.name === model
                                ? "bg-[#e0e7ff] text-[#2563eb] font-semibold"
                                : "text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            <span className="truncate">{m.name}</span>
                            {m.details?.parameter_size && (
                              <span className="text-[11px] text-slate-400 shrink-0">
                                {m.details.parameter_size}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={send}
                  disabled={!input.trim() || streaming || !model}
                  className="w-10 h-10 bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all shrink-0"
                  title="Send"
                >
                  {streaming ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Message({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end gap-4">
        <div className="max-w-[680px] bg-[#2563eb] text-white rounded-2xl rounded-br-none px-5 py-3 text-[14px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
          <User className="text-slate-500" size={18} />
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-4 max-w-[820px]">
      <div className="w-9 h-9 rounded-lg bg-[#2563eb] flex items-center justify-center shrink-0">
        <Bot className="text-white" size={18} />
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-5 text-slate-700 text-[14px] leading-relaxed whitespace-pre-wrap shadow-sm">
        {message.content || (
          <span className="text-slate-400 italic">…</span>
        )}
      </div>
    </div>
  );
}
