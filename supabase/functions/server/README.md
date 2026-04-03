# RN Traders Backend API Documentation

## 🚀 Overview

A professional, production-ready backend API built with **Deno**, **Hono**, and **Supabase** for the RN Traders website. This backend provides comprehensive CMS functionality, authentication, contact management, analytics, and file storage capabilities.

## 📋 Tech Stack

- **Runtime**: Deno Edge Functions
- **Framework**: Hono (High-performance web framework)
- **Database**: Supabase KV Store
- **Authentication**: JWT-based auth
- **Email**: Resend API
- **Storage**: Supabase Storage (S3-compatible)
- **Language**: TypeScript

## 🏗️ Architecture

```
/supabase/functions/server/
├── index.tsx                    # Main server entry point
├── kv_store.tsx                 # Database abstraction layer
├── analytics.tsx                # Analytics routes
├── config/
│   └── constants.tsx            # Configuration & constants
├── controllers/
│   ├── auth.controller.tsx      # Authentication endpoints
│   ├── cms.controller.tsx       # CMS endpoints
│   └── contact.controller.tsx   # Contact form endpoints
├── services/
│   ├── auth.service.tsx         # Auth business logic
│   ├── cms.service.tsx          # CMS business logic
│   ├── email.service.tsx        # Email sending logic
│   └── storage.service.tsx      # File upload/storage logic
├── middleware/
│   ├── auth.tsx                 # JWT authentication middleware
│   └── rateLimit.tsx            # Rate limiting middleware
└── utils/
    ├── logger.tsx               # Structured logging
    └── validation.tsx           # Input validation & sanitization
```

## 🔐 Authentication System

### JWT-Based Authentication

The API uses JSON Web Tokens for stateless authentication.

#### Register a New User

```bash
POST /make-server-9d24831e/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123",
  "name": "John Doe"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "createdAt": "2026-03-16T..."
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### Login

```bash
POST /make-server-9d24831e/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

#### Get Current User

```bash
GET /make-server-9d24831e/auth/me
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Update Profile

```bash
PUT /make-server-9d24831e/auth/me
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json

{
  "name": "Jane Doe"
}
```

#### Logout

```bash
POST /make-server-9d24831e/auth/logout
Authorization: Bearer YOUR_JWT_TOKEN
```

## 📝 CMS (Content Management System)

### Products API

#### Get All Products (Public)

```bash
GET /make-server-9d24831e/cms/products
# Optional query params:
# ?category=sanitary
# ?featured=true
```

#### Get Single Product

```bash
GET /make-server-9d24831e/cms/products/:id
# Or by slug:
GET /make-server-9d24831e/cms/products/slug/premium-faucet
```

#### Create Product (Admin Only)

```bash
POST /make-server-9d24831e/cms/products
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "title": "Premium Faucet",
  "slug": "premium-faucet",
  "description": "High-quality brass faucet...",
  "category": "sanitary",
  "price": 5500,
  "inStock": true,
  "images": ["https://..."],
  "specifications": {
    "material": "Brass",
    "finish": "Chrome"
  },
  "tags": ["faucet", "bathroom", "premium"],
  "featured": true
}
```

#### Update Product (Admin Only)

```bash
PUT /make-server-9d24831e/cms/products/:id
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "price": 6000,
  "inStock": false
}
```

#### Delete Product (Admin Only)

```bash
DELETE /make-server-9d24831e/cms/products/:id
Authorization: Bearer ADMIN_JWT_TOKEN
```

### Blogs API

#### Get All Blogs

```bash
GET /make-server-9d24831e/cms/blogs
# Query params:
# ?published=true
# ?tag=plumbing
```

#### Get Blog by Slug

```bash
GET /make-server-9d24831e/cms/blogs/slug/how-to-choose-faucets
```

#### Create Blog (Admin Only)

```bash
POST /make-server-9d24831e/cms/blogs
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "title": "How to Choose the Right Faucet",
  "slug": "how-to-choose-faucets",
  "content": "# Introduction\n\nChoosing the right faucet...",
  "excerpt": "A comprehensive guide...",
  "coverImage": "https://...",
  "author": "Ronit Wadhwa",
  "published": true,
  "tags": ["guide", "faucets", "tips"]
}
```

#### Update Blog (Admin Only)

```bash
PUT /make-server-9d24831e/cms/blogs/:id
Authorization: Bearer ADMIN_JWT_TOKEN
```

#### Delete Blog (Admin Only)

```bash
DELETE /make-server-9d24831e/cms/blogs/:id
Authorization: Bearer ADMIN_JWT_TOKEN
```

### Testimonials API

#### Get All Testimonials (Public)

```bash
GET /make-server-9d24831e/cms/testimonials
# ?featured=true
```

#### Create Testimonial (Admin Only)

```bash
POST /make-server-9d24831e/cms/testimonials
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: application/json

