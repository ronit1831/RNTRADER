# 🚀 RN Traders Backend - Complete Setup Guide

## ✅ What Has Been Built

A **production-ready, professional backend system** for the RN Traders website with:

### 🏗️ Architecture & Tech Stack
- **Runtime**: Deno Edge Functions (Supabase)
- **Framework**: Hono (high-performance web framework)
- **Database**: KV Store (key-value database)
- **Authentication**: JWT-based with sessions
- **Email**: Resend API integration
- **Storage**: Supabase Storage (S3-compatible)
- **Language**: 100% TypeScript

### ✨ Core Features

#### 1. **Authentication System** 🔐
- User registration & login
- JWT token generation
- Session management
- Role-based access control (User/Admin)
- Secure password hashing (SHA-256)
- Profile management
- Logout functionality

#### 2. **CMS (Content Management System)** 📝
Complete CRUD operations for:
- **Products** (with categories, pricing, images, specs)
- **Blog Posts** (with markdown support, tags, views tracking)
- **Testimonials** (with ratings, company info)
- **Projects** (portfolio/case studies)
- Slug-based routing
- Featured content flagging
- Public/private visibility controls

#### 3. **Contact Form System** 📧
- Form submission with validation
- Rate limiting (5 requests/hour to prevent spam)
- Dual email automation:
  - Admin notification email
  - Auto-response to customer
- Message management (read/unread, replied status)
- Admin dashboard for viewing messages

#### 4. **Analytics Engine** 📊
- Page view tracking
- User session tracking
- Event tracking (button clicks, interactions)
- Search query tracking
- Time spent on pages
- Daily active users
- Top pages, searches, and events
- Device & browser information

#### 5. **File Upload System** 📁
- Secure file uploads to Supabase Storage
- File type validation (images, PDFs)
- Size limits (10MB)
- Signed URL generation
- File metadata tracking
- Organized folder structure

#### 6. **Security Features** 🛡️
- **Rate Limiting**: Prevents abuse
  - Contact: 5/hour
  - Auth: 10/15min
  - API: 100/15min
- **Input Validation**: Comprehensive validation system
- **Input Sanitization**: XSS protection
- **CORS Configuration**: Proper cross-origin handling
- **JWT Security**: Token expiration, session tracking
- **Password Security**: SHA-256 hashing
- **SQL Injection Protection**: Via KV abstraction layer

#### 7. **Developer Experience** 👨‍💻
- **Structured Logging**: Winston-style logging
- **Error Handling**: Comprehensive error handling
- **API Versioning**: Ready for v2, v3, etc.
- **Clean Architecture**: Services, Controllers, Middleware pattern
- **TypeScript**: Full type safety
- **Documentation**: Complete API docs

## 📂 Backend Structure

```
/supabase/functions/server/
├── index.tsx                         # Main server entry point
├── kv_store.tsx                      # Database layer
├── analytics.tsx                     # Analytics routes
├── README.md                         # Complete API documentation
├── API_EXAMPLES.md                   # Practical examples
│
├── config/
│   └── constants.tsx                 # All configuration
│
├── controllers/                      # Request handlers
│   ├── auth.controller.tsx           # Auth endpoints
│   ├── cms.controller.tsx            # CMS endpoints
│   └── contact.controller.tsx        # Contact endpoints
│
├── services/                         # Business logic
│   ├── auth.service.tsx              # Auth logic
│   ├── cms.service.tsx               # CMS logic
│   ├── email.service.tsx             # Email sending
│   └── storage.service.tsx           # File storage
│
├── middleware/                       # Request middleware
│   ├── auth.tsx                      # JWT verification
│   └── rateLimit.tsx                 # Rate limiting
│
├── utils/                            # Utilities
│   ├── logger.tsx                    # Structured logging
│   └── validation.tsx                # Input validation
│
└── scripts/                          # Helper scripts
    └── create-admin.tsx              # Admin creation
```

## 🔧 API Endpoints

### Base URL
```
https://{YOUR_PROJECT_ID}.supabase.co/functions/v1/make-server-9d24831e
```

### Endpoints Overview

#### Authentication (`/auth`)
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login
- `GET /auth/me` - Get current user
- `PUT /auth/me` - Update profile
- `POST /auth/logout` - Logout

#### CMS (`/cms`)
- `GET /cms/products` - List products
- `POST /cms/products` - Create product (admin)
- `GET /cms/products/:id` - Get product
- `PUT /cms/products/:id` - Update product (admin)
- `DELETE /cms/products/:id` - Delete product (admin)
- Similar endpoints for `/blogs` and `/testimonials`

#### Contact (`/contact`)
- `POST /contact` - Submit form (public, rate limited)
- `GET /contact` - Get all messages (admin)
- `PUT /contact/:id/read` - Mark as read (admin)
- `PUT /contact/:id/replied` - Mark as replied (admin)
- `DELETE /contact/:id` - Delete message (admin)

#### Analytics (`/analytics`)
- `POST /analytics/pageview` - Track page view
- `POST /analytics/event` - Track event
- `POST /analytics/search` - Track search
- `GET /analytics/summary` - Get dashboard data

#### Utility
- `GET /health` - Health check
- `GET /api` - API information

## 🎯 Quick Start Guide

### Step 1: Create Admin Account

**Option A: Via API (Recommended)**
```bash
curl -X POST "https://YOUR_PROJECT.supabase.co/functions/v1/make-server-9d24831e/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@rntraders.com",
    "password": "YourSecurePassword123",
    "name": "Admin User"
  }'
```

