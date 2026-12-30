# Free 24/7 Cloud Deployment Guide (Vercel + Supabase)

## 1. Push to GitHub
Create a private GitHub repository and push this folder:
```powershell
git commit -m "DigitalMasW Agency OS v1"
git remote add origin https://github.com/<your-username>/digitalmasw-platform.git
git push -u origin main
```
*(Note: `.env.local` and `data/db.json` are gitignored so your secrets are never pushed.)*

## 2. Create Free Supabase Project (Optional Persistent Postgres DB)
1. Go to https://supabase.com and create a free project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Copy `Project URL`, `anon public` key, and `service_role` key.

## 3. Deploy Free on Vercel
1. Go to https://vercel.com/new and import your GitHub repo.
2. Add Environment Variables (from `.env.example`):
   - `OPENAI_API_KEY` (use a newly rotated key!)
   - `SESSION_SECRET` (random 32+ char string)
   - `FOUNDER_EMAIL` (`founder@digitalmasw.com`)
   - `FOUNDER_PASSWORD` (your chosen password)
   - `SIGNUP_ACCESS_CODE` (optional invite code to lock signups)
   - `DISABLE_ONE_CLICK_DEMO` (`true`)
   - `NEXT_PUBLIC_APP_URL` (`https://<your-project>.vercel.app`)
   - *(Optional)* `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
3. Click **Deploy**. You now have a permanent, warning-free HTTPS link (`https://<your-project>.vercel.app`) that works 24/7 even when your laptop is off!

> Note: Without Supabase wired into `src/lib/store.ts`, Vercel uses ephemeral `/tmp/digitalmasw-data/db.json` storage (resets on cold starts). Connecting Supabase Postgres provides durable multi-tenant storage.
