# RN Traders API - Example Requests

This document contains practical examples for testing the RN Traders Backend API.

## 🔧 Setup

Replace `YOUR_PROJECT_ID` with your actual Supabase project ID in all examples.

```bash
BASE_URL="https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-9d24831e"
```

## 1. Authentication Examples

### Register New User

```bash
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123",
    "name": "John Doe"
  }'
```

### Login

```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

Save the `token` from the response!

### Get Current User Info

```bash
curl -X GET "$BASE_URL/auth/me" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Update Profile

```bash
curl -X PUT "$BASE_URL/auth/me" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe"
  }'
```

### Logout

```bash
curl -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 2. Products (CMS)

### Get All Products (Public)

```bash
curl -X GET "$BASE_URL/cms/products"
```

### Get Products by Category

```bash
curl -X GET "$BASE_URL/cms/products?category=sanitary&featured=true"
```

### Get Single Product

```bash
curl -X GET "$BASE_URL/cms/products/PRODUCT_ID"
```

### Get Product by Slug

```bash
curl -X GET "$BASE_URL/cms/products/slug/premium-faucet"
```

### Create Product (Admin Only)

```bash
curl -X POST "$BASE_URL/cms/products" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Premium Brass Faucet",
    "slug": "premium-brass-faucet",
    "description": "High-quality brass faucet with chrome finish. Perfect for modern bathrooms.",
    "category": "sanitary",
    "price": 5500,
    "inStock": true,
    "images": [
      "https://images.unsplash.com/photo-1620626011761-996317b8d101"
    ],
    "specifications": {
      "material": "Brass",
      "finish": "Chrome",
      "warranty": "5 Years",
      "height": "15cm",
      "weight": "800g"
    },
    "tags": ["faucet", "bathroom", "premium", "brass"],
    "featured": true
  }'
```

### Update Product (Admin Only)

```bash
curl -X PUT "$BASE_URL/cms/products/PRODUCT_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "price": 6000,
    "inStock": false,
    "featured": false
  }'
```

### Delete Product (Admin Only)

```bash
curl -X DELETE "$BASE_URL/cms/products/PRODUCT_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 3. Blogs (CMS)

### Get All Published Blogs

```bash
curl -X GET "$BASE_URL/cms/blogs?published=true"
```

### Get Blogs by Tag

```bash
curl -X GET "$BASE_URL/cms/blogs?tag=plumbing"
```

### Get Blog by Slug

```bash
curl -X GET "$BASE_URL/cms/blogs/slug/how-to-choose-bathroom-faucets"
```

### Create Blog (Admin Only)

```bash
curl -X POST "$BASE_URL/cms/blogs" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "How to Choose the Perfect Bathroom Faucet",
    "slug": "how-to-choose-bathroom-faucets",
    "content": "# Introduction\n\nChoosing the right bathroom faucet can transform your bathroom...\n\n## Factors to Consider\n\n1. **Material Quality**\n2. **Style and Design**\n3. **Water Efficiency**\n4. **Budget**\n\n## Conclusion\n\nInvest in quality faucets for long-term satisfaction.",
    "excerpt": "A comprehensive guide to selecting the ideal bathroom faucet for your home.",
    "coverImage": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a",
    "author": "Ronit Wadhwa",
    "published": true,
    "tags": ["guide", "bathroom", "faucets", "tips"]
  }'
```

### Update Blog (Admin Only)

```bash
curl -X PUT "$BASE_URL/cms/blogs/BLOG_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "published": false,
    "content": "Updated content..."
  }'
```

### Delete Blog (Admin Only)

```bash
curl -X DELETE "$BASE_URL/cms/blogs/BLOG_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 4. Testimonials (CMS)

### Get All Testimonials

```bash
curl -X GET "$BASE_URL/cms/testimonials"
```

### Get Featured Testimonials Only

```bash
curl -X GET "$BASE_URL/cms/testimonials?featured=true"
```

### Create Testimonial (Admin Only)

```bash
curl -X POST "$BASE_URL/cms/testimonials" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Amit Sharma",
    "company": "ABC Constructions Pvt Ltd",
    "position": "Project Manager",
    "content": "RN Traders provided excellent quality products with timely delivery. Their customer service is outstanding and they helped us complete our project on time. Highly recommended!",
    "rating": 5,
    "image": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e",
    "featured": true
  }'
```

### Update Testimonial (Admin Only)

```bash
curl -X PUT "$BASE_URL/cms/testimonials/TESTIMONIAL_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "featured": false
  }'
```

### Delete Testimonial (Admin Only)

```bash
curl -X DELETE "$BASE_URL/cms/testimonials/TESTIMONIAL_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 5. Contact Form

### Submit Contact Form (Public, Rate Limited)

