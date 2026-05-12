export default function Loading() {
  return (
    <div className="pt-14 min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: "var(--accent)", animationDelay: "0s" }} />
        <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: "var(--accent)", animationDelay: "0.15s" }} />
        <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: "var(--accent)", animationDelay: "0.3s" }} />
      </div>
    </div>
  );
}
