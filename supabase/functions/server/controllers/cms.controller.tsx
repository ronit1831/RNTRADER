import { Hono } from "npm:hono";
import { cmsService } from "../services/cms.service.tsx";
import { Validator, schemas } from "../utils/validation.tsx";
import { messages } from "../config/constants.tsx";
import { authenticateToken, requireRole, optionalAuth } from "../middleware/auth.tsx";
import { rateLimiters } from "../middleware/rateLimit.tsx";

const app = new Hono();
const validator = new Validator();

// =======================
// PRODUCTS
// =======================

// Get all products (public)
app.get("/products", rateLimiters.api, optionalAuth, async (c) => {
  try {
    const category = c.req.query("category");
    const featured = c.req.query("featured");

    const filters: any = {};
    if (category) filters.category = category;
    if (featured !== undefined) filters.featured = featured === "true";

    const products = await cmsService.getAllProducts(filters);

    return c.json({
      success: true,
      data: products,
      count: products.length,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Get single product (public)
app.get("/products/:id", rateLimiters.api, async (c) => {
  try {
    const id = c.req.param("id");
    const product = await cmsService.getProduct(id);

    if (!product) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      data: product,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Get product by slug (public)
app.get("/products/slug/:slug", rateLimiters.api, async (c) => {
  try {
    const slug = c.req.param("slug");
    const product = await cmsService.getProductBySlug(slug);

    if (!product) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      data: product,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Create product (admin only)
app.post("/products", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const body = await c.req.json();

    const validation = validator.validate(body, schemas.product);
    if (!validation.valid) {
      return c.json({ error: messages.error.validation, details: validation.errors }, 400);
    }

    const product = await cmsService.createProduct(body, user.id);

    return c.json({
      success: true,
      message: messages.success.created,
      data: product,
    }, 201);
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Update product (admin only)
app.put("/products/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const id = c.req.param("id");
    const body = await c.req.json();

    const product = await cmsService.updateProduct(id, body);

    if (!product) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      message: messages.success.updated,
      data: product,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Delete product (admin only)
app.delete("/products/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const id = c.req.param("id");

    await cmsService.deleteProduct(id);

    return c.json({
      success: true,
      message: messages.success.deleted,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// =======================
// BLOGS
// =======================

// Get all blogs
app.get("/blogs", rateLimiters.api, optionalAuth, async (c) => {
  try {
    const user = c.get("user");
    const published = c.req.query("published");
    const tag = c.req.query("tag");

    const filters: any = {};
    
    // Only show published blogs to non-admin users
    if (published !== undefined) {
      filters.published = published === "true";
    } else if (!user || user.role !== "admin") {
      filters.published = true;
    }
    
    if (tag) filters.tag = tag;

    const blogs = await cmsService.getAllBlogs(filters);

    return c.json({
      success: true,
      data: blogs,
      count: blogs.length,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Get blog by slug
app.get("/blogs/slug/:slug", rateLimiters.api, async (c) => {
  try {
    const slug = c.req.param("slug");
    const blog = await cmsService.getBlogBySlug(slug);

    if (!blog) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      data: blog,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Create blog (admin only)
app.post("/blogs", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const body = await c.req.json();

    const validation = validator.validate(body, schemas.blog);
    if (!validation.valid) {
      return c.json({ error: messages.error.validation, details: validation.errors }, 400);
    }

    const blog = await cmsService.createBlog(body, user.id);

    return c.json({
      success: true,
      message: messages.success.created,
      data: blog,
    }, 201);
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Update blog (admin only)
app.put("/blogs/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const id = c.req.param("id");
    const body = await c.req.json();

    const blog = await cmsService.updateBlog(id, body);

    if (!blog) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      message: messages.success.updated,
      data: blog,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Delete blog (admin only)
app.delete("/blogs/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const id = c.req.param("id");

    await cmsService.deleteBlog(id);

    return c.json({
      success: true,
      message: messages.success.deleted,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// =======================
// TESTIMONIALS
// =======================

// Get all testimonials (public)
app.get("/testimonials", rateLimiters.api, async (c) => {
  try {
    const featured = c.req.query("featured");
    const featuredFilter = featured === "true" ? true : featured === "false" ? false : undefined;

    const testimonials = await cmsService.getAllTestimonials(featuredFilter);

    return c.json({
      success: true,
      data: testimonials,
      count: testimonials.length,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Create testimonial (admin only)
app.post("/testimonials", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const body = await c.req.json();

    const validation = validator.validate(body, schemas.testimonial);
    if (!validation.valid) {
      return c.json({ error: messages.error.validation, details: validation.errors }, 400);
    }

    const testimonial = await cmsService.createTestimonial(body, user.id);

    return c.json({
      success: true,
      message: messages.success.created,
      data: testimonial,
    }, 201);
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Update testimonial (admin only)
app.put("/testimonials/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const id = c.req.param("id");
    const body = await c.req.json();

    const testimonial = await cmsService.updateTestimonial(id, body);

    if (!testimonial) {
      return c.json({ error: messages.error.notFound }, 404);
    }

    return c.json({
      success: true,
      message: messages.success.updated,
      data: testimonial,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

// Delete testimonial (admin only)
app.delete("/testimonials/:id", authenticateToken, requireRole("admin"), async (c) => {
  try {
    const user = c.get("user");
    const id = c.req.param("id");

    await cmsService.deleteTestimonial(id);

    return c.json({
      success: true,
      message: messages.success.deleted,
    });
  } catch (error) {
    return c.json({ error: messages.error.serverError }, 500);
  }
});

export default app;