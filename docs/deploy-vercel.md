# Deploying the frontend to Vercel

Vercel hosts the **React frontend** only. The site loads all of its content (company text, services,
projects, clients) and sends the contact form through the Django API, so the API still has to run
somewhere. This guide keeps the API on **Render** and the database on **Neon**, the same as the
main [Cloudflare Pages guide](../README.md#deploying-free-cloudflare-pages--render--neon), and swaps
Cloudflare Pages for Vercel.

| Part              | Host                         | Notes                                                    |
|-------------------|------------------------------|----------------------------------------------------------|
| Frontend (React)  | **Vercel** (Hobby, free)     | Static Vite build on Vercel's CDN                        |
| Backend (Django)  | **Render** free web service  | Sleeps after ~15 min idle, takes up to ~1 min to wake    |
| Database          | **Neon** free Postgres       | Suspends when idle, wakes on the next query              |

```
Browser ──► https://balai-tech.vercel.app          (Vercel: React build)
   │
   └─ /api/* ──► https://balai-tech-api.onrender.com  (Render: Django + Gunicorn)
                        │
                        └─► Neon Postgres
```

> **Commercial use:** Vercel's free Hobby plan is for personal, non-commercial projects. A company
> website counts as commercial use, so plan on Vercel **Pro** for production, or use Cloudflare Pages,
> which allows commercial use on its free plan. Check Vercel's current terms and pricing before you
> launch.

## Can the site run with no backend at all?

Not as it is built today. Without the API, the page shows "We couldn't load the site". You have three
options:

1. **Vercel + Render + Neon (this guide).** You keep the Django admin for editing content and the
   contact form inbox. This is the recommended setup.
2. **Django on Vercel's Python runtime.** Vercel can run Django as serverless functions, but this
   project is not set up for it. You would have to run migrations and the seed by hand, serve the
   admin's static files separately, and put up with cold starts. It isn't covered here.
3. **A fully static site.** Bake the content into the frontend as JSON files and send the contact form
   through a form service. You lose the admin: every content change becomes a code change. This
   needs code changes in `frontend/src/api.ts` and `Contact.tsx`.

## Before you start

- The code is on the **`main`** branch on GitHub.
- You have a [Vercel](https://vercel.com) account. Signing up with GitHub makes importing the repo
  easier.
- The API is already running. Follow **Steps 1–3** of the main guide (Neon database, Render API,
  admin user) first. For now, leave `CORS_ALLOWED_ORIGINS` set to whatever you entered. Step 3 below
  updates it.

Check that the API answers before you continue:
`https://balai-tech-api.onrender.com/api/company/` should return the company JSON.

## Step 1: Import the project

1. In Vercel, click **Add New… → Project**, then import the `balai-tech` repository.
2. Configure the project:

   | Setting            | Value                                                       |
   |--------------------|-------------------------------------------------------------|
   | Project name       | `balai-tech` (gives `balai-tech.vercel.app` if it's free)   |
   | Framework preset   | `Vite` (detected automatically)                             |
   | Root directory     | `frontend`, chosen with **Edit**. This is important.        |
   | Build command      | `npm run build` (the default)                               |
   | Output directory   | `dist` (the default)                                        |
   | Install command    | `npm install` (the default)                                 |

3. Under **Environment Variables**, add:

   | Key            | Value                                  | Environments          |
   |----------------|----------------------------------------|-----------------------|
   | `VITE_API_URL` | `https://balai-tech-api.onrender.com`  | Production, Preview   |

   Use your real Render URL, with `https://` and **without** a trailing slash.

4. Click **Deploy**.

`frontend/vercel.json` sets long-lived caching for the hashed files in `/assets` and the same security
headers that `public/_headers` sets on Cloudflare. Vercel ignores `_headers`.

**Node version:** Vercel does not read `frontend/.node-version`. Under **Settings → Build and
Deployment → Node.js Version**, choose a current LTS version (20.x or newer).

## Step 2: Note your URLs

After the first deployment, Vercel shows:

- **Production URL:** `https://balai-tech.vercel.app`, or another name if that one was taken.
- **Preview URLs:** every other branch and pull request gets its own URL, for example
  `https://balai-tech-git-dev-<your-team>.vercel.app`.

The site will load but show an error until the API trusts these URLs (Step 3).

## Step 3: Allow the Vercel URL on the API

In Render, open **balai-tech-api → Environment** and set:

| Variable                       | Value                                                                  |
|--------------------------------|------------------------------------------------------------------------|
| `CORS_ALLOWED_ORIGINS`         | `https://balai-tech.vercel.app`                                        |
| `CSRF_TRUSTED_ORIGINS`         | `https://balai-tech-api.onrender.com,https://balai-tech.vercel.app`   |
| `CORS_ALLOWED_ORIGIN_REGEXES`  | *(optional, for previews)* `^https://balai-tech-[a-z0-9-]+\.vercel\.app$` |

- Origins must match exactly: `https://`, no trailing slash. To keep a Cloudflare Pages deployment
  working too, list both, separated by commas.
- `CORS_ALLOWED_ORIGIN_REGEXES` lets preview deployments call the API. Without it, previews show the
  error state. The pattern also matches anyone else's Vercel project whose name starts with
  `balai-tech-`. That's acceptable here because the API is read-only apart from the rate-limited
  contact form, and it uses no cookies. Leave this variable out if you don't need previews.

Saving redeploys the API. Then reload the Vercel site.

## Step 4: Smoke test

- [ ] The site loads, with services and projects showing. The first visit may take up to ~1 min while
      Render wakes up.
- [ ] The light/dark toggle works and remembers your choice after a reload.
- [ ] The contact form submits, and the message appears under **Inquiries** in the admin
      (`https://balai-tech-api.onrender.com/admin/`).
- [ ] The browser console shows no CORS errors.

## Updating the site

Push to `main` and Vercel rebuilds production. Other branches get preview deployments. Render rebuilds
the API only when `backend/` or `render.yaml` changes.

`VITE_API_URL` is baked into the JavaScript bundle at build time. If you change it, redeploy from
**Deployments → ⋯ → Redeploy**.

## Custom domain (optional)

1. In Vercel, add your domain (for example `balaitech.com`) under **Settings → Domains** and follow the
   DNS instructions.
2. Add the new origin to `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` on Render.
3. If you also give the API a custom domain (for example `api.balaitech.com`), add it to
   `DJANGO_ALLOWED_HOSTS` on Render, update `VITE_API_URL` in Vercel, and redeploy.

## Alternative: proxy `/api` through Vercel

Instead of the browser calling Render directly, Vercel can forward `/api/*` to Render. The browser then
only ever talks to your Vercel domain, so you don't need CORS settings or `VITE_API_URL`.

Add a `rewrites` block to `frontend/vercel.json`, using your real Render URL:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://balai-tech-api.onrender.com/api/$1" }
  ],
  "headers": [ "…keep the existing headers…" ]
}
```

Then **remove** `VITE_API_URL` from Vercel's environment variables and redeploy.

Trade-offs:

- The Render URL now lives in the repo, so changing it means a commit.
- Vercel limits how long it waits for a proxied response. When Render is waking from sleep, the first
  request can fail with a 504. A refresh fixes it, and the direct setup above doesn't have this problem.
- The Django admin is still at the Render URL. Only `/api` is proxied.

Check `https://<your-site>.vercel.app/api/company/` after deploying. It should return JSON, not the
page's HTML.

## Troubleshooting

| Symptom                                                    | Fix                                                                         |
|------------------------------------------------------------|-----------------------------------------------------------------------------|
| Build fails: `package.json` not found, or no `dist` folder | **Root Directory** isn't `frontend`. Set it in **Settings → Build and Deployment** |
| Site calls `/api/...` on vercel.app and gets HTML or 404   | `VITE_API_URL` wasn't set at build time. Add it and redeploy                |
| Browser console: **CORS** error                            | `CORS_ALLOWED_ORIGINS` must exactly match the Vercel URL (https, no trailing slash) |
| Production works, previews show the error state            | Set `CORS_ALLOWED_ORIGIN_REGEXES` on Render (Step 3)                        |
| Contact form: "Too many messages"                          | The rate limit is 5 per hour per IP. Wait, or test from another network     |
| First load is slow or shows the error once                 | Render cold start. Refresh after a minute                                   |
