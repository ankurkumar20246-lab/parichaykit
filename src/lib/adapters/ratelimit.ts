/**
 * Pluggable Rate-Limiting Adapter
 * - Local Default: In-memory sliding window Map ($0, zero env vars).
 * - Public Hosting: Automatically switches to Upstash Redis REST API when
 *   UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are configured.
 */

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  provider: 'memory' | 'upstash';
}

interface MemoryBucket {
  count: number;
  resetAtMs: number;
}

const memoryBuckets = new Map<string, MemoryBucket>();

export async function checkRateLimit(
  key: string,
  options: { limit?: number; windowMs?: number } = {}
): Promise<RateLimitResult> {
  const limit = options.limit ?? 30;
  const windowMs = options.windowMs ?? 60_000;
  const now = Date.now();

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const windowKey = `rf:rl:${key}:${Math.floor(now / windowMs)}`;
      const res = await fetch(`${upstashUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([
          ['INCR', windowKey],
          ['PEXPIRE', windowKey, windowMs],
        ]),
      });

      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data[0]?.result ?? 1);
        const resetAtMs = (Math.floor(now / windowMs) + 1) * windowMs;
        return {
          allowed: count <= limit,
          limit,
          remaining: Math.max(0, limit - count),
          resetAtMs,
          provider: 'upstash',
        };
      }
    } catch {
      // Fall back safely to in-memory bucket if remote Redis is unreachable.
    }
  }

  const existing = memoryBuckets.get(key);
  if (!existing || now >= existing.resetAtMs) {
    const nextBucket: MemoryBucket = {
      count: 1,
      resetAtMs: now + windowMs,
    };
    memoryBuckets.set(key, nextBucket);
    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - 1),
      resetAtMs: nextBucket.resetAtMs,
      provider: 'memory',
    };
  }

  existing.count += 1;
  return {
    allowed: existing.count <= limit,
    limit,
    remaining: Math.max(0, limit - existing.count),
    resetAtMs: existing.resetAtMs,
    provider: 'memory',
  };
}
