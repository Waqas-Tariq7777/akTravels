/**
 * Lightweight zero-dependency in-memory sliding-window rate limiter middleware.
 * Protects authentication and public submission endpoints from brute-force and flood traffic.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  maxRequests = 100,
  message = "Too many requests. Please try again later.",
} = {}) {
  const hits = new Map();

  // Periodic cleanup to prevent unbounded memory growth under heavy traffic
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) {
        hits.delete(key);
      }
    }
  }, Math.min(windowMs, 5 * 60 * 1000));

  if (typeof cleanupTimer.unref === "function") {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    const ip =
      req.ip ||
      req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() ||
      req.socket?.remoteAddress ||
      "unknown";
    const key = `${ip}:${req.baseUrl || ""}${req.path || ""}`;
    const now = Date.now();

    let entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + windowMs };
      hits.set(key, entry);
      return next();
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(Math.max(1, retryAfterSec)));
      return res.status(429).json({
        success: false,
        message,
        errors: [],
      });
    }

    return next();
  };
}
