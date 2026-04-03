# ⚡ QUICK START - Get Running in 10 Minutes

## 1️⃣ Create Supabase Project (3 min)

1. Go to https://supabase.com/dashboard
2. Click **"New Project"**
3. Fill in:
   - Name: `rn-traders`
   - Password: (generate strong password)
   - Region: `Singapore` (closest to India)
4. Click **"Create new project"**
5. Wait ~2 minutes for setup

---

## 2️⃣ Run Database Migrations (2 min)

1. In Supabase Dashboard, click **"SQL Editor"** (left sidebar)
2. Click **"New query"**
3. Copy entire contents of `/supabase/migrations/001_initial_schema.sql`
4. Paste into editor
5. Click **"Run"** (bottom right)
6. Wait for success message ✅
7. **Repeat** for `/supabase/migrations/002_rls_policies.sql`

**Verify**: Click "Table Editor" → You should see 6 tables

---

## 3️⃣ Get API Keys (1 min)

1. Click **"Project Settings"** (gear icon, left sidebar)
2. Click **"API"** in settings menu
3. **Copy** these values:

```
Project URL:     https://xxxxx.supabase.co
anon public key: eyJhbGci...
```

---

## 4️⃣ Configure Environment (1 min)

Create file `.env.local` in project root:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUz...
```

**Replace** with your actual values from Step 3

---

## 5️⃣ Test Connection (1 min)

```bash
npm run dev
```

Open browser console → You should see:
```
✅ Analytics session initialized: sess_xxxxx
📄 Page view tracked: /
```

**No errors!** ✅

---

## 6️⃣ Test Contact Form (1 min)

1. Go to `/contact` page
2. Fill out form
3. Click **"Send Message"**
4. Should see success alert ✅

**Verify in Supabase**:
- Table Editor → `contact_submissions` → You'll see your entry!

---

## 7️⃣ Check Analytics (1 min)

In Supabase, open **Table Editor**:

1. `analytics_sessions` → Your session is there ✅
2. `analytics_pageviews` → Page views tracked ✅
3. `analytics_events` → Interactions logged ✅

---

## ✅ You're Live!

**What's Working Now:**

- ✅ Contact form saving to database
- ✅ Analytics tracking all user activity
- ✅ Session management
- ✅ Event tracking
- ✅ Page view tracking
- ✅ User journey mapping

**What's Next:**

Build admin dashboard to view all this data!

---

## 🆘 Troubleshooting

### Error: "Failed to fetch"
**Fix**: Check `.env.local` has correct values

### Error: "Invalid API key"
**Fix**: Make sure you copied the `anon public` key, not service role key

### Error: "Table does not exist"
**Fix**: Run SQL migrations again in Supabase SQL Editor

### Contact form not saving
**Fix**: Check browser console for errors, verify env vars

---

## 📞 Quick Commands

```bash
# Start dev server
npm run dev

# Build for production  
npm run build

# Preview production build
npm run preview
```

---

## 🔍 View Your Data

**Supabase Dashboard**:
- https://supabase.com/dashboard/project/YOUR_PROJECT_ID

**Quick Links**:
- Table Editor → See all stored data
- SQL Editor → Run custom queries
- Authentication → Manage admin users (for later)

---

## 📊 Sample SQL Queries

Run these in SQL Editor to view your data:

```sql
-- View all contact submissions
SELECT * FROM contact_submissions ORDER BY created_at DESC;

-- Count today's sessions
SELECT COUNT(*) FROM analytics_sessions 
WHERE started_at > CURRENT_DATE;

-- Top 10 pages
SELECT page_path, COUNT(*) as views 
FROM analytics_pageviews 
GROUP BY page_path 
ORDER BY views DESC 
LIMIT 10;

-- User journey for a session
SELECT * FROM analytics_user_journeys 
WHERE session_id = 'YOUR_SESSION_ID';
```

---

## 🎯 Success Checklist

- [ ] Supabase project created
- [ ] Database migrations run (6 tables created)
- [ ] `.env.local` configured
- [ ] `npm run dev` works
- [ ] No console errors
- [ ] Contact form submits successfully
- [ ] Data appears in Supabase Table Editor
- [ ] Analytics tracking in browser console

---

**Time to Complete**: 10 minutes  
**Difficulty**: Easy  
**Next Step**: Build admin dashboard

---

Need help? Check `/IMPLEMENTATION_GUIDE.md` for detailed instructions!
