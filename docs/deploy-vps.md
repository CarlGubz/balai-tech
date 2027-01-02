# Deploying to a VPS (Ubuntu 26.04 LTS)

This guide puts the whole site (React frontend, Django API, PostgreSQL) on one server with HTTPS,
backups and a firewall.

```
Browser ──► https://example.com
               │  ports 80/443
               ▼
            Caddy (on the server: HTTPS certificates, www redirect)
               │  127.0.0.1:8080
               ▼
  ┌──────── Docker Compose ─────────────────────────────┐
  │ frontend (nginx)  ── /api /admin /static ──► backend │
  │   React build                                (Django)│
  │                                                 │    │
  │                                           db (Postgres)
  └──────────────────────────────────────────────────────┘
```

Site and API share one domain, so you don't need `VITE_API_URL` or any CORS settings.

Replace these placeholders everywhere:

| Placeholder   | Meaning                                     |
|---------------|---------------------------------------------|
| `example.com` | Your domain                                 |
| `SERVER_IP`   | The VPS's public IPv4 address               |
| `deploy`      | The Linux user you'll create (keep or rename) |

Each command block says where to run it: **your PC** (PowerShell) or **the server** (SSH).

## Overview

1. [Prepare the code](#step-1-prepare-the-code-your-pc)
2. [Get a server and point the domain at it](#step-2-get-the-server-and-domain)
3. [Secure the server](#step-3-secure-the-server)
4. [Install Docker and Caddy](#step-4-install-docker-and-caddy)
5. [Get the code and set the secrets](#step-5-get-the-code-and-set-the-secrets)
6. [Start the app and load content](#step-6-start-the-app)
7. [Turn on HTTPS](#step-7-turn-on-https)
8. [Smoke test](#step-8-smoke-test)
9. [Set up backups](#step-9-set-up-backups)

After that: [updating](#updating-the-site), [maintenance](#maintenance) and
[troubleshooting](#troubleshooting).

## Step 1: Prepare the code (your PC)

### Add a production Compose file

Don't run the existing `docker-compose.yml` on the server. It is meant for local use:

- It publishes port 8080 to the whole internet. Docker bypasses `ufw` for published ports, so the
  firewall would not block it.
- The database password is `balai`, and the secret key falls back to `change-me`.
- It only accepts `localhost` as a hostname, so your domain would return **400 Bad Request**.
- It doesn't pass the email settings to Django, so inquiry alerts would never be sent.
- Containers don't come back after a reboot.
- The backend runs `seed_portfolio` on every start. That **resets the starter services and projects**
  to the text in the code, undoing edits made in the admin.

Create `docker-compose.prod.yml` in the project root:

```yaml
name: balai-tech

x-logging: &logging
  driver: json-file
  options:
    max-size: "10m"
    max-file: "3"

services:
  db:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: balai_tech
      POSTGRES_USER: balai
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?set it in .env}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U balai -d balai_tech"]
      interval: 5s
      retries: 10
    logging: *logging

  backend:
    build: ./backend
    restart: unless-stopped
    # Same as the Dockerfile, minus seed_portfolio, which would overwrite
    # service and project edits made in the admin on every restart.
    command: >
      sh -c "python manage.py migrate --noinput &&
      exec gunicorn config.wsgi:application --bind 0.0.0.0:8000 --workers $${WEB_CONCURRENCY:-3} --timeout 60"
    environment:
      DATABASE_URL: postgres://balai:${POSTGRES_PASSWORD}@db:5432/balai_tech
      DJANGO_SECRET_KEY: ${DJANGO_SECRET_KEY:?set it in .env}
      DJANGO_DEBUG: "false"
      DJANGO_ALLOWED_HOSTS: ${DOMAIN:?set it in .env},localhost
      CSRF_TRUSTED_ORIGINS: https://${DOMAIN}
      WEB_CONCURRENCY: ${WEB_CONCURRENCY:-2}
      EMAIL_HOST: ${EMAIL_HOST:-smtp.gmail.com}
      EMAIL_PORT: ${EMAIL_PORT:-587}
      EMAIL_HOST_USER: ${EMAIL_HOST_USER:-}
      EMAIL_HOST_PASSWORD: ${EMAIL_HOST_PASSWORD:-}
      INQUIRY_NOTIFY_EMAIL: ${INQUIRY_NOTIFY_EMAIL:-}
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/healthz/', timeout=3)"]
      interval: 10s
      timeout: 5s
      retries: 6
      start_period: 30s
    logging: *logging

  frontend:
    build: ./frontend
    restart: unless-stopped
    ports:
      # 127.0.0.1 keeps this port private. Docker bypasses ufw for published ports.
      - "127.0.0.1:8080:80"
    depends_on:
      backend:
        condition: service_healthy
        # Restart nginx when the backend container is replaced, or it keeps the old IP.
        restart: true
    logging: *logging

volumes:
  pgdata:
```

### Get everything onto `main`

At the time of writing, `main` on GitHub only has the README. The app is on `dev-trial-deploy`. Commit
the new file there, then bring `main` up to date:

```powershell
# Your PC, in the project folder
git add docker-compose.prod.yml
git commit -m "Add production compose file"
git push
git checkout main
git pull
git merge dev-trial-deploy
git push origin main
```

If you already connected this repo to Render, Cloudflare Pages or Vercel, pushing to `main` also
triggers a deployment there.

## Step 2: Get the server and domain

### Server

| Setting  | Recommendation                                                           |
|----------|--------------------------------------------------------------------------|
| OS image | Ubuntu Server 26.04 LTS, 64-bit                                          |
| RAM      | 2 GB or more. Ubuntu 26.04 asks for at least 1.5 GB, before your app runs |
| CPU      | 1–2 vCPU                                                                 |
| Disk     | 25 GB or more (Docker images and backups add up)                         |
| Region   | Singapore, or whichever is closest to your visitors                      |

Before paying, check whether the provider **blocks outgoing SMTP**. The contact form's email alerts use
port 587. DigitalOcean, for example, blocks 25, 465 and 587 by default, while Vultr only blocks 25.
Inquiries are still saved in the admin if email is blocked.

### SSH key

If you don't have a key yet, make one and give the **public** part (`.pub`) to the provider when
creating the server:

```powershell
# Your PC
ssh-keygen -t ed25519
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub
```

### DNS

At your domain registrar, add:

| Type | Name  | Value       |
|------|-------|-------------|
| A    | `@`   | `SERVER_IP` |
| A    | `www` | `SERVER_IP` |

- Delete any old `A` or `AAAA` records for these names. A leftover `AAAA` record pointing elsewhere can
  make the HTTPS certificate fail.
- If your DNS is on Cloudflare, set both records to **DNS only** (grey cloud) for this setup.

DNS can take a while to update. Check from your PC that both return `SERVER_IP`:

```powershell
Resolve-DnsName example.com -Type A
Resolve-DnsName www.example.com -Type A
```

## Step 3: Secure the server

### Log in and update

```bash
# Your PC
ssh root@SERVER_IP
```

Some providers give you a user such as `ubuntu` instead of `root`. In that case log in as that user
and run `sudo -i` first.

```bash
# The server, as root
apt update && apt upgrade -y
timedatectl set-timezone Asia/Manila
reboot
```

### Create a user

Log in again after the reboot:

```bash
# The server, as root
adduser deploy
usermod -aG sudo deploy
mkdir -p /home/deploy/.ssh
cp ~/.ssh/authorized_keys /home/deploy/.ssh/
chown -R deploy:deploy /home/deploy/.ssh
chmod 700 /home/deploy/.ssh
chmod 600 /home/deploy/.ssh/authorized_keys
```

If you ran `sudo -i` from another user, copy that user's file instead, for example
`/home/ubuntu/.ssh/authorized_keys`.

**Keep this window open.** In a second terminal, check that the new user works:

```bash
# Your PC
ssh deploy@SERVER_IP
sudo whoami     # should print: root
```

Don't continue until this works. Use the `deploy` user for the rest of the guide.

### Turn off password and root logins

```bash
# The server
sudo tee /etc/ssh/sshd_config.d/00-hardening.conf >/dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
EOF
sudo sshd -t && sudo systemctl restart ssh
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication)'
```

Both lines should end in `no`. The `00-` in the filename matters: SSH uses the first value it finds,
and some cloud images ship a `50-cloud-init.conf` that turns passwords back on.

Open another new terminal and confirm `ssh deploy@SERVER_IP` still works before closing the others. If
you do lock yourself out, use the web console in the provider's dashboard.

### Firewall

Allow SSH **before** enabling the firewall:

```bash
# The server
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp
sudo ufw enable
sudo ufw status
```

If the provider has its own firewall or "security group", open TCP 22, 80 and 443 there too (and UDP
443 for HTTP/3).

### Automatic security updates

```bash
# The server
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades    # choose Yes
```

### Swap (for servers with 2 GB RAM or less)

Building the frontend uses a lot of memory for a short time. Swap keeps the build from being killed:

```bash
# The server
swapon --show        # if this prints something, you already have swap: skip the rest
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## Step 4: Install Docker and Caddy

### Docker

These are the commands from [Docker's official guide](https://docs.docker.com/engine/install/ubuntu/),
which supports 26.04:

```bash
# The server
sudo apt update
sudo apt install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker deploy
```

Log out and back in so the group change applies, then check:

```bash
# The server
docker run --rm hello-world
docker compose version
```

Anyone in the `docker` group effectively has root access, so only add users you trust.

### Caddy

Caddy gets and renews the HTTPS certificate by itself. These commands are from
[Caddy's install page](https://caddyserver.com/docs/install):

```bash
# The server
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg
sudo chmod o+r /etc/apt/sources.list.d/caddy-stable.list
sudo apt update
sudo apt install -y caddy
```

`http://SERVER_IP` should now show Caddy's welcome page. If it doesn't, check both firewalls.

## Step 5: Get the code and set the secrets

### Clone the repo

**If the repo is public:**

```bash
# The server
cd ~ && git clone https://github.com/CarlGubz/balai-tech.git
```

**If it is private**, give the server its own read-only key:

```bash
# The server
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519 -N ""
cat ~/.ssh/id_ed25519.pub
```

On GitHub, open the repo's **Settings → Deploy keys → Add deploy key**, paste the line, and leave
"Allow write access" off. Then:

```bash
# The server
cd ~ && git clone git@github.com:CarlGubz/balai-tech.git
```

### Create `.env`

This generates random secrets for you. Change `example.com` on the first line before running it:

```bash
# The server
cd ~/balai-tech
DOMAIN=example.com
cat > .env <<EOF
COMPOSE_FILE=docker-compose.prod.yml
DOMAIN=$DOMAIN
POSTGRES_PASSWORD=$(openssl rand -hex 24)
DJANGO_SECRET_KEY=$(openssl rand -hex 50)
WEB_CONCURRENCY=2

# Email alerts for new inquiries (optional)
EMAIL_HOST_USER=
EMAIL_HOST_PASSWORD=
INQUIRY_NOTIFY_EMAIL=
EOF
chmod 600 .env
```

| Variable               | Notes                                                                                |
|------------------------|--------------------------------------------------------------------------------------|
| `COMPOSE_FILE`         | Makes every `docker compose` command in this folder use the production file          |
| `DOMAIN`               | Just the name: no `https://`, no `www`, no slash                                     |
| `POSTGRES_PASSWORD`    | Only used when the database is first created. [Changing it later](#change-the-database-password) takes an extra step |
| `DJANGO_SECRET_KEY`    | Changing it logs everyone out of the admin                                           |
| `EMAIL_HOST_USER`      | The Gmail address that sends the alerts                                              |
| `EMAIL_HOST_PASSWORD`  | A [Gmail app password](https://myaccount.google.com/apppasswords), without spaces    |
| `INQUIRY_NOTIFY_EMAIL` | Where alerts should arrive                                                           |

Edit it with `nano .env`. Keep a copy of the file in your password manager, and never commit it (it is
already git-ignored). If you write your own passwords, avoid `$`, `@`, `/`, `:` and `#`, which have
special meaning in this file or in the database URL.

## Step 6: Start the app

```bash
# The server
cd ~/balai-tech
docker compose up -d --build
docker compose ps
```

All three services should be running, with `db` and `backend` marked **healthy**. Migrations run
automatically. If not, see `docker compose logs backend`.

Now load the content. **Choose A or B, not both.**

### A. New site: load the starter content

```bash
# The server
docker compose exec backend python manage.py seed_portfolio
docker compose exec backend python manage.py createsuperuser
```

Run `seed_portfolio` **only this once**. Running it again resets the starter services and projects to
the text in the code.

### B. Moving from Neon: bring your existing content

This copies all content, inquiries and admin logins. Export from your PC, inside `backend/` with the
virtualenv active:

```powershell
# Your PC
$env:DATABASE_URL = "postgresql://USER:PASSWORD@ep-xxxx.ap-southeast-1.aws.neon.tech/balai_tech?sslmode=require"
python -X utf8 manage.py dumpdata portfolio auth.user --indent 2 -o data.json
Remove-Item Env:DATABASE_URL
scp data.json deploy@SERVER_IP:~/
Remove-Item data.json
```

`-X utf8` matters on Windows. Without it, curly quotes and accents can break the import.

```bash
# The server
cd ~/balai-tech
docker compose exec -T backend python manage.py loaddata --format=json - < ~/data.json
rm ~/data.json
```

Use this only on a database that hasn't been seeded. The file contains customer messages and password
hashes, which is why both copies are deleted.

### Check it locally

```bash
# The server
curl -H "Host: example.com" http://127.0.0.1:8080/api/company/
```

You should see the company details as JSON.

## Step 7: Turn on HTTPS

DNS must already point to the server (step 2). Open the config with
`sudo nano /etc/caddy/Caddyfile` and replace everything with:

```caddyfile
example.com {
	encode zstd gzip

	header {
		Strict-Transport-Security "max-age=31536000"
		X-Content-Type-Options "nosniff"
		Referrer-Policy "strict-origin-when-cross-origin"
	}

	# Vite puts content-hashed files in /assets, so they can be cached forever.
	@assets path /assets/*
	header @assets Cache-Control "public, max-age=31536000, immutable"

	reverse_proxy 127.0.0.1:8080
}

www.example.com {
	redir https://example.com{uri} permanent
}
```

`Strict-Transport-Security` tells browsers to use only HTTPS for this domain for a year. Leave that line
out if you might go back to plain HTTP.

```bash
# The server
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
sudo journalctl -u caddy -f      # watch for "certificate obtained successfully", then Ctrl+C
```

Open `https://example.com`.

## Step 8: Smoke test

- [ ] `https://example.com` loads with services and projects, and a valid padlock
- [ ] `http://example.com` and `https://www.example.com` both redirect to `https://example.com`
- [ ] `https://example.com/api/company/` returns JSON
- [ ] `https://example.com/admin/` has its styling, and you can log in
- [ ] An edit in the admin shows up on the site after a refresh
- [ ] The contact form submits, and the message appears under **Inquiries**
- [ ] `http://SERVER_IP:8080` does **not** load from your PC
- [ ] The site comes back by itself after `sudo reboot`

If you set up email, test it:

```bash
# The server
nc -zv smtp.gmail.com 587      # is the port open?
docker compose exec backend python manage.py sendtestemail you@example.com
```

If `nc` times out, the provider is blocking SMTP. Ask them to open port 587. Otherwise you need a mail
service that works on a port they allow. The app always uses STARTTLS and sends from
`EMAIL_HOST_USER`, so port 465, or a service whose username isn't an email address, would need a small
change in `backend/config/settings.py`.

Once everything passes, shut down any old Render, Neon, Cloudflare Pages or Vercel deployment. Keep the
Neon database until you have a working backup from the next step.

## Step 9: Set up backups

All your content and inquiries live in one Docker volume, so don't skip this.

### Nightly backup

```bash
# The server
cat > ~/backup.sh <<'EOF'
#!/usr/bin/env bash
# Dump the database to ~/backups and keep 14 days of copies.
set -euo pipefail
umask 077
mkdir -p "$HOME/backups"
cd "$HOME/balai-tech"
file="$HOME/backups/balai_tech_$(date +%F_%H%M%S).dump"
docker compose exec -T db pg_dump -U balai -d balai_tech -Fc > "$file.tmp"
mv "$file.tmp" "$file"
find "$HOME/backups" -name '*.dump' -mtime +14 -delete
echo "Saved $file"
EOF
chmod +x ~/backup.sh
~/backup.sh
```

Schedule it for 2:30 every morning. Run `crontab -e` and add:

```
30 2 * * * $HOME/backup.sh >> $HOME/backup.log 2>&1
```

### Keep copies off the server

A backup on the same server is lost along with it. Do at least one of these:

- Download the backups regularly: `scp -r deploy@SERVER_IP:backups .` (from your PC).
- Turn on the provider's automatic snapshots.
- Copy `~/backups` to cloud storage with a tool such as `rclone`.

### Restore

This **replaces the current data** with the backup:

```bash
# The server
cd ~/balai-tech
docker compose stop backend
docker compose exec -T db pg_restore -U balai -d balai_tech --clean --if-exists --no-owner < ~/backups/FILENAME.dump
docker compose up -d
docker compose restart frontend
```

Practise without touching live data by restoring into a temporary database:

```bash
# The server
docker compose exec -T db createdb -U balai restore_test
docker compose exec -T db pg_restore -U balai -d restore_test --no-owner < ~/backups/FILENAME.dump
docker compose exec -T db psql -U balai -d restore_test -c "select title from portfolio_project"
docker compose exec -T db dropdb -U balai restore_test
```

## Updating the site

Content changes are made in `/admin/` and need no deployment. For code changes, push to `main`, then:

```bash
# The server
cd ~/balai-tech
~/backup.sh
git pull --ff-only
docker compose up -d --build
docker compose ps
docker image prune -f
```

The new version is built while the old one keeps running, followed by a short interruption during the
switch. If the build fails, the old version stays up.

### Roll back

```bash
# The server
git log --oneline -5
git checkout COMMIT_ID
docker compose up -d --build
```

Return to normal later with `git checkout main`. Rolling back the code doesn't undo database
migrations. If the bad update changed the database, restore the backup you took before it.

## Maintenance

**Monthly:**

```bash
# The server
sudo apt update && sudo apt upgrade -y        # includes Docker and Caddy
cd ~/balai-tech
docker compose build --pull                   # newer base images
docker compose pull db                        # latest Postgres 16.x
docker compose up -d
df -h /                                       # free disk space
ls -lh ~/backups | tail -3                    # are backups recent?
[ -f /var/run/reboot-required ] && echo "Reboot needed: sudo reboot"
```

**Uptime alerts:** point a monitoring service such as UptimeRobot at
`https://example.com/api/company/`, which checks the whole chain including the database. Don't use
`/healthz/`. It isn't routed through nginx, so that address returns the home page even when Django is
down.

**Useful commands** (in `~/balai-tech`):

| Task                     | Command                                                         |
|--------------------------|-----------------------------------------------------------------|
| Status                   | `docker compose ps`                                             |
| API logs                 | `docker compose logs -f --tail 100 backend`                     |
| Caddy logs               | `sudo journalctl -u caddy -n 100`                               |
| Apply changes to `.env`  | `docker compose up -d`                                          |
| Reset an admin password  | `docker compose exec backend python manage.py changepassword USERNAME` |
| Database shell           | `docker compose exec db psql -U balai -d balai_tech`            |
| Memory and CPU           | `docker stats --no-stream`                                      |

**Careful with these:**

- `docker compose down -v` **deletes the database**. Plain `docker compose down` is safe.
- Don't change `postgres:16-alpine` to a newer major version. Postgres 17 can't read a Postgres 16
  volume. Dump, recreate and restore instead.

### Change the database password

Editing `.env` alone breaks the connection, because Postgres keeps the original password. Change both:

```bash
# The server
cd ~/balai-tech
NEW=$(openssl rand -hex 24)
docker compose exec -T db psql -U balai -d balai_tech -c "ALTER USER balai PASSWORD '$NEW'"
sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$NEW/" .env
docker compose up -d
```

## Troubleshooting

| Symptom                                         | Fix                                                                                  |
|-------------------------------------------------|--------------------------------------------------------------------------------------|
| Browser can't connect at all                    | Check DNS, `sudo ufw status`, the provider's firewall, and `systemctl status caddy`  |
| No certificate, or an HTTPS error               | DNS must point to this server and port 80 must be open. Remove stray `AAAA` records. See `journalctl -u caddy` |
| **502** from Caddy (blank page)                 | The frontend isn't running: `docker compose ps`, then `docker compose up -d`         |
| **502** page that says "nginx"                  | The backend is down (`docker compose logs backend`), or nginx has its old address: `docker compose restart frontend` |
| **400 Bad Request** from `/api/` or `/admin/`   | `DOMAIN` in `.env` doesn't match the address you're visiting. Fix it, then `docker compose up -d` |
| Admin login: **CSRF verification failed**       | Same cause: `DOMAIN` must match exactly, and you must use `https://`                 |
| `set it in .env` error                          | That value is missing in `.env`, or you aren't in `~/balai-tech`                     |
| `password authentication failed`                | `POSTGRES_PASSWORD` changed after the database was created. [Fix](#change-the-database-password) |
| Services or projects went back to old text      | `seed_portfolio` was run again. Restore a backup, or redo the edits in the admin     |
| Build stops with `Killed` or exit code 137      | Out of memory. Add [swap](#swap-for-servers-with-2-gb-ram-or-less)                   |
| `permission denied` on the Docker socket        | Log out and back in after `usermod -aG docker deploy`                                |
| Contact form: **429** "Request was throttled"   | The limit is 5 messages per hour per visitor, counted by each worker, so up to 10 with 2 workers |
| Inquiry saved but no email                      | `docker compose logs backend`, then the email test in [step 8](#step-8-smoke-test)   |
| Disk full                                       | `docker system df`, then `docker builder prune`                                      |
