// Environment configuration
export const config = {
  // JWT
  jwtSecret: Deno.env.get("JWT_SECRET") || "your-secret-key-change-in-production",
  jwtExpiresIn: "7d",
  
  // Rate limiting
  rateLimits: {
    contact: { maxRequests: 5, windowMs: 60 * 60 * 1000 }, // 5 per hour
    api: { maxRequests: 100, windowMs: 15 * 60 * 1000 }, // 100 per 15 min
    auth: { maxRequests: 10, windowMs: 15 * 60 * 1000 }, // 10 per 15 min
  },
  
  // Email
  resendApiKey: Deno.env.get("RESEND_API_KEY"),
  emailFrom: "RN Traders <noreply@ronitwadhwa.com>",
  adminEmail: "rntraders@ronitwadhwa.com",
  
  // Supabase
  supabaseUrl: Deno.env.get("SUPABASE_URL"),
  supabaseAnonKey: Deno.env.get("SUPABASE_ANON_KEY"),
  supabaseServiceKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
  
  // Storage
  storageBucket: "make-9d24831e-uploads",
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedFileTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml", "application/pdf"],
  
  // API
  apiVersion: "v1",
  apiPrefix: "/make-server-9d24831e",
};

// Response messages
export const messages = {
  success: {
    created: "Resource created successfully",
    updated: "Resource updated successfully",
    deleted: "Resource deleted successfully",
    sent: "Message sent successfully",
  },
  error: {
    unauthorized: "Unauthorized access",
    forbidden: "Forbidden",
    notFound: "Resource not found",
    validation: "Validation error",
    serverError: "Internal server error",
    rateLimitExceeded: "Too many requests, please try again later",
    invalidCredentials: "Invalid credentials",
    invalidToken: "Invalid or expired token",
  },
};

// Database key prefixes
export const dbKeys = {
  // Auth
  users: "users:",
  sessions: "sessions:",
  
  // CMS
  products: "cms:products:",
  categories: "cms:categories:",
  blogs: "cms:blogs:",
  testimonials: "cms:testimonials:",
  projects: "cms:projects:",
  skills: "cms:skills:",
  
  // Contact
  contactMessages: "contact:messages:",
  
  // Analytics
  analytics: "analytics:",
  pageviews: "analytics:pageview:",
  events: "analytics:event:",
  sessions_analytics: "analytics:session:",
  
  // Rate limiting
  rateLimit: "ratelimit:",
  
  // File storage
  files: "files:",
};
