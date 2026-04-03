import { Hono } from "npm:hono";
import { authService } from "../services/auth.service.tsx";
import { Validator, schemas } from "../utils/validation.tsx";
import { messages } from "../config/constants.tsx";
import { authenticateToken } from "../middleware/auth.tsx";
import { rateLimiters } from "../middleware/rateLimit.tsx";

const app = new Hono();
const validator = new Validator();

// Register
app.post("/register", rateLimiters.auth, async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name, role } = body;

    // Validate input
    const validation = validator.validate(
      { email, password },
      schemas.auth
    );

    if (!validation.valid) {
      return c.json({ error: messages.error.validation, details: validation.errors }, 400);
    }

    if (!name || name.length < 2) {
      return c.json({ error: "Name is required and must be at least 2 characters" }, 400);
    }

    // Register user (only allow 'user' role for public registration)
    const result = await authService.register(email, password, name, "user");

    if ("error" in result) {
      return c.json({ error: result.error }, 400);
    }

    console.log("User registered via API:", email);

    return c.json({
      success: true,
      message: "Registration successful",
      user: result.user,
      token: result.token,
    }, 201);
  } catch (error) {
    console.error("Register endpoint error:", error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Login
app.post("/login", rateLimiters.auth, async (c) => {
  try {
    const body = await c.req.json();
    const { email, password } = body;

    // Validate input
    const validation = validator.validate({ email, password }, schemas.auth);

    if (!validation.valid) {
      return c.json({ error: messages.error.validation, details: validation.errors }, 400);
    }

    // Login user
    const result = await authService.login(email, password);

    if ("error" in result) {
      return c.json({ error: result.error }, 401);
    }

    console.log("User logged in via API:", email);

    return c.json({
      success: true,
      message: "Login successful",
      user: result.user,
      token: result.token,
    });
  } catch (error) {
    console.error("Login endpoint error:", error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Get current user
app.get("/me", authenticateToken, async (c) => {
  try {
    const user = c.get("user");
    const fullUser = await authService.getUserById(user.id);

    if (!fullUser) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      user: fullUser,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Update current user
app.put("/me", authenticateToken, async (c) => {
  try {
    const user = c.get("user");
    const body = await c.req.json();
    const { name, email } = body;

    const updates: any = {};
    if (name) updates.name = name;
    if (email) updates.email = email;

    const result = await authService.updateUser(user.id, updates);

    if ("error" in result) {
      return c.json({ error: result.error }, 400);
    }

    console.log("User updated profile:", user.id);

    return c.json({
      success: true,
      message: messages.success.updated,
      user: result,
    });
  } catch (error) {
    console.error("Update user error:", error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Logout
app.post("/logout", authenticateToken, async (c) => {
  try {
    const authHeader = c.req.header("Authorization");
    const token = authHeader?.substring(7);
    
    if (token) {
      const parts = token.split(".");
      const payload = JSON.parse(atob(parts[1]));
      await authService.logout(payload.sessionId);
    }

    return c.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout endpoint error:", error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

export default app;