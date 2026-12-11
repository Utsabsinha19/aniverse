import { Redis } from "@upstash/redis";

export const FAILURE_THRESHOLD = 5;
export const COOLDOWN_MS = 30000; // 30s circuit breaker cooldown
export const CACHE_TTL_SECONDS = 86400; // 24 hours

export interface CircuitState {
  failures: number;
  openUntil: number;
}

// In-memory fallback structures when Redis is unconfigured or during tests
const memCache = new Map<string, { data: unknown; expiresAt: number }>();
let memCircuitState: CircuitState = { failures: 0, openUntil: 0 };

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (url && token) {
    return new Redis({ url, token });
  }
  return null;
}

export async function getCircuitBreakerState(): Promise<CircuitState> {
  const redis = getRedisClient();
  if (redis) {
    try {
      const state = await redis.get<CircuitState>("jikan:circuit_breaker");
      return state ?? { failures: 0, openUntil: 0 };
    } catch {
      // Fallback to memory on network blip
    }
  }
  return memCircuitState;
}

export async function resetCircuitBreaker(): Promise<void> {
  const redis = getRedisClient();
  if (redis) {
    try {
      await redis.del("jikan:circuit_breaker");
    } catch {
      // Ignore
    }
  }
  memCircuitState = { failures: 0, openUntil: 0 };
  memCache.clear();
}

/**
 * Blueprint 4: Upstash Redis Throttled Queue & Circuit Breaker Handler.
 *
 * Automatically trips the circuit breaker after 5 consecutive upstream failures,
 * serves stale cached responses during cooldown, and falls back to in-memory caching
 * when Redis credentials are not configured.
 */
export async function fetchWithCircuitBreaker<T>(
  url: string,
  fetcher: () => Promise<T>
): Promise<T> {
  const redis = getRedisClient();
  const circuitState = await getCircuitBreakerState();

  // 1. Check if circuit is currently OPEN
  if (circuitState && circuitState.openUntil > Date.now()) {
    // Return stale cache if available
    const staleData = await getStaleCache<T>(url, redis);
    if (staleData !== null && staleData !== undefined) {
      return staleData;
    }
    throw new Error("Upstream service cooling down, no stale cache available.");
  }

  // 2. Attempt the upstream fetch
  try {
    const data = await fetcher();

    // Cache successful response for 24 hours
    await setCache(url, data, CACHE_TTL_SECONDS, redis);

    // Reset circuit breaker counter on success
    if (redis) {
      try {
        await redis.del("jikan:circuit_breaker");
      } catch {
        // Non-critical
      }
    }
    memCircuitState = { failures: 0, openUntil: 0 };

    return data;
  } catch (error) {
    // 3. Record failure and update circuit state
    const failures = (circuitState?.failures || 0) + 1;
    const openUntil = failures >= FAILURE_THRESHOLD ? Date.now() + COOLDOWN_MS : 0;
    const nextState: CircuitState = { failures, openUntil };

    if (redis) {
      try {
        await redis.set("jikan:circuit_breaker", nextState, { ex: 60 });
      } catch {
        // Fall back to memory
        memCircuitState = nextState;
      }
    } else {
      memCircuitState = nextState;
    }

    // Try to serve stale cache
    const staleData = await getStaleCache<T>(url, redis);
    if (staleData !== null && staleData !== undefined) {
      return staleData;
    }

    throw error;
  }
}

async function getStaleCache<T>(url: string, redis: Redis | null): Promise<T | null> {
  const key = `cache:${url}`;
  if (redis) {
    try {
      const data = await redis.get<T>(key);
      if (data !== null && data !== undefined) return data;
    } catch {
      // Fall through to memory
    }
  }

  const inMem = memCache.get(key);
  if (inMem) {
    return inMem.data as T;
  }
  return null;
}

async function setCache(
  url: string,
  data: unknown,
  ttlSeconds: number,
  redis: Redis | null
): Promise<void> {
  const key = `cache:${url}`;
  if (redis) {
    try {
      await redis.set(key, data, { ex: ttlSeconds });
      return;
    } catch {
      // Fall through to memory
    }
  }

  memCache.set(key, {
    data,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}
