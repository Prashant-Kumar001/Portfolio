# Portfolio (MERN + shadcn/ui)

Foundation: Express + MongoDB API with admin auth, and a React + Vite + Tailwind client with shadcn-style components, dark mode and base layout.

## Run it

You need Node 18+ and a MongoDB instance (local, or a free Atlas cluster).

```bash
npm run install:all

# 1. API config
cp server/.env.example server/.env      # then edit MONGO_URI, JWT_SECRET, ADMIN_*
# 2. Client config
cp client/.env.example client/.env

# 3. Create your admin account (run once)
npm run seed:admin

# 4. (Optional) Load sample projects and posts
npm --prefix server run seed:content

# 5. Start both (two terminals)
npm run dev:server    # http://localhost:5000
npm run dev:client    # http://localhost:5173
```

Sign in at `http://localhost:5173/admin/login`.

## Make it yours
Edit `client/src/lib/site.ts` (name, email, socials, status) and the `<title>` in `client/index.html`.

## What's in phase 1
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` (JWT in httpOnly cookie)
- Login rate limit (10 per 15 min), Helmet, CORS whitelist, env validation with Zod, central error handler
- Public layout, theme toggle (no flash on load), skip link, responsive navbar
- Protected `/admin` route and login form (React Hook Form + Zod)

## Notes for deployment
- Set `NODE_ENV=production` on the API so cookies become `Secure` + `SameSite=None` (needed when client and API are on different domains).
- `CLIENT_URL` can hold several origins, comma separated.
- Cross-site cookies need CSRF protection on write routes. That is added in phase 2 along with the first write endpoints.

## What's in phase 2
- `Project` and `Post` models (slugs, tags, published flag, reading time, view counter)
- Public API: `GET /api/projects`, `/api/projects/:slug`, `GET /api/posts?q=&tag=&page=`, `/api/posts/tags`, `/api/posts/:slug`
- Admin API (auth required): `GET /admin/all`, `GET /admin/:id`, `POST /`, `PUT /:id`, `DELETE /:id` under both `/api/projects` and `/api/posts`
- CSRF guard: every write needs the `X-Requested-With: portfolio-client` header and an allowed Origin (the client sends it automatically)
- Client: Projects page with category and tech filters, project case-study page, Blog with debounced search, tag filter and pagination, post page with Markdown and code highlighting, live data on the home page
- `npm --prefix server run seed:content` adds sample content

## What's in phase 3 (admin CMS)
- `/admin` overview with counts, `/admin/projects` and `/admin/posts` lists with publish/unpublish and two-step delete
- Project and post editors (React Hook Form + Zod) with:
  - Markdown editor: toolbar, Write / Preview / Split view, and image insert at the cursor
  - Cover image and screenshot upload
  - Tag input for tags and tech stack
  - Published and featured toggles, sort order, custom slug
- `POST /api/upload` (admin only, 5 MB, JPEG/PNG/WebP/GIF) storing images on Cloudinary
- Toast notifications (sonner) for every save, publish and delete

### Enable image uploads
Create a free Cloudinary account and put these in `server/.env`:
```
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```
Without them everything else works, and uploads show a clear "not set up" message.

## What's in phase 4 (engagement)
- **Contact form** (`/contact`) with a hidden honeypot field, Zod validation and a limit of 5 messages per hour per visitor. Messages land in `/admin/inbox` (unread badge, reply by email, mark read, delete).
- **Newsletter**: signup form on the home page and under every post, safe re-subscribe (no list probing), `/unsubscribe?token=` page, and `/admin/subscribers` with "copy all emails".
- **Comments** on posts: held as pending until you approve them in `/admin/comments`. Emails are never exposed publicly, bodies render as plain text, 5 comments per 10 minutes per visitor.
- **Likes**: one per visitor, tracked with a salted hash (no raw IPs stored). Toggle on and off.
- **Testimonials**: manage in `/admin/testimonials`; published ones appear on the home page.
- **Email alerts (optional)**: set `RESEND_API_KEY` and `NOTIFY_EMAIL` in `server/.env` to be emailed about new messages, comments and subscribers. Without them everything still works.
- `GET /api/stats` feeds the admin badges and overview.

Sending newsletters is not built in. Subscribers are stored so you can export them to a mailing tool, or we can add a send-to-all feature later.

## What's in phase 5 (polish and launch)
- **SEO:** per-page title, description, Open Graph, Twitter cards, canonical links and JSON-LD (Person, WebSite, BlogPosting). `/sitemap.xml` and `/rss.xml` from the API. Share-preview pages for link bots. `robots.txt`.
- **Command palette:** press Ctrl+K or Cmd+K anywhere to jump to pages, projects and posts, switch theme, copy your email or open your socials.
- **About page:** bio, skills, experience timeline, education and a resume download. Edit `client/src/lib/profile.ts`.
- **Now page:** what you're focused on. Same data file.
- **Performance:** admin and most pages load on demand, Markdown and syntax highlighting split into their own chunk, gzip on the API, Cloudinary images served resized in modern formats.
- **Deployment:** `DEPLOYMENT.md` (Atlas, Render, Vercel, cookies), `render.yaml`, `client/vercel.json`.

## Analytics dashboard (`/admin/analytics`)
- Private, cookie-free page-view tracking built into the site. No Google Analytics, no IP addresses stored. Rows delete themselves after about 13 months.
- Shows page views (with % change vs the previous period), visitors, last 24 hours, people active right now, a daily traffic chart, top pages, top posts and projects (with titles), referrers, devices and browsers. 7, 30 and 90 day ranges.
- A "visitor" is a salted hash that changes daily, so the same person counts once per day, and can't be followed across days.
- Not counted: bots, you while signed in, `/admin` pages, and visitors with Do Not Track on.
- Preview it with fake data: `npm --prefix server run seed:analytics`. Remove it: `npm --prefix server run seed:analytics -- clear`.

## Customise checklist
1. `client/src/lib/site.ts` (name, email, socials, URL)
2. `client/src/lib/profile.ts` (bio, skills, experience, now)
3. `client/public/resume.pdf` (replace the placeholder)
4. `client/index.html` (`<title>`)
5. `server/.env` and `client/.env` (copy from the `.example` files)

Then read `DEPLOYMENT.md` to put it online.
