# 🚀 RN Traders Backend Deployment Guide

## Current Issue
Your new Supabase project `gvdnrxtwzmaxspuoexxg` is connected, but the Edge Functions haven't been deployed yet. The backend code exists locally but needs to be pushed to Supabase.

---

## ⚠️ Critical Environment Variables

Before deploying, you MUST set these environment variables in your Supabase project:

### 1. **RESEND_API_KEY** (Required for contact form emails)
```bash
supabase secrets set RESEND_API_KEY=re_your_actual_api_key_here
```
**Get your Resend API key from:** https://resend.com/api-keys

### 2. **JWT_SECRET** (Required for authentication)
```bash
supabase secrets set JWT_SECRET=your_super_secret_random_string_here
```
**Generate a secure random string:**
```bash
openssl rand -base64 32
```

### 3. **Supabase Keys** (Auto-configured, but verify)
These should already be set by Supabase:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

---

## 📦 Deployment Steps

### Option A: Using Supabase Dashboard (Easiest)

1. **Go to your Supabase Dashboard:**
   https://supabase.com/dashboard/project/gvdnrxtwzmaxspuoexxg

2. **Navigate to:** Edge Functions → Create Function

3. **Create a new function called:** `make-server-9d24831e`

4. **Copy the ENTIRE contents** of `/supabase/functions/server/index.tsx` and all related files

5. **Important:** You'll need to manually recreate the folder structure:
   ```
   make-server-9d24831e/
   ├── index.tsx               (main file)
   ├── analytics.tsx
   ├── kv_store.tsx
   ├── config/
   │   └── constants.tsx
   ├── controllers/
   │   ├── auth.controller.tsx
   │   ├── cms.controller.tsx
   │   └── contact.controller.tsx
   ├── services/
   │   ├── auth.service.tsx
   │   ├── cms.service.tsx
   │   ├── contact.service.tsx
   │   └── storage.service.tsx
   ├── middleware/
   │   ├── auth.tsx
   │   ├── errorHandler.tsx
   │   └── rateLimit.tsx
   └── utils/
       └── validation.tsx
   ```

### Option B: Using Supabase CLI (Recommended)

1. **Install Supabase CLI** (if not already installed):
   ```bash
   npm install -g supabase
   ```

2. **Login to Supabase:**
   ```bash
   supabase login
   ```

3. **Link your project:**
   ```bash
   supabase link --project-ref gvdnrxtwzmaxspuoexxg
   ```

4. **Set environment secrets:**
   ```bash
   supabase secrets set RESEND_API_KEY=your_key_here
   supabase secrets set JWT_SECRET=$(openssl rand -base64 32)
   ```

5. **Deploy the function:**
   ```bash
   # From your project root
   supabase functions deploy make-server-9d24831e
   ```

---

## 🔧 Troubleshooting Deployment Errors

### Error: "Module not found" or import errors

**The Problem:** Supabase Edge Functions use Deno, which has strict import requirements.

**Solution:** All imports MUST use one of these formats:
- NPM packages: `import { Hono } from "npm:hono"`
- Local files: Use relative paths with `.tsx` extension
- Node built-ins: `import process from "node:process"`

### Error: "Failed to bundle the function"

This usually means:
1. Missing file extensions in imports (`.tsx`)
2. Circular dependencies
3. Invalid relative paths

**Quick Fix:** Ensure all local imports in `index.tsx` have the correct relative paths:
```typescript
import authController from "./controllers/auth.controller.tsx";
import cmsController from "./controllers/cms.controller.tsx";
import contactController from "./controllers/contact.controller.tsx";
```

---

## ✅ Verify Deployment

Once deployed, test these endpoints:

### 1. Health Check
```bash
curl https://gvdnrxtwzmaxspuoexxg.supabase.co/functions/v1/make-server-9d24831e/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-03-16T...",
  "version": "2.0.0"
}
```

### 2. API Info
```bash
curl https://gvdnrxtwzmaxspuoexxg.supabase.co/functions/v1/make-server-9d24831e/api
```

### 3. Contact Form (Test email)
```bash
curl -X POST https://gvdnrxtwzmaxspuoexxg.supabase.co/functions/v1/make-server-9d24831e/contact \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "message": "Test message"
  }'
```

---

## 🔐 Security Checklist

- [ ] JWT_SECRET is set to a strong random value
- [ ] RESEND_API_KEY is configured
- [ ] Service role key is NOT exposed in frontend code
- [ ] CORS is properly configured (already done in code)
- [ ] Rate limiting is active (already implemented)

---

## 📧 Resend Email Setup

1. **Sign up at:** https://resend.com
2. **Verify your domain:** `ronitwadhwa.com`
3. **Create an API key**
4. **Set the secret:**
   ```bash
   supabase secrets set RESEND_API_KEY=re_your_key
   ```

**Email Configuration in Code:**
- From: `RN Traders <noreply@ronitwadhwa.com>`
- To: `rntraders@ronitwadhwa.com`

---

## 🎯 Next Steps After Deployment

1. **Test all endpoints** using the API examples in `/supabase/functions/server/API_EXAMPLES.md`
2. **Create your first admin user** via the `/auth/register` endpoint
3. **Start adding products** via the CMS endpoints
4. **Monitor logs** in Supabase Dashboard → Edge Functions → Logs

---

## 🆘 Still Having Issues?

### Check Supabase Logs:
1. Go to: https://supabase.com/dashboard/project/gvdnrxtwzmaxspuoexxg/functions
2. Click on `make-server-9d24831e`
3. View **Logs** tab for detailed error messages

### Common Issues:
- **CORS errors:** Already handled in code, but verify origin is set to `*`
- **401 Unauthorized:** Check that `Authorization: Bearer {publicAnonKey}` header is included
- **500 errors:** Check environment variables are set correctly
- **Email not sending:** Verify RESEND_API_KEY and domain verification

---

## 📝 Important URLs

- **Supabase Dashboard:** https://supabase.com/dashboard/project/gvdnrxtwzmaxspuoexxg
- **Edge Functions:** https://supabase.com/dashboard/project/gvdnrxtwzmaxspuoexxg/functions
- **API Base URL:** https://gvdnrxtwzmaxspuoexxg.supabase.co/functions/v1/make-server-9d24831e
- **Resend Dashboard:** https://resend.com/emails

---

## 🎉 Success Indicators

You'll know everything is working when:
- ✅ Health check returns `{"status": "ok"}`
- ✅ Contact form sends emails to your inbox
- ✅ Frontend analytics shows no console errors
- ✅ You can create/read/update/delete CMS content
- ✅ Authentication works (register/login)

---

**Need the complete API documentation?** 
See: `/supabase/functions/server/API_EXAMPLES.md`