```bash
curl -X POST "$BASE_URL/contact" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rajesh Kumar",
    "email": "rajesh@example.com",
    "phone": "+91 98765 43210",
    "company": "Kumar Builders",
    "message": "I am interested in bulk orders of bathroom fittings for a residential project. Please contact me with pricing and availability."
  }'
```

### Get All Contact Messages (Admin Only)

```bash
curl -X GET "$BASE_URL/contact" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Get Unread Messages Only (Admin Only)

```bash
curl -X GET "$BASE_URL/contact?unread=true" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Get Single Contact Message (Admin Only)

```bash
curl -X GET "$BASE_URL/contact/MESSAGE_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Mark as Read (Admin Only)

```bash
curl -X PUT "$BASE_URL/contact/MESSAGE_ID/read" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Mark as Replied (Admin Only)

```bash
curl -X PUT "$BASE_URL/contact/MESSAGE_ID/replied" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Delete Contact Message (Admin Only)

```bash
curl -X DELETE "$BASE_URL/contact/MESSAGE_ID" \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## 6. Analytics

### Get Analytics Summary

```bash
curl -X GET "$BASE_URL/analytics/summary"
```

Example response:
```json
{
  "success": true,
  "data": {
    "topPages": [
      {
        "pagePath": "/products",
        "count": 156,
        "lastVisit": "2026-03-16T10:30:00Z"
      }
    ],
    "topSearches": [
      {
        "searchQuery": "faucet",
        "count": 42
      }
    ],
    "topEvents": [
      {
        "eventName": "cta_click",
        "count": 89
      }
    ],
    "pageTimeStats": [
      {
        "pagePath": "/products",
        "visits": 156,
        "totalTime": 46800,
        "averageTime": 300
      }
    ],
    "dailyActiveUsers": 42
  }
}
```

## 7. Utility Endpoints

### Health Check

```bash
curl -X GET "$BASE_URL/health"
```

### API Info

```bash
curl -X GET "$BASE_URL/api"
```

## 🔐 Admin Setup

### Step 1: Create Admin Account

You need to create the first admin user. This can be done in two ways:

**Option A: Via Register Endpoint (then manually update role)**
```bash
# 1. Register normally
curl -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@rntraders.com",
    "password": "YourSecurePassword123",
    "name": "RN Traders Admin"
  }'

# 2. Contact system admin to update role to "admin" in database
```

**Option B: Programmatic (requires backend access)**
Use the `/scripts/create-admin.tsx` script

### Step 2: Login as Admin

```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@rntraders.com",
    "password": "YourSecurePassword123"
  }'
```

Save the returned `token` - this is your admin access token.

### Step 3: Use Admin Token

For all admin operations, use the token from Step 2:

```bash
-H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## 📊 Sample Data Setup

Here's a script to populate sample data:

```bash
#!/bin/bash

# Set your admin token
ADMIN_TOKEN="YOUR_ADMIN_TOKEN_HERE"
BASE_URL="https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-9d24831e"

# Create sample products
echo "Creating sample products..."

curl -X POST "$BASE_URL/cms/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Luxury Wall Mount Faucet","description":"Premium wall-mounted faucet","category":"sanitary","price":7500,"inStock":true,"featured":true,"tags":["faucet","wall-mount","premium"],"images":["https://images.unsplash.com/photo-1620626011761-996317b8d101"]}'

curl -X POST "$BASE_URL/cms/products" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Designer Basin Mixer","description":"Modern basin mixer tap","category":"sanitary","price":4500,"inStock":true,"featured":false,"tags":["mixer","basin","modern"],"images":["https://images.unsplash.com/photo-1584622650111-993a426fbf0a"]}'

# Create sample testimonial
echo "Creating sample testimonial..."

curl -X POST "$BASE_URL/cms/testimonials" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Priya Patel","company":"Patel Constructions","position":"Director","content":"Excellent products and service!","rating":5,"featured":true}'

echo "Sample data created successfully!"
```

## 🧪 Testing Checklist

- [ ] Register new user
- [ ] Login
- [ ] Get user info
- [ ] Create product (admin)
- [ ] Get all products
- [ ] Get product by ID
- [ ] Update product (admin)
- [ ] Delete product (admin)
- [ ] Create blog (admin)
- [ ] Get blogs
- [ ] Create testimonial (admin)
- [ ] Submit contact form
- [ ] Get contact messages (admin)
- [ ] Mark message as read (admin)
- [ ] Test rate limiting (submit 6 contact forms quickly)
- [ ] Get analytics summary
- [ ] Test invalid tokens (401 errors)
- [ ] Test non-admin access to admin endpoints (403 errors)

## 📝 Notes

- All dates/times are in ISO 8601 format (UTC)
- Rate limits reset after the specified window
- JWT tokens expire after 7 days
- File uploads require multipart/form-data (to be implemented via storage service)
- Always use HTTPS in production
- Store tokens securely (never in localStorage for sensitive apps)

---

**Happy Testing! 🚀**
