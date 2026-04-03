import { Context } from "npm:hono";
import { verify } from "npm:@tsndr/cloudflare-worker-jwt";
import { config, messages } from "../config/constants.tsx";
import * as kv from "../kv_store.tsx";
import { dbKeys } from "../config/constants.tsx";

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

// Extend Context to include user
declare module "npm:hono" {
  interface ContextVariableMap {
    user: AuthUser;
  }
}

// Verify JWT token middleware
export async function authenticateToken(c: Context, next: Function) {
  try {
    const authHeader = c.req.header("Authorization");
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.warn("Missing or invalid authorization header");
      return c.json({ error: messages.error.unauthorized }, 401);
    }

    const token = authHeader.substring(7);
    
    // Verify JWT
    const isValid = await verify(token, config.jwtSecret);
    
    if (!isValid) {
      console.warn("Invalid JWT token");
      return c.json({ error: messages.error.invalidToken }, 401);
    }

    // Decode token to get payload
    const parts = token.split(".");
    if (parts.length !== 3) {
      return c.json({ error: messages.error.invalidToken }, 401);
    }
    
    const payload = JSON.parse(atob(parts[1]));
    
    // Check if session exists and is valid
    const sessionKey = `${dbKeys.sessions}${payload.sessionId}`;
    const session = await kv.get(sessionKey);
    
    if (!session || session.userId !== payload.userId) {
      console.warn("Session not found or invalid:", payload.sessionId);
      return c.json({ error: messages.error.invalidToken }, 401);
    }

    // Attach user to context
    c.set("user", {
      id: payload.userId,
      email: payload.email,
      role: payload.role || "user",
    });

    await next();
  } catch (error) {
    console.error("Authentication error:", error);
    return c.json({ error: messages.error.unauthorized }, 401);
  }
}

// Role-based access control middleware
export function requireRole(...allowedRoles: string[]) {
  return async (c: Context, next: Function) => {
    const user = c.get("user");
    
    if (!user) {
      console.warn("No user in context for role check");
      return c.json({ error: messages.error.unauthorized }, 401);
    }

    if (!allowedRoles.includes(user.role)) {
      console.warn("User does not have required role:", user.id, user.role, "required:", allowedRoles);
      return c.json({ error: messages.error.forbidden }, 403);
    }

    await next();
  };
}

// Optional authentication (doesn't fail if no token)
export async function optionalAuth(c: Context, next: Function) {
  try {
    const authHeader = c.req.header("Authorization");
    
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const isValid = await verify(token, config.jwtSecret);
      
      if (isValid) {
        const parts = token.split(".");
        const payload = JSON.parse(atob(parts[1]));
        
        c.set("user", {
          id: payload.userId,
          email: payload.email,
          role: payload.role || "user",
        });
      }
    }
  } catch (error) {
    // Silent fail for optional auth
    console.debug("Optional auth failed, continuing without user:", error);
  }
  
  await next();
}