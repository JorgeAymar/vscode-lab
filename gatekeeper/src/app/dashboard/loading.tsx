export default function Loading() {
  return (
    <div className="pt-14 min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-48 rounded" style={{ background: "var(--bg-card)" }} />
          <div className="h-4 w-64 rounded" style={{ background: "var(--bg-card)" }} />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card p-4 space-y-3">
                <div className="h-4 w-20 rounded" style={{ background: "var(--bg-card)" }} />
                <div className="h-8 w-16 rounded" style={{ background: "var(--bg-card)" }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
