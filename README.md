# BALAI Tech website

Company website for **BALAI Tech — your software house**. It shows the company description, the three
service lines (CAD/CAM/CAE Solutions, Finance: Forex & Agentic EAs, Software Development & AI),
projects filtered by service, clients, and a contact form that saves inquiries.

| Layer    | Stack                                                    |
|----------|----------------------------------------------------------|
| Frontend | React 18 + TypeScript, Vite                              |
| Backend  | Django 5.2 + Django REST Framework                       |
| Database | PostgreSQL 16                                            |
| Deploy   | Free: Cloudflare Pages + Render + Neon · [Vercel](docs/deploy-vercel.md) + Render + Neon · Self-hosted: Docker Compose |

All content (company text, services, projects, clients) lives in PostgreSQL and is edited in the
Django admin, so you never need to touch code to update the site.

## Project layout

```
balai-tech-web/
├── backend/                 Django API
│   ├── config/              settings, urls, wsgi
│   └── portfolio/           models, API views, admin, seed command, tests
├── frontend/                React + TypeScript site
│   ├── src/components/      Header, Hero, About, Services, Projects, Process, Clients, Contact, Footer
│   ├── src/theme.ts         light/dark theme hook (toggle in the header, saved per browser)
│   ├── public/_headers      Cloudflare Pages caching/security headers
│   └── vercel.json          Vercel caching/security headers
├── docs/deploy-vercel.md    Deploying the frontend to Vercel
├── docker-compose.yml       db + backend + frontend
└── render.yaml              Render Blueprint for the Django API
```

## Run with Docker (easiest)

```bash
docker compose up --build
```

- Site: http://localhost:8080
- Admin: http://localhost:8080/admin/

Create your admin login (first time only):

```bash
docker compose exec backend python manage.py createsuperuser
```

The backend runs migrations and loads the starter content on every start. The seed is safe to
re-run: it never touches the company profile once it exists, and updates the starter
services and projects by slug.

## Run locally for development

**1. PostgreSQL** — create a database:

```sql
CREATE USER balai WITH PASSWORD 'balai' CREATEDB;
CREATE DATABASE balai_tech OWNER balai;
```

**2. Backend** (Python 3.11+):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # loaded automatically; edit DATABASE_URL to match your Postgres
python manage.py migrate
python manage.py seed_portfolio
python manage.py createsuperuser
python manage.py runserver   # http://localhost:8000
```

Settings are read from environment variables, and from `backend/.env` if it exists (see
`.env.example`; the file is git-ignored). `DATABASE_URL` defaults to
`postgres://balai:balai@localhost:5432/balai_tech`. Put your own local credentials in `.env`
rather than changing the default in `settings.py`.

**3. Frontend** (Node 20+):

```bash
cd frontend
npm install
npm run dev                  # http://localhost:5173, /api is proxied to Django
```

## API

| Method | Endpoint                          | Description                                   |
|--------|-----------------------------------|-----------------------------------------------|
| GET    | `/api/company/`                   | Company name, tagline, description, mission   |
| GET    | `/api/services/`                  | Services with capabilities and project counts |
| GET    | `/api/projects/`                  | Public projects (`?service=<slug>`, `?featured=true`) |
| GET    | `/api/projects/<slug>/`           | One project                                   |
| GET    | `/api/clients/`                   | Clients marked public                         |
| POST   | `/api/inquiries/`                 | Contact form (rate-limited to 5/hour per IP, with a spam honeypot) |

Service slugs: `cad-cam-cae`, `finance-forex-eas`, `software-ai`.

## Editing content

Log in at `/admin/`:

- **Company profile** — description, tagline, mission, email, location. Add your email to show it
  in the contact section.
- **Services** — the three service lines, their capabilities list and optional note (the finance
  card carries a "no financial advice" note).
- **Projects** — set service, status (Completed / In progress / Concept), tech stack, year, link,
  and whether it's featured (amber top border) or public.
- **Clients** — only clients with *Is public* checked appear on the site. Add clients only once they
  agree to be listed. Link a project to a client to show "Client: …" on its card.
- **Inquiries** — messages from the contact form. Tick *Is handled* when you've replied.

The finance section starts with no projects and shows an invitation instead. It fills in
automatically once you add a project under that service.

## Tests

```bash
cd backend && python manage.py test portfolio
cd frontend && npm run typecheck
```

## Deploying (free): Cloudflare Pages + Render + Neon

