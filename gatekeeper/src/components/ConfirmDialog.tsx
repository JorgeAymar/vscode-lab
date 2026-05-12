"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, ShieldAlert, X } from "lucide-react";

interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "default";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open, title, message,
  confirmLabel = "Confirm", cancelLabel = "Cancel",
  variant = "default",
  onConfirm, onCancel,
}: Props) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      confirmRef.current?.focus();
      const handler = (e: KeyboardEvent) => {
        if (e.key === "Escape") onCancel();
      };
      window.addEventListener("keydown", handler);
      return () => window.removeEventListener("keydown", handler);
    }
  }, [open, onCancel]);

  if (!open) return null;

  const isDanger = variant === "danger";

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div
        className={`glass-card !p-0 max-w-md w-full mx-4 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border-white/10 ${
          isDanger ? "border-red-500/20 shadow-red-500/5" : "border-indigo-500/20 shadow-indigo-500/5"
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`px-8 py-6 border-b border-white/[0.05] flex items-center gap-4 ${
          isDanger ? "bg-red-500/[0.02]" : "bg-indigo-500/[0.02]"
        }`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
            isDanger ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
          }`}>
            {isDanger ? <ShieldAlert size={20} /> : <AlertTriangle size={20} />}
          </div>
          <div>
            <h2 id="confirm-title" className="text-lg font-black tracking-tightest uppercase text-white">
              {title}
            </h2>
          </div>
          <button 
            onClick={onCancel}
            className="ml-auto text-zinc-600 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="px-8 py-8">
          <p className="text-zinc-400 text-sm font-medium leading-relaxed">
            {message}
          </p>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-white/[0.01] border-t border-white/[0.05] flex justify-end gap-4">
          <button 
            onClick={onCancel} 
            className="btn btn-secondary !h-11 px-6 text-[10px] font-black uppercase tracking-widest"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            onClick={onConfirm}
            className={`btn !h-11 px-8 text-[10px] font-black uppercase tracking-widest ${
              isDanger ? "!bg-red-500 hover:!bg-red-600 !text-white border-none" : "btn-primary"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

