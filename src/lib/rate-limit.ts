import { NextRequest } from "next/server";

interface RateLimitConfig {
  windowMs: number;
  max: number;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// In-memory store for rate limiting (use Redis in production)
const rateLimitStore = new Map<string, RateLimitEntry>();

export class RateLimiter {
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  private getKey(req: NextRequest): string {
    // Use IP address for rate limiting
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || 
               req.headers.get("x-real-ip") || 
               "unknown";
    return `rate_limit:${ip}`;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetTime < now) {
        rateLimitStore.delete(key);
      }
    }
  }

  public async check(req: NextRequest): Promise<{
    allowed: boolean;
    remaining: number;
    resetTime: number;
  }> {
    this.cleanup();
    
    const key = this.getKey(req);
    const now = Date.now();
    
    let entry = rateLimitStore.get(key);
    
    if (!entry || entry.resetTime < now) {
      // Create new entry or reset expired entry
      entry = {
        count: 1,
        resetTime: now + this.config.windowMs,
      };
    } else {
      // Increment existing entry
      entry.count++;
    }
    
    rateLimitStore.set(key, entry);
    
    const allowed = entry.count <= this.config.max;
    const remaining = Math.max(0, this.config.max - entry.count);
    
    return {
      allowed,
      remaining,
      resetTime: entry.resetTime,
    };
  }
}

// Pre-configured rate limiters
export const uploadRateLimit = new RateLimiter({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "60000"), // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX || "10"), // 10 requests per minute
});

export const apiRateLimit = new RateLimiter({
  windowMs: 60000, // 1 minute
  max: 100, // 100 requests per minute
});
