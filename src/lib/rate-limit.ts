/**
 * Rate limiting — uses Upstash Redis when configured, otherwise in-memory.
 */

type SlidingWindow = { count: number; resetAt: number };

const memoryStore = new Map<string, SlidingWindow>();

function inMemoryCheck(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = memoryStore.get(key);
  if (!entry || entry.resetAt < now) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

async function upstashCheck(key: string, limit: number, windowMs: number): Promise<boolean | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const bucket = `rl:${key}`;
    const pipeline = [
      encodeURIComponent(`INCR ${bucket}`),
      encodeURIComponent(`PEXPIRE ${bucket} ${windowMs}`),
    ].join("|");
    const res = await fetch(`${url}/pipeline`, {
      headers: { Authorization: `Bearer ${token}` },
      body: pipeline,
      method: "POST",
    });
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = data?.[0]?.result ?? 1;
    return count <= limit;
  } catch {
    return null;
  }
}

/**
 * Check whether a key is within its rate limit.
 * Returns true when allowed, false when rate limited.
 */
export async function rateLimit(key: string, limit = 10, windowMs = 60_000): Promise<boolean> {
  const remote = await upstashCheck(key, limit, windowMs);
  if (remote !== null) return remote;
  return inMemoryCheck(key, limit, windowMs);
}

/** Extract a rate-limit key from a request (IP based). */
export function ipKey(req: Request, suffix: string): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "unknown";
  return `${ip}:${suffix}`;
}
