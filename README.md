# BALAI Tech website

Company website for **BALAI Tech — your software house**. It shows the company description, the three
service lines (CAD/CAM/CAE Solutions, Finance: Forex & Agentic EAs, Software Development & AI),
projects filtered by service, clients, and a contact form that saves inquiries.

| Layer    | Stack                                                    |
|----------|----------------------------------------------------------|
| Frontend | React 18 + TypeScript, Vite                              |
| Backend  | Django 5.2 + Django REST Framework                       |
| Database | PostgreSQL 16                                            |
| Deploy   | Docker Compose (Postgres, Gunicorn, Nginx)               |

All content (company text, services, projects, clients) lives in PostgreSQL and is edited in the
Django admin, so you never need to touch code to update the site.

## Project layout

```
balai-tech-web/
├── backend/                 Django API
│   ├── config/              settings, urls, wsgi
│   └── portfolio/           models, API views, admin, seed command, tests
├── frontend/                React + TypeScript site
│   └── src/components/      Header, Hero, About, Services, Projects, Clients, Contact, Footer
└── docker-compose.yml       db + backend + frontend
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
cp .env.example .env        # then export the values, or set them in your shell
python manage.py migrate
python manage.py seed_portfolio
python manage.py createsuperuser
python manage.py runserver   # http://localhost:8000
```

Settings are read from environment variables (see `.env.example`). `DATABASE_URL` defaults to
`postgres://balai:balai@localhost:5432/balai_tech`.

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

## Deploying

Before going live, set `DJANGO_SECRET_KEY` to a long random value, `DJANGO_DEBUG=false`, and add your
domain to `DJANGO_ALLOWED_HOSTS` and `CSRF_TRUSTED_ORIGINS`. Serve the site over HTTPS.