| Part              | Host                         | Free-tier notes                                                    |
|-------------------|------------------------------|--------------------------------------------------------------------|
| Frontend (React)  | **Cloudflare Pages**         | Static site, global CDN, commercial use allowed                    |
| Backend (Django)  | **Render** free web service  | Sleeps after ~15 min idle; the next request waits up to ~1 min to wake |
| Database          | **Neon** free Postgres       | Suspends when idle and wakes automatically on the next query       |

```
Browser ──► https://balai-tech.pages.dev          (Cloudflare Pages: React build)
   │
   └─ /api/* ──► https://balai-tech-api.onrender.com  (Render: Django + Gunicorn, Docker)
                        │
                        └─► Neon Postgres (Singapore)
```

The frontend calls the API directly using `VITE_API_URL`, so the API allows the Pages origin through
CORS. The Django admin is served by Render at `https://<your-api>.onrender.com/admin/`.

Free-tier limits change from time to time, so check each provider's pricing page.

Prefer **Vercel** for the frontend? Follow steps 1–3 below for the database and API, then
[docs/deploy-vercel.md](docs/deploy-vercel.md) instead of step 4.

### Before you start

- Accounts on [GitHub](https://github.com), [Neon](https://neon.tech), [Render](https://render.com)
  and [Cloudflare](https://dash.cloudflare.com). Sign in to Render and Cloudflare with GitHub to make
  connecting the repo easy.
- The code pushed to the **`main`** branch on GitHub. `render.yaml` deploys from `main`, and Cloudflare
  Pages will use it as its production branch too.

```bash
git checkout main && git merge dev && git push origin main
```

The service names below (`balai-tech-api`, `balai-tech`) give you the URLs
`balai-tech-api.onrender.com` and `balai-tech.pages.dev`. If a name is taken, the host assigns a
different URL. Use whatever URLs you actually get in every later step.

### Step 1: Database on Neon

1. In Neon, **Create project**: name `balai-tech`, Postgres 16 or newer, region **AWS Asia Pacific
   (Singapore)**.
2. Rename the default database to `balai_tech`, or create one with that name (optional; any name works).
3. Open **Connect**, select the database, **turn off "Connection pooling"**, and copy the connection
   string. It looks like:

   ```
   postgresql://USER:PASSWORD@ep-xxxx-xxxx.ap-southeast-1.aws.neon.tech/balai_tech?sslmode=require
   ```

   Use the direct (unpooled) string. Django keeps its own persistent connections, and the API runs
   as a single small server, so it doesn't need Neon's pooler.

Keep this string private: it contains the database password.

### Step 2: API on Render

1. In Render: **New → Blueprint**, then pick the `balai-tech` GitHub repo. Render reads `render.yaml`.
2. Render asks for the values marked `sync: false`:

   | Variable               | Value                                                                    |
   |------------------------|--------------------------------------------------------------------------|
   | `DATABASE_URL`         | The Neon connection string from step 1                                   |
   | `CORS_ALLOWED_ORIGINS` | `https://balai-tech.pages.dev` (your Pages URL; fix it later if it differs) |
   | `CSRF_TRUSTED_ORIGINS` | `https://balai-tech-api.onrender.com,https://balai-tech.pages.dev`       |

   `DJANGO_SECRET_KEY` is generated automatically, and `DJANGO_DEBUG` is set to `false`. Render's
   own hostname is added to `ALLOWED_HOSTS` by `settings.py`, using `RENDER_EXTERNAL_HOSTNAME`.
3. **Apply**. The first build takes a few minutes. When the container starts, it runs `migrate` and
   `seed_portfolio`, then Gunicorn.
4. Check it works:
   - `https://balai-tech-api.onrender.com/healthz/` → `{"status": "ok"}`
   - `https://balai-tech-api.onrender.com/api/company/` → company JSON from the seed

### Step 3: Create the admin user (from your computer)

Render's free plan has no shell, so run `createsuperuser` locally against the Neon database
(inside `backend/` with the virtualenv active):

```powershell
# Windows PowerShell
$env:DATABASE_URL = "postgresql://USER:PASSWORD@ep-xxxx.ap-southeast-1.aws.neon.tech/balai_tech?sslmode=require"
python manage.py createsuperuser
Remove-Item Env:DATABASE_URL
```

```bash
# macOS / Linux / Git Bash
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx.ap-southeast-1.aws.neon.tech/balai_tech?sslmode=require" \
  python manage.py createsuperuser
```

A real environment variable takes priority over `backend/.env`, so this targets Neon, not your
local database. Then log in at `https://balai-tech-api.onrender.com/admin/`.

### Step 4: Frontend on Cloudflare Pages

1. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, then pick the repo.
2. Build settings:

   | Setting                | Value                                          |
   |------------------------|------------------------------------------------|
   | Project name           | `balai-tech`                                   |
   | Production branch      | `main`                                         |
   | Framework preset       | `None` (or `React (Vite)`)                     |
   | Root directory         | `frontend`                                     |
   | Build command          | `npm run build`                                |
   | Build output directory | `dist`                                         |
   | Environment variable   | `VITE_API_URL` = `https://balai-tech-api.onrender.com` (no trailing slash) |

   Node 20 is pinned by `frontend/.node-version`.
3. **Save and Deploy**. Pages serves `index.html` for any unknown path, which is what the single-page
   app needs, and applies the cache headers in `frontend/public/_headers`.

`VITE_API_URL` is built into the JavaScript bundle at build time. If you change it, open
**Deployments** and **Retry deployment** so the site rebuilds.

### Step 5: Connect the two

If the Pages URL you got isn't `https://balai-tech.pages.dev`, update both variables on Render
(**balai-tech-api → Environment**). Saving redeploys the service.

- `CORS_ALLOWED_ORIGINS` = `https://<your-project>.pages.dev`
- `CSRF_TRUSTED_ORIGINS` = `https://<your-api>.onrender.com,https://<your-project>.pages.dev`

Origins must match exactly: include `https://` and leave off the trailing slash.

### Step 6: Smoke test

- [ ] The site loads, with services, projects and clients showing (the first visit may take up to ~1 min while Render wakes)
- [ ] The contact form submits, and the message appears under **Inquiries** in the admin
- [ ] Admin login works, and edits to content show up on the site after a refresh
- [ ] The browser console shows no CORS errors

### Updating the site

Push to `main`. Cloudflare Pages rebuilds the frontend. Render rebuilds the API when anything under
`backend/` or `render.yaml` changes, and new migrations apply automatically when it starts. Other
branches get Pages preview URLs; Render only deploys `main`.

### Custom domain (optional)

- **Frontend:** in Pages, go to **Custom domains → Set up a domain** (for example `balaitech.com`).
- **API:** in Render, go to **Settings → Custom Domains** (for example `api.balaitech.com`), then add it to
  `DJANGO_ALLOWED_HOSTS` (for example `localhost,api.balaitech.com`).
- Update `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` and the Pages `VITE_API_URL` to the new
  domains, then retry the Pages deployment.

### Things to know about the free tier

- **Cold starts.** After ~15 minutes without traffic, Render stops the API. The next request starts
  it again (about 30–60 s, which includes migrate and seed), and Neon may need a moment to wake too. The
  page shows its loading state until then. Move the API to a paid Render instance to remove this.
- **Rate limit.** The contact form limit (5/hour per IP) is counted in memory, so it resets whenever
  the service sleeps or redeploys, and each of the 2 Gunicorn workers counts separately. That's fine
  for a demo.
- **No shell or one-off jobs** on Render's free plan. Run management commands locally against Neon,
  as in step 3.
- **Backups.** Neon's free plan keeps a short restore window. Take your own dump from time to time:
  `pg_dump "<neon connection string>" > balai_tech_backup.sql`.

### Troubleshooting

| Symptom                                       | Fix                                                                 |
|-----------------------------------------------|---------------------------------------------------------------------|
| API returns **Bad Request (400)**             | The hostname isn't in `ALLOWED_HOSTS`. Add custom domains to `DJANGO_ALLOWED_HOSTS` |
| Browser console: **CORS** error               | `CORS_ALLOWED_ORIGINS` must exactly equal the Pages URL (https, no trailing slash) |
| Admin login: **CSRF verification failed**     | Add the API URL to `CSRF_TRUSTED_ORIGINS`                           |
| Site calls `/api/...` on pages.dev and gets HTML | `VITE_API_URL` wasn't set at build time. Set it and retry the deployment |
| Render deploy fails at `migrate`              | Check `DATABASE_URL`: it needs the unpooled Neon string ending in `?sslmode=require` |
| First load is slow, or the content errors once | Cold start. Refresh after a minute                               |

## Self-hosting with Docker Compose

`docker compose up --build` (see above) also works on any VPS. Before going live that way, set
`DJANGO_SECRET_KEY` to a long random value, keep `DJANGO_DEBUG=false`, add your domain to
`DJANGO_ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS`, change the Postgres password in
`docker-compose.yml`, put HTTPS in front (for example Caddy), and schedule database backups.
