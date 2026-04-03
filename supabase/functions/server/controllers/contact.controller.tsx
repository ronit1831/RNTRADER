import { Hono } from "npm:hono";
import { emailService } from "../services/email.service.tsx";
import { Validator, schemas } from "../utils/validation.tsx";
import { messages, dbKeys } from "../config/constants.tsx";
import { rateLimiters } from "../middleware/rateLimit.tsx";
import { authenticateToken, requireRole } from "../middleware/auth.tsx";
import * as kv from "../kv_store.tsx";

const app = new Hono();
const validator = new Validator();

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message: string;
  createdAt: string;
  read: boolean;
  replied: boolean;
}

// Submit contact form (public, rate limited)
app.post("/", rateLimiters.contact, async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, phone, company, message } = body;

    // Validate input
    const validation = validator.validate(body, schemas.contact);
    
    if (!validation.valid) {
      return c.json({ 
        error: messages.error.validation, 
        details: validation.errors 
      }, 400);
    }

    // Generate unique ID
    const id = `${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    // Store message in database
    const contactMessage: ContactMessage = {
      id,
      name,
      email,
      phone: phone || undefined,
      company: company || undefined,
      message,
      createdAt: new Date().toISOString(),
      read: false,
      replied: false,
    };

    await kv.set(`${dbKeys.contactMessages}${id}`, contactMessage);

    // Send emails asynchronously
    Promise.all([
      emailService.sendContactNotification({ name, email, phone, company, message }),
      emailService.sendContactAutoResponse({ name, email }),
    ]).catch(err => {
      console.error("Error sending contact emails", err);
    });

    console.info("Contact form submitted", { id, email, name });

    return c.json({
      success: true,
      message: messages.success.sent,
      data: { id },
    }, 201);
  } catch (error) {
    console.error("Contact form error", error as Error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Get all contact messages (admin only)
app.get("/", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const unreadOnly = c.req.query("unread") === "true";
    
    const messages = await kv.getByPrefix(dbKeys.contactMessages);
    let items = messages.map(item => item.value as ContactMessage);

    if (unreadOnly) {
      items = items.filter(msg => !msg.read);
    }

    // Sort by newest first
    items.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({
      success: true,
      data: items,
      count: items.length,
    });
  } catch (error) {
    console.error("Get contact messages error", error as Error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Get single contact message (admin only)
app.get("/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const id = c.req.param("id");
    const message = await kv.get(`${dbKeys.contactMessages}${id}`);

    if (!message) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      data: message,
    });
  } catch (error) {
    console.error("Get contact message error", error as Error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Mark message as read (admin only)
app.put("/:id/read", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const id = c.req.param("id");
    const message = await kv.get(`${dbKeys.contactMessages}${id}`) as ContactMessage;

    if (!message) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    const updatedMessage = {
      ...message,
      read: true,
    };

    await kv.set(`${dbKeys.contactMessages}${id}`, updatedMessage);

    console.info("Contact message marked as read", { id });

    return c.json({
      success: true,
      message: messages.success.updated,
      data: updatedMessage,
    });
  } catch (error) {
    console.error("Mark message as read error", error as Error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Mark message as replied (admin only)
app.put("/:id/replied", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const id = c.req.param("id");
    const message = await kv.get(`${dbKeys.contactMessages}${id}`) as ContactMessage;

    if (!message) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    const updatedMessage = {
      ...message,
      replied: true,
      read: true,
    };

    await kv.set(`${dbKeys.contactMessages}${id}`, updatedMessage);

    console.info("Contact message marked as replied", { id });

    return c.json({
      success: true,
      message: messages.success.updated,
      data: updatedMessage,
    });
  } catch (error) {
    console.error("Mark message as replied error", error as Error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Delete contact message (admin only)
app.delete("/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const id = c.req.param("id");
    
    const message = await kv.get(`${dbKeys.contactMessages}${id}`);
    if (!message) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    await kv.del(`${dbKeys.contactMessages}${id}`);

    console.info("Contact message deleted", { id });

    return c.json({
      success: true,
      message: messages.success.deleted,
    });
  } catch (error) {
    console.error("Delete contact message error", error as Error);
    return c.json({ error: messages.error.serverError }, 500);
  }
});

export default app;