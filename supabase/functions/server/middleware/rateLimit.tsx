import { Context } from "npm:hono";
import * as kv from "../kv_store.tsx";
import { dbKeys, config, messages } from "../config/constants.tsx";

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

// Get client identifier (IP or user ID)
function getClientId(c: Context): string {
  const user = c.get("user");
  if (user) {
    return `user:${user.id}`;
  }
  
  // Try to get IP from various headers
  const forwarded = c.req.header("x-forwarded-for");
  if (forwarded) {
    return `ip:${forwarded.split(",")[0].trim()}`;
  }
  
  const realIp = c.req.header("x-real-ip");
  if (realIp) {
    return `ip:${realIp}`;
  }
  
  return "ip:unknown";
}

export function rateLimit(config: RateLimitConfig) {
  return async (c: Context, next: Function) => {
    try {
      const clientId = getClientId(c);
      const now = Date.now();
      const windowStart = now - config.windowMs;
      
      // Create key for this client and endpoint
      const endpoint = c.req.path;
      const key = `${dbKeys.rateLimit}${clientId}:${endpoint}`;
      
      // Get existing rate limit data
      const rateLimitData = await kv.get(key);
      
      let requests: number[] = [];
      
      if (rateLimitData && Array.isArray(rateLimitData.requests)) {
        // Filter out requests outside the current window
        requests = rateLimitData.requests.filter((timestamp: number) => timestamp > windowStart);
      }
      
      // Check if rate limit exceeded
      if (requests.length >= config.maxRequests) {
        console.warn("Rate limit exceeded:", clientId, endpoint, requests.length);
        
        return c.json(
          { 
            error: messages.error.rateLimitExceeded,
            retryAfter: Math.ceil((requests[0] + config.windowMs - now) / 1000),
          },
          429
        );
      }
      
      // Add current request
      requests.push(now);
      
      // Store updated rate limit data
      await kv.set(key, {
        requests,
        updatedAt: now,
      });
      
      // Add rate limit headers
      c.header("X-RateLimit-Limit", config.maxRequests.toString());
      c.header("X-RateLimit-Remaining", (config.maxRequests - requests.length).toString());
      c.header("X-RateLimit-Reset", new Date(now + config.windowMs).toISOString());
      
      await next();
    } catch (error) {
      console.error("Rate limiting error:", error);
      // Don't block on rate limit errors, just log and continue
      await next();
    }
  };
}

// Preset rate limiters
export const rateLimiters = {
  contact: rateLimit(config.rateLimits.contact),
  api: rateLimit(config.rateLimits.api),
  auth: rateLimit(config.rateLimits.auth),
};