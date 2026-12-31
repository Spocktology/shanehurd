// Rate limiter using D1 — sliding window per IP.
// Returns true if the request is allowed, false if rate-limited.

interface RateLimitEnv {
  DB: D1Database;
}

/**
 * Check whether an IP is within the allowed rate limit.
 * @param env - Cloudflare env with D1 binding
 * @param ip - Client IP (from CF-Connecting-IP or X-Forwarded-For)
 * @param action - Action name (e.g. 'contact')
 * @param maxRequests - Max requests allowed in the window
 * @param windowMs - Window duration in milliseconds (default: 1 hour)
 * @returns true if allowed, false if rate-limited
 */
export async function checkRateLimit(
  env: RateLimitEnv,
  ip: string,
  action: string,
  maxRequests: number,
  windowMs: number = 3600000,
): Promise<boolean> {
  if (!env?.DB || !ip) return true; // fail open if no D1 or no IP

  const now = Date.now();
  const windowStart = new Date(now - windowMs).toISOString();

  try {
    // Create table if not exists (idempotent)
    await env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS rate_limits (
        ip TEXT NOT NULL,
        action TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (ip, action, created_at)
      )`
    ).run();

    // Count requests in the current window
    const count = await env.DB.prepare(
      `SELECT COUNT(*) as cnt FROM rate_limits
       WHERE ip = ?1 AND action = ?2 AND created_at >= ?3`
    ).bind(ip, action, windowStart).first<{ cnt: number }>();

    const currentCount = count?.cnt ?? 0;

    if (currentCount >= maxRequests) {
      return false; // rate limited
    }

    // Insert this request. The timestamp must be the same ISO format as windowStart:
    // SQLite compares them as text, and datetime('now') would sort before it.
    await env.DB.prepare(
      `INSERT OR IGNORE INTO rate_limits (ip, action, created_at)
       VALUES (?1, ?2, ?3)`
    ).bind(ip, action, new Date(now).toISOString()).run();

    return true;
  } catch (e) {
    // Fail open on errors — don't block real users because of a D1 hiccup
    console.error('Rate limit check failed:', e);
    return true;
  }
}

/** Extract client IP from Cloudflare request headers */
export function getClientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  );
}
