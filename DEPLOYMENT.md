# Deployment guide

Stack: MongoDB Atlas (database), Render (API), Vercel (website). All have free tiers, and you don't need to buy a domain.

How it fits together: visitors open your Vercel site. Vercel forwards every `/api/...` request to your Render API, so the
browser only ever talks to one address. That keeps the admin login cookie first-party, so it works in Safari, Brave and
Chrome without a custom domain.

Order matters: Atlas, then Render, then Vercel, then one small update on Render.

## 0. Put the code on GitHub
1. Create a new repository on github.com (private is fine).
2. In the project folder: `git init`, `git add .`, `git commit -m "portfolio"`, then follow GitHub's
   "push an existing repository" commands.
3. `.env` files are ignored by `.gitignore`. Never upload secrets.

## 1. Database: MongoDB Atlas
1. Create a free cluster at mongodb.com/atlas.
2. Database Access: add a user with a strong password (avoid special characters like `@` or `/`, or URL-encode them).
3. Network Access: add `0.0.0.0/0` (Render's free tier has no fixed IP).
4. Connect > Drivers: copy the connection string, put a database name before the `?`, and replace `<password>`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority`

## 2. API: Render
1. Render > New > Web Service > pick your repo.
2. Settings:
   - Root Directory: `server`
   - Build Command: `npm install --include=dev && npm run build`
   - Start Command: `npm start`
   - Instance type: Free
3. Environment variables:

| Name | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGO_URI` | your Atlas string |
| `JWT_SECRET` | 48+ random characters. Make one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_URL` | your Vercel address, for example `https://yourname-portfolio.vercel.app` (no trailing slash) |
| `SITE_URL` | same as `CLIENT_URL` |
| `SITE_NAME` | your name |
| `TRUST_PROXY` | `2` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | optional, for image uploads |
| `RESEND_API_KEY`, `NOTIFY_EMAIL` | optional, for email alerts |

4. Deploy. Open `https://YOUR-API.onrender.com/api/health`. You should see `{"status":"ok",...}`.
   If you see an error, open the Logs tab. A bad `MONGO_URI` is the usual cause.

## 3. Create your admin account (once)
Do this on your own computer, pointing at the production database:
1. In `server/.env`, temporarily set `MONGO_URI` to the Atlas string and set `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (a strong one).
2. Run `npm --prefix server run seed:admin`. It should print "Admin created".
3. Change `MONGO_URI` in `server/.env` back to your local database and remove the admin password from the file.

## 4. Website: Vercel
1. Before you deploy, edit `client/vercel.json` and replace every `YOUR-API.onrender.com` (5 places) with your real Render host.
   Edit the `Sitemap:` line in `client/public/robots.txt` too. Commit and push.
2. Vercel > Add New > Project > pick the repo.
3. Settings:
   - Root Directory: `client`
   - Framework: Vite (auto-detected)
4. Environment variables:
   - `VITE_API_URL` = `/api`
   - `VITE_SITE_URL` = your Vercel address, for example `https://yourname-portfolio.vercel.app`
5. Deploy.

## 5. Final check
1. If Vercel gave your site a different address than you guessed, update `CLIENT_URL` and `SITE_URL` on Render to match
   exactly, then wait for Render to redeploy. A wrong value here blocks login and form submits.
2. Open your site. The home page should load (the first API call can take 30 to 50 seconds while Render wakes up).
3. Go to `/admin/login` and sign in.
4. Test: add a project, send a contact message, post a comment, open `/sitemap.xml` and `/rss.xml`.

## Free-tier things to know
- Render's free API sleeps after about 15 minutes without traffic. The first visit after that is slow. Paid plans or
  a free uptime pinger remove this.
- Cloudinary uploads sent through the Vercel `/api` forwarding should stay small (under about 4 MB per image).
- If Atlas, Render or Vercel show a different limit than described here, trust their dashboards over this file.

## Optional: your own domain
Buy a domain, add it in Vercel (Settings > Domains), then update `CLIENT_URL`, `SITE_URL` and `VITE_SITE_URL` to the new
address and redeploy. Nothing else changes.

## Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| Site loads but data never appears | `YOUR-API.onrender.com` still in `vercel.json`, or the Render API is asleep or crashed. Check `/api/health`. |
| "Origin not allowed" or "Missing request header" | `CLIENT_URL` on Render doesn't exactly match the site address. |
| Login says success but you're signed out again | `VITE_API_URL` isn't `/api`, so the cookie is third-party. Fix it and redeploy Vercel. |
| Every visitor seems to be the same person, or "too many messages" appears quickly | `TRUST_PROXY` should be `2` on Render. |
| 500 errors | Render Logs tab. Look for env validation errors or a MongoDB connection error. |
| Link previews show no image or title | Test with LinkedIn Post Inspector. Check the `/share/...` rewrites in `vercel.json`. |

## After launch checklist
- [ ] Replace `client/public/resume.pdf` and fill in `client/src/lib/site.ts` and `client/src/lib/profile.ts`
- [ ] Delete sample projects, posts and testimonials in `/admin` (don't run `seed:content` in production)
- [ ] Submit `https://your-site/sitemap.xml` in Google Search Console
- [ ] Run Lighthouse in Chrome DevTools (Performance, Accessibility, SEO)