{
  "name": "Amit Sharma",
  "company": "ABC Constructions",
  "position": "Project Manager",
  "content": "Excellent quality products and timely delivery!",
  "rating": 5,
  "image": "https://...",
  "featured": true
}
```

#### Update/Delete Testimonial (Admin Only)

```bash
PUT /make-server-9d24831e/cms/testimonials/:id
DELETE /make-server-9d24831e/cms/testimonials/:id
```

## 📧 Contact Form API

#### Submit Contact Form (Public, Rate Limited)

```bash
POST /make-server-9d24831e/contact
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 98765 43210",
  "company": "ABC Corp",
  "message": "I'm interested in your products..."
}
```

**Features:**
- Rate limited to 5 requests per hour per IP
- Automatically sends email to admin
- Sends auto-response to user
- Stores message in database

#### Get All Contact Messages (Admin Only)

```bash
GET /make-server-9d24831e/contact
Authorization: Bearer ADMIN_JWT_TOKEN
# ?unread=true (optional)
```

#### Mark Message as Read/Replied (Admin Only)

```bash
PUT /make-server-9d24831e/contact/:id/read
PUT /make-server-9d24831e/contact/:id/replied
Authorization: Bearer ADMIN_JWT_TOKEN
```

#### Delete Contact Message (Admin Only)

```bash
DELETE /make-server-9d24831e/contact/:id
Authorization: Bearer ADMIN_JWT_TOKEN
```

## 📊 Analytics API

#### Track Page View (Auto)

```bash
POST /make-server-9d24831e/analytics/pageview
```

#### Track Event (Auto)

```bash
POST /make-server-9d24831e/analytics/event
```

#### Track Search (Auto)

```bash
POST /make-server-9d24831e/analytics/search
```

#### Get Analytics Summary

```bash
GET /make-server-9d24831e/analytics/summary
```

**Response:**
```json
{
  "success": true,
  "data": {
    "topPages": [...],
    "topSearches": [...],
    "topEvents": [...],
    "pageTimeStats": [...],
    "dailyActiveUsers": 42
  }
}
```

## 🔒 Security Features

### Rate Limiting

Different endpoints have different rate limits:

- **Contact Form**: 5 requests/hour
- **Auth Endpoints**: 10 requests/15 minutes
- **General API**: 100 requests/15 minutes

Rate limit info is returned in headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 2026-03-16T10:30:00Z
```

### Input Validation

All inputs are validated using a custom validation system:

- Email format validation
- String length constraints
- Pattern matching (e.g., slugs, phone numbers)
- Type checking
- Custom validation rules

### Input Sanitization

- HTML entities are escaped
- XSS protection
- SQL injection protection (via KV store abstraction)

### CORS Configuration

Properly configured CORS headers for cross-origin requests.

### JWT Security

- Tokens expire after 7 days
- Sessions are tracked in database
- Tokens can be invalidated on logout

## 📁 File Storage

### Upload File (Admin Only)

```bash
POST /make-server-9d24831e/storage/upload
Authorization: Bearer ADMIN_JWT_TOKEN
Content-Type: multipart/form-data

file: [binary data]
folder: "products" (optional)
```

**Supported Formats:**
- Images: JPEG, PNG, WebP, SVG
- Documents: PDF

**Max Size:** 10MB

**Returns:**
```json
{
  "success": true,
  "file": {
    "id": "...",
    "filename": "...",
    "path": "products/...",
    "size": 1234567,
    "mimeType": "image/jpeg"
  },
  "url": "https://...signed-url..."
}
```

## 🔑 Environment Variables

Required environment variables:

```env
# Supabase (Auto-configured)
SUPABASE_URL=https://...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_DB_URL=...

# Email (Already configured)
RESEND_API_KEY=re_...

# JWT (Optional - auto-generated if not set)
JWT_SECRET=your-super-secret-key-change-this
```

## 🎯 Role-Based Access Control

### Roles

- **user**: Regular registered user
- **admin**: Full access to CMS and admin features

### Protected Endpoints

Only admins can:
- Create/Update/Delete products
- Create/Update/Delete blogs
- Create/Update/Delete testimonials
- View/Manage contact messages
- Upload files

## 📈 Response Format

### Success Response

```json
{
  "success": true,
  "message": "Operation completed",
  "data": { ... }
}
```

### Error Response

```json
{
  "error": "Error message",
  "details": { ... }
}
```

### HTTP Status Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request / Validation Error
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **429**: Too Many Requests (Rate Limited)
- **500**: Internal Server Error

## 🧪 Testing the API

### Health Check

```bash
curl https://YOUR_PROJECT.supabase.co/functions/v1/make-server-9d24831e/health
```

### API Info

```bash
curl https://YOUR_PROJECT.supabase.co/functions/v1/make-server-9d24831e/api
```

### Create Admin User

Use the auth service to create an admin user (first user should be created with role "admin"):

```bash
# This needs to be done programmatically or via direct database access
# Contact the system administrator
```

## 📊 Database Schema (KV Store)

### Key Prefixes

- `users:` - User accounts
- `sessions:` - Active sessions
- `cms:products:` - Product catalog
- `cms:blogs:` - Blog posts
- `cms:testimonials:` - Customer testimonials
- `cms:projects:` - Portfolio projects
- `contact:messages:` - Contact form submissions
- `analytics:*` - Analytics data
- `ratelimit:*` - Rate limiting data
- `files:` - File metadata

## 🚦 Best Practices

1. **Always use HTTPS** in production
2. **Store JWT securely** (httpOnly cookies or secure storage)
3. **Rotate JWT secrets** periodically
4. **Monitor rate limits** and adjust as needed
5. **Back up data** regularly
6. **Use strong passwords** (min 8 characters)
7. **Validate all inputs** on both client and server
8. **Log errors** for debugging
9. **Use pagination** for large datasets (to be implemented)

## 🎨 Features

✅ JWT Authentication
✅ Role-Based Access Control
✅ Rate Limiting
✅ Input Validation & Sanitization
✅ Structured Logging
✅ Email Automation
✅ File Upload & Storage
✅ CMS for Products, Blogs, Testimonials
✅ Contact Form Management
✅ Analytics Tracking
✅ CORS Configuration
✅ Error Handling
✅ API Versioning Support

## 📞 Support

For technical support or questions:
- Email: rntraders@ronitwadhwa.com
- Documentation: This file
- GitHub Issues: (if applicable)

---

**Version:** 2.0.0
**Last Updated:** March 16, 2026
**Author:** RN Traders Development Team
