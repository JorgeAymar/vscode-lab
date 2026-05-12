/**
 * Process-local sliding-window rate limiter.
 *
 * Keyed by an opaque string (typically `<route>:<ip>` or `<route>:<email>`),
 * holds a queue of recent hit timestamps in memory, and rejects when the queue
 * size exceeds `limit` within `windowMs`.
 *
 * In-memory means it doesn't survive a server restart and doesn't scale across
 * processes. For a single-node gatekeeper that's enough; for multi-node use
 * Redis (e.g. @upstash/ratelimit) — same API, swap the storage.
 */

type Bucket = number[]; // timestamps (ms) of recent hits, oldest first
const buckets = new Map<string, Bucket>();

// Background sweep keeps the Map from growing forever for one-shot IPs.
let sweepTimer: ReturnType<typeof setInterval> | null = null;
function ensureSweep(maxWindowMs = 60 * 60_000) {
  if (sweepTimer) return;
  sweepTimer = setInterval(() => {
    const cutoff = Date.now() - maxWindowMs;
    for (const [key, queue] of buckets) {
      while (queue.length && queue[0] < cutoff) queue.shift();
      if (queue.length === 0) buckets.delete(key);
    }
  }, 5 * 60_000);
  // Don't keep the Node process alive just for this.
  (sweepTimer as any).unref?.();
}

export type RateLimitConfig = {
  /** Max hits within the window. */
  limit: number;
  /** Window size in milliseconds. */
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetMs: number;
  retryAfterSec: number;
};

export function checkRateLimit(key: string, cfg: RateLimitConfig): RateLimitResult {
  ensureSweep();
  const now = Date.now();
  const cutoff = now - cfg.windowMs;

  let queue = buckets.get(key);
  if (!queue) {
    queue = [];
    buckets.set(key, queue);
  }
  // Drop hits older than the window.
  while (queue.length && queue[0] < cutoff) queue.shift();

  if (queue.length >= cfg.limit) {
    const oldest = queue[0];
    const resetMs = oldest + cfg.windowMs;
    return {
      allowed: false,
      remaining: 0,
      resetMs,
      retryAfterSec: Math.max(1, Math.ceil((resetMs - now) / 1000)),
    };
  }

  queue.push(now);
  return {
    allowed: true,
    remaining: cfg.limit - queue.length,
    resetMs: now + cfg.windowMs,
    retryAfterSec: 0,
  };
}

// Test/admin helper — drop all counters.
export function _resetRateLimits() {
  buckets.clear();
  if (sweepTimer) {
    clearInterval(sweepTimer);
    sweepTimer = null;
  }
}