Then contact a developer to manually change the `role` from `user` to `admin` in the database.

**Option B: Use the Admin Script**
Run `/scripts/create-admin.tsx` (requires backend access)

### Step 2: Login and Get Token

```bash
curl -X POST "https://YOUR_PROJECT.supabase.co/functions/v1/make-server-9d24831e/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@rntraders.com",
    "password": "YourSecurePassword123"
  }'
```

**Save the returned `token`** - you'll need it for all admin operations!

### Step 3: Create Your First Product

```bash
curl -X POST "https://YOUR_PROJECT.supabase.co/functions/v1/make-server-9d24831e/cms/products" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Premium Bathroom Faucet",
    "description": "High-quality brass faucet with chrome finish",
    "category": "sanitary",
    "price": 5500,
    "inStock": true,
    "featured": true,
    "tags": ["faucet", "bathroom", "premium"],
    "images": ["https://images.unsplash.com/photo-1620626011761-996317b8d101"]
  }'
```

### Step 4: Test the Public API

```bash
# Get all products (no auth required)
curl "https://YOUR_PROJECT.supabase.co/functions/v1/make-server-9d24831e/cms/products"

# Submit contact form (no auth required, but rate limited)
curl -X POST "https://YOUR_PROJECT.supabase.co/functions/v1/make-server-9d24831e/contact" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "message": "Test message"
  }'
```

## 📊 Database Keys Reference

All data is stored in the KV store with these prefixes:

```
users:                    # User accounts
sessions:                 # Active JWT sessions
cms:products:            # Product catalog
cms:blogs:               # Blog posts
cms:testimonials:        # Customer reviews
cms:projects:            # Portfolio items
contact:messages:        # Contact form submissions
analytics:pageview:      # Page view events
analytics:event:         # User interaction events
analytics:search:        # Search queries
analytics:session:       # User sessions
ratelimit:              # Rate limit tracking
files:                  # File metadata
```

## 🔐 Security Best Practices

1. ✅ **Always use HTTPS** in production
2. ✅ **Store JWT tokens securely** (httpOnly cookies or secure storage)
3. ✅ **Never commit secrets** to version control
4. ✅ **Rotate JWT secrets** periodically
5. ✅ **Use strong passwords** (min 8 characters, mixed case, numbers)
6. ✅ **Monitor rate limits** and adjust as needed
7. ✅ **Validate all inputs** on both client and server
8. ✅ **Log errors** for debugging (already implemented)
9. ✅ **Back up data** regularly

## 📚 Documentation Files

- **`/supabase/functions/server/README.md`** - Complete API documentation
- **`/supabase/functions/server/API_EXAMPLES.md`** - Practical examples with curl commands
- **This file** - Setup guide and overview

## ✨ What Makes This Backend Professional

1. **Clean Architecture** - Separation of concerns (controllers, services, middleware)
2. **TypeScript** - Full type safety throughout
3. **Security First** - Rate limiting, validation, sanitization, JWT auth
4. **Structured Logging** - Easy debugging and monitoring
5. **Error Handling** - Comprehensive error handling with proper HTTP codes
6. **Documentation** - Extensive docs with examples
7. **Scalable Design** - Ready to handle growth
8. **Best Practices** - Follows industry standards (SOLID, DRY, etc.)
9. **Email Automation** - Professional email templates
10. **Role-Based Access** - Proper admin/user separation

## 🎁 Bonus Features

- **API Versioning Support** - Ready for v2, v3
- **Health Check Endpoint** - For monitoring
- **Structured Responses** - Consistent JSON format
- **Rate Limit Headers** - Transparent rate limiting
- **CORS Configured** - Works with any frontend
- **Session Tracking** - Know when users logged in
- **View Counting** - Track blog post popularity
- **Auto-Slugification** - Automatic URL-friendly slugs

## 🚀 Next Steps

1. **Create your admin account** (see Step 1 above)
2. **Add products** to your catalog
3. **Create blog posts** for SEO
4. **Add testimonials** for social proof
5. **Monitor analytics** at `/analytics/summary`
6. **Test the contact form**
7. **Integrate with frontend** (already done!)

## 🆘 Troubleshooting

### "Unauthorized" errors
- Check if your JWT token is valid
- Make sure you're including `Authorization: Bearer TOKEN` header
- Token might have expired (7 days)

### Rate limit errors
- Wait for the rate limit window to reset
- Check the `X-RateLimit-Reset` header
- Increase limits in `/config/constants.tsx` if needed

### Email not sending
- Verify `RESEND_API_KEY` is set correctly
- Check domain is verified in Resend dashboard
- Look at server logs for error messages

### Products not showing
- Make sure you're using admin token to create products
- Check the response for validation errors
- Verify all required fields are provided

## 📞 Support

For questions or issues:
- **Email**: rntraders@ronitwadhwa.com
- **Documentation**: See README.md and API_EXAMPLES.md
- **Server Logs**: Check Supabase Edge Functions logs

---

## 🎉 Summary

You now have a **complete, production-ready backend** that includes:

✅ User authentication with JWT
✅ Admin dashboard capabilities  
✅ Product/Blog/Testimonial CMS
✅ Contact form with email automation
✅ Analytics tracking system
✅ File upload system
✅ Rate limiting & security
✅ Comprehensive documentation

**The backend is fully functional and ready to power your RN Traders website!** 🚀

---

**Built with ❤️ for RN Traders**
**Version**: 2.0.0
**Date**: March 16, 2026
