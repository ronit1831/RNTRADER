import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger as honoLogger } from "npm:hono/logger";

// Import controllers
import analyticsRoutes from "./analytics.tsx";
import authController from "./controllers/auth.controller.tsx";
import cmsController from "./controllers/cms.controller.tsx";
import contactController from "./controllers/contact.controller.tsx";

const app = new Hono();

// Enable Hono request logger
app.use('*', honoLogger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    exposeHeaders: ["Content-Length", "X-RateLimit-Limit", "X-RateLimit-Remaining", "X-RateLimit-Reset"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-9d24831e/health", (c) => {
  return c.json({ 
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "2.0.0",
  });
});

// API version info
app.get("/make-server-9d24831e/api", (c) => {
  return c.json({
    success: true,
    api: "RN Traders Backend API",
    version: "2.0.0",
    endpoints: {
      auth: "/make-server-9d24831e/auth",
      cms: "/make-server-9d24831e/cms",
      contact: "/make-server-9d24831e/contact",
      analytics: "/make-server-9d24831e/analytics",
    },
    documentation: "https://rntraders.com/api-docs",
  });
});

// Mount route controllers
app.route("/make-server-9d24831e/auth", authController);
app.route("/make-server-9d24831e/cms", cmsController);
app.route("/make-server-9d24831e/contact", contactController);
app.route("/make-server-9d24831e/analytics", analyticsRoutes);

// 404 handler
app.notFound((c) => {
  console.warn("404 Not Found:", c.req.path);
  return c.json({ 
    error: "Not Found",
    path: c.req.path,
    message: "The requested endpoint does not exist",
  }, 404);
});

// Global error handler
app.onError((err, c) => {
  console.error("Unhandled error:", err);
  return c.json({
    error: "Internal Server Error",
    message: err.message,
  }, 500);
});

console.log("🚀 RN Traders Backend Server Starting...");

Deno.serve(app.fetch);