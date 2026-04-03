# ✅ DEPLOYMENT CHECKLIST

## Follow this step-by-step. Check each box as you complete it.

---

## PHASE 1: SUPABASE SETUP

### Create Supabase Project
- [ ] Go to https://supabase.com
- [ ] Click "Start your project"
- [ ] Sign in with GitHub
- [ ] Click "New Project"
- [ ] Enter project name: `rn-traders`
- [ ] Click "Generate password" for database
- [ ] Select region: `Singapore (ap-southeast-1)`
- [ ] Click "Create new project"
- [ ] Wait ~2 minutes for setup to complete

### Run Database Migration
- [ ] Click "SQL Editor" in left sidebar
- [ ] Click "New query"
- [ ] Open `/supabase/COMPLETE_SETUP.sql` on your computer
- [ ] Select all text (Ctrl+A / Cmd+A)
- [ ] Copy (Ctrl+C / Cmd+C)
- [ ] Paste into Supabase SQL Editor
- [ ] Click "Run" button (bottom right)
- [ ] Wait for "DATABASE SETUP COMPLETE!" message
- [ ] Verify: Click "Table Editor" → should see 6 tables

### Get API Credentials
- [ ] Click "Project Settings" (gear icon)
- [ ] Click "API" in settings menu
- [ ] Copy "Project URL" (starts with https://)
- [ ] Copy "anon public" key (starts with eyJhbGci...)
- [ ] **DO NOT** copy service_role key

---

## PHASE 2: LOCAL SETUP

### Configure Environment
- [ ] Open your project folder in VS Code
- [ ] Create new file: `.env.local` (in root directory)
- [ ] Add this content:
  ```env
  VITE_SUPABASE_URL=https://your-project-url.supabase.co
  VITE_SUPABASE_ANON_KEY=eyJhbGci...your-key-here
  ```
- [ ] Replace with YOUR actual values from Supabase
- [ ] Save file
- [ ] Verify `.env.local` is in `.gitignore`

### Start Development Server
- [ ] Open terminal in project folder
- [ ] Run: `npm run dev`
- [ ] Wait for "Local: http://localhost:5173"
- [ ] Open browser to http://localhost:5173
- [ ] Press F12 to open browser console

---

## PHASE 3: VERIFICATION

### Check Analytics Tracking
In browser console, you should see:
- [ ] `✅ Analytics session initialized: sess_xxxxx`
- [ ] `📄 Page view tracked: /`
- [ ] NO errors about "Failed to fetch"
- [ ] NO Supabase connection errors

### Test Contact Form
- [ ] Navigate to `/contact` page
- [ ] Fill in all form fields:
  - [ ] Name
  - [ ] Email
  - [ ] Phone
  - [ ] Message
- [ ] Click "Send Message"
- [ ] Should see success alert
- [ ] Form should clear

### Verify Data in Supabase
- [ ] Go back to Supabase Dashboard
- [ ] Click "Table Editor"
- [ ] Click `contact_submissions` table
- [ ] **Should see your test entry!** ✅
- [ ] Click `analytics_sessions` table
- [ ] **Should see your session!** ✅
- [ ] Click `analytics_pageviews` table
- [ ] **Should see page views!** ✅

---

## PHASE 4: FINAL CHECKS

### Browser Console (F12)
- [ ] No red errors
- [ ] Analytics logs appear with `[LOCAL]` or without errors
- [ ] No "Failed to fetch" messages

### Supabase Dashboard
- [ ] All 6 tables exist
- [ ] `contact_submissions` has your test entry
- [ ] `analytics_sessions` has session data
- [ ] `analytics_pageviews` has page view data
- [ ] `analytics_events` may have event data

### Network Tab (F12 → Network)
- [ ] Requests to `supabase.co` are successful (green)
- [ ] No 401/403 errors (auth errors)
- [ ] No 404 errors (missing endpoints)

---

## 🎉 SUCCESS CRITERIA

All of these should be ✅:

- ✅ Supabase project created
- ✅ Database tables created (6 total)
- ✅ `.env.local` configured correctly
- ✅ App runs without errors (`npm run dev`)
- ✅ Analytics tracking in browser console
- ✅ Contact form submits successfully
- ✅ Data appears in Supabase tables

---

## 🆘 TROUBLESHOOTING

### If you see "Failed to fetch":
1. Check `.env.local` exists in project root
2. Check values are correct (no extra spaces)
3. Restart dev server: Stop (Ctrl+C) then `npm run dev`
4. Hard refresh browser: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)

### If contact form doesn't submit:
1. Check browser console for errors
2. Verify `.env.local` has correct Supabase URL
3. Check Supabase project is running (not paused)
4. Try submitting again

### If tables don't exist:
1. Go back to SQL Editor in Supabase
2. Run `COMPLETE_SETUP.sql` again (safe to re-run)
3. Check for any red error messages
4. Verify you're in the correct project

### If you see "Invalid API key":
1. Make sure you copied `anon public` key (not service_role)
2. Check for extra spaces/line breaks in `.env.local`
3. Regenerate keys in Supabase: Settings → API → Reset

---

## 📊 WHAT TO DO NEXT

Once all checkboxes are ✅, you can:

1. **Use the website** - All features work!
2. **View analytics** - Check Supabase Table Editor
3. **Test contact form** - Submit real inquiries
4. **Monitor data** - Watch tables fill up
5. **Plan admin dashboard** - Ready for next phase!

---

## 📝 NOTES SECTION

Use this space to write down your values:

```
My Supabase Project URL:
_________________________________

My Supabase Project ID:
_________________________________

Database Password (keep safe!):
_________________________________

Date Deployed:
_________________________________

```

---

## ✨ COMPLETION

When all boxes are checked:

**🎉 CONGRATULATIONS! 🎉**

Your enterprise-grade backend is LIVE and running!

- ✅ Database: PostgreSQL via Supabase
- ✅ Analytics: Tracking everything
- ✅ Contact Forms: Storing in database
- ✅ Security: Row Level Security enabled
- ✅ Scalability: Ready for 100K+ users

**Time taken:** __________ minutes

**Next phase:** Admin Dashboard (when ready!)

---

**Last updated:** April 2, 2026  
**Project:** RN Traders Enterprise Backend  
**Status:** Production Ready ✅
