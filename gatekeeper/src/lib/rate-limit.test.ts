import { checkRateLimit, _resetRateLimits } from "./rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    _resetRateLimits();
  });

  it("allows the first N hits and rejects the (N+1)th", () => {
    const cfg = { limit: 3, windowMs: 60_000 };
    expect(checkRateLimit("k", cfg).allowed).toBe(true);
    expect(checkRateLimit("k", cfg).allowed).toBe(true);
    expect(checkRateLimit("k", cfg).allowed).toBe(true);
    const blocked = checkRateLimit("k", cfg);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it("counts each key separately", () => {
    const cfg = { limit: 1, windowMs: 60_000 };
    expect(checkRateLimit("a", cfg).allowed).toBe(true);
    expect(checkRateLimit("b", cfg).allowed).toBe(true);
    expect(checkRateLimit("a", cfg).allowed).toBe(false);
    expect(checkRateLimit("b", cfg).allowed).toBe(false);
  });

  it("drops hits older than the window", () => {
    jest.useFakeTimers();
    try {
      const start = Date.now();
      jest.setSystemTime(start);
      const cfg = { limit: 2, windowMs: 1000 };

      checkRateLimit("k", cfg);
      checkRateLimit("k", cfg);
      expect(checkRateLimit("k", cfg).allowed).toBe(false);

      // Slide past the window
      jest.setSystemTime(start + 1100);
      expect(checkRateLimit("k", cfg).allowed).toBe(true);
    } finally {
      jest.useRealTimers();
    }
  });

  it("retryAfterSec is rounded up to at least 1", () => {
    const cfg = { limit: 1, windowMs: 1500 };
    checkRateLimit("k", cfg);
    const r = checkRateLimit("k", cfg);
    expect(r.allowed).toBe(false);
    expect(r.retryAfterSec).toBeGreaterThanOrEqual(1);
    expect(r.retryAfterSec).toBeLessThanOrEqual(2);
  });
});
