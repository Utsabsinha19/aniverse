import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  fetchWithCircuitBreaker,
  getCircuitBreakerState,
  resetCircuitBreaker,
  FAILURE_THRESHOLD,
  COOLDOWN_MS,
} from "./circuit-breaker";

describe("Blueprint 4: Circuit Breaker & Resilience Engine", () => {
  beforeEach(async () => {
    await resetCircuitBreaker();
    vi.restoreAllMocks();
  });

  it("fetches, returns, and caches data on a normal successful call", async () => {
    const fetcher = vi.fn().mockResolvedValue({ mal_id: 1, title: "Cowboy Bebop" });
    const res = await fetchWithCircuitBreaker("/anime/1", fetcher);

    expect(res).toEqual({ mal_id: 1, title: "Cowboy Bebop" });
    expect(fetcher).toHaveBeenCalledTimes(1);

    const state = await getCircuitBreakerState();
    expect(state.failures).toBe(0);
    expect(state.openUntil).toBe(0);
  });

  it("serves stale cached response when a later call fails", async () => {
    // 1. Prime the cache
    const initialFetcher = vi.fn().mockResolvedValue({ mal_id: 5114, title: "Fullmetal Alchemist" });
    await fetchWithCircuitBreaker("/anime/5114", initialFetcher);

    // 2. Subsequent failing fetch should fallback to stale cache
    const failingFetcher = vi.fn().mockRejectedValue(new Error("503 Service Unavailable"));
    const fallbackRes = await fetchWithCircuitBreaker("/anime/5114", failingFetcher);

    expect(fallbackRes).toEqual({ mal_id: 5114, title: "Fullmetal Alchemist" });
    expect(failingFetcher).toHaveBeenCalledTimes(1);
  });

  it("throws the error when a call fails and there is no cached data to fall back on", async () => {
    const failingFetcher = vi.fn().mockRejectedValue(new Error("404 Not Found"));

    await expect(fetchWithCircuitBreaker("/anime/999999", failingFetcher)).rejects.toThrow(
      "404 Not Found"
    );
  });

  it("opens the circuit after 5 consecutive failures and blocks upstream requests", async () => {
    const failingFetcher = vi.fn().mockRejectedValue(new Error("500 Internal Error"));

    // Trigger 5 consecutive failures on an un-cached path
    for (let i = 0; i < FAILURE_THRESHOLD; i++) {
      await expect(
        fetchWithCircuitBreaker(`/anime/fail-${i}`, failingFetcher)
      ).rejects.toThrow();
    }

    const state = await getCircuitBreakerState();
    expect(state.failures).toBe(FAILURE_THRESHOLD);
    expect(state.openUntil).toBeGreaterThan(Date.now());

    // Next call while circuit is open must reject immediately without calling the fetcher
    const freshFetcher = vi.fn().mockResolvedValue({ ok: true });
    await expect(fetchWithCircuitBreaker("/anime/fresh", freshFetcher)).rejects.toThrow(
      /cooling down, no stale cache/i
    );

    // Fetcher was never called because circuit was tripped
    expect(freshFetcher).not.toHaveBeenCalled();
  });

  it("serves stale cache even when circuit is tripped open", async () => {
    // Prime cache for path
    await fetchWithCircuitBreaker("/anime/cached", async () => ({ score: 9.2 }));

    // Trip circuit with 5 failures
    for (let i = 0; i < FAILURE_THRESHOLD; i++) {
      await expect(
        fetchWithCircuitBreaker(`/anime/trip-${i}`, async () => {
          throw new Error("fail");
        })
      ).rejects.toThrow();
    }

    // Cached path should still succeed from stale cache despite open circuit
    const staleResult = await fetchWithCircuitBreaker("/anime/cached", async () => {
      throw new Error("Should not reach here");
    });

    expect(staleResult).toEqual({ score: 9.2 });
  });
});
