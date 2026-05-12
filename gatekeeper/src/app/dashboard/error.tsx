"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="pt-14 min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
      <div className="card p-8 max-w-md w-full text-center space-y-4">
        <span className="text-4xl">⚠️</span>
        <h1 className="text-lg font-semibold" style={{ color: "var(--text)" }}>
          Failed to load dashboard
        </h1>
        <p className="text-sm" style={{ color: "var(--text-2)" }}>
          {error.message || "An unexpected error occurred loading your data."}
        </p>
        <button onClick={reset} className="btn btn-primary text-sm">
          Try again
        </button>
      </div>
    </div>
  );
}
