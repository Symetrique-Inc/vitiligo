# OneVitiligo on the Hostinger VPS (Docker Compose)

```
Visitor ─HTTPS─> Caddy (deploy/caddy, ports 80/443, automatic certificates)
                   └─> onevitiligo-app           Next.js pages + API          (deploy/onevitiligo)
                         ├─> onevitiligo-assistant        Python AI assistant (private)
                         └─> onevitiligo-db               MySQL 8.4 (private, volume db_data)
                               └─ onevitiligo-backup      daily dump -> deploy/onevitiligo/backups/
```

- **Caddy** is shared by every website on the VPS. Each site is its own Compose project.
- Only Caddy publishes ports (80, 443). The app, assistant and database are reachable only
  inside Docker. MySQL is on an internal network with no internet access at all.
- Every port, address and secret lives in two git-ignored files; nothing is written in the
  compose files or the code:

| File | What it sets | After a change |
|---|---|---|
| `deploy/caddy/.env` | Domain(s), public ports, which app each domain goes to | In `deploy/caddy`: `docker compose up -d --force-recreate` |
| `deploy/onevitiligo/.env` | App, assistant and database ports, assistant address, passwords, keys, image tag | In `deploy/onevitiligo`: `docker compose up -d` |

**Exception:** `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_GTM_ID` are compiled into the pages.
Change them in `deploy/onevitiligo/.env` **on your PC**, then build and push a new image.

## One-time setup

Run on the VPS as root (SSH, or hPanel → VPS → Browser terminal). The Hostinger firewall
already allows 22, 80 and 443.

### 1. Docker and the code

Docker comes with Hostinger's Docker template; check with `docker compose version`.
Otherwise install it: <https://docs.docker.com/engine/install/ubuntu/>.

```bash
mkdir -p /opt && cd /opt
git clone https://github.com/Symetrique-Inc/vitiligo.git onevitiligo   # private repo: use a deploy key
cd /opt/onevitiligo
docker network create web
```

For the private repo, create an SSH key on the VPS (`ssh-keygen -t ed25519`), add the
`.pub` file as a read-only **deploy key** in GitHub (repo → Settings → Deploy keys), and
clone with `git@github.com:Symetrique-Inc/vitiligo.git`.

### 2. Settings and secrets

```bash
cd /opt/onevitiligo/deploy/onevitiligo
cp .env.example .env
chmod 600 .env
nano .env        # fill in every empty value; generate random ones with: openssl rand -hex 32

cd ../caddy
cp .env.example .env
nano .env        # domain(s) and ports
```

Use **new** values: new database passwords, a new `JWT_SECRET`, a new
`ASSISTANT_SHARED_SECRET`. Never reuse the old shared-hosting ones.

### 3. Start Caddy, then OneVitiligo

```bash
cd /opt/onevitiligo/deploy/caddy && docker compose up -d
cd /opt/onevitiligo/deploy/onevitiligo
docker compose pull app assistant          # images from Docker Hub (DOCKERHUB_REPO, IMAGE_TAG in .env)
docker compose up -d --no-build
docker compose ps        # app, assistant, db, backup should be "running" / "healthy"
```

### 4. Copy the admin account and form messages from shared hosting

Only two tables move: `AdminUser` and `Enquiry`. The app creates the others and fills in all website
texts itself at the first admin sign-in. (The shared-hosting database has only 50 of the texts; if they
were imported too, the app would not add the rest.)

1. hPanel → Websites → onevitiligo.com → Databases → phpMyAdmin → `u856489652_Vitiligo` →
   **Export** → **Custom** → select only `AdminUser` and `Enquiry` → tick **Add DROP TABLE** →
   save as `onevitiligo-vps-import.sql`. Keep this file private: it holds people's messages.
2. Upload it: `scp onevitiligo-vps-import.sql root@<VPS address>:/root/`
3. Import it (the password comes from the container), then delete the file:

```bash
cd /opt/onevitiligo/deploy/onevitiligo
docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root "$MYSQL_DATABASE"' < /root/onevitiligo-vps-import.sql
rm /root/onevitiligo-vps-import.sql
```

The import **replaces** both tables, so it can be repeated just before going live. Form messages sent to
the VPS in between are lost.

For a fresh admin instead of an import, set `ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD` in `.env`,
start the app and sign in at `/admin/login`; then delete `ADMIN_INITIAL_PASSWORD` from `.env` and run
`docker compose up -d`.

### 5. Test address

Add a DNS **A record** `vps.onevitiligo.com → 191.216.112.87`. Caddy gets the HTTPS
certificate by itself within a minute. Open <https://vps.onevitiligo.com>.

## Weekly updates (images from Docker Hub)

Images are built on your PC and pushed to **one Docker Hub repository** with two tags per
release (`app-<tag>`, `assistant-<tag>`). The VPS never builds anything.

1. **On your PC** (Docker Desktop running, `docker login` done once with an access token),
   with your changes committed on `vps-deploy`:

   ```powershell
   .\deploy\build-and-push.ps1
   ```

   It reads `DOCKERHUB_REPO`, `NEXT_PUBLIC_GTM_ID` and `NEXT_PUBLIC_SITE_URL` from
   `deploy/onevitiligo/.env` on your PC (copy it from `.env.example` once), builds both images, pushes them, and prints the release tag, e.g. `20261228-d13375e`.

2. **On the VPS:**

   ```bash
   cd /opt/onevitiligo && git pull                 # only needed when deploy/ files changed
   cd deploy/onevitiligo
   nano .env                                       # set IMAGE_TAG=<the tag the script printed>
   docker compose pull app assistant && docker compose up -d --no-build
   ```

The database, its data and the HTTPS certificates are not touched. While the app restarts, Caddy
holds new visitors for up to 60 seconds (`lb_try_duration` in the Caddyfile), so pages load slower
instead of failing. A request already in progress at that moment can still be cut off, so update at a
quiet time. If the new version never starts, visitors get an error after 60 seconds: roll back.

**Roll back:** set `IMAGE_TAG` back to the previous tag and run the last command again.

**Private repository:** `aniketkole/onevitiligo` is private, so run `docker login -u aniketkole`
once on the VPS and paste a **read-only** access token (Docker Hub > Account settings >
Personal access tokens). On your PC, log in with a separate **read and write** token.

## Everyday commands (from `deploy/onevitiligo`)

| Task | Command |
|---|---|
| Status | `docker compose ps` |
| Logs | `docker compose logs -f app` (or `assistant`, `db`, `backup`) |
| Restart one service | `docker compose restart app` |
| Apply a change to `deploy/caddy/.env` or the Caddyfile | in `deploy/caddy`: `docker compose up -d --force-recreate` |
| Backup now | `docker compose restart backup` (it dumps on start) |
| List backups | `ls -lh backups/` |

## AI assistant: protection and limits

| Protection | Where to change it |
|---|---|
| Human check (Cloudflare Turnstile), again after 12 hours or 40 questions | `TURNSTILE_*` in `.env` |
| Limit on AI answers per day, all visitors together | `DAILY_ANSWER_LIMIT` in `.env` |
| Limits per visitor: 1 at a time, 5 s apart, 20 per 10 minutes, 100 per day | `ASSISTANT_DAILY_PER_VISITOR` in `.env` |
| Chats saved without a name after the visitor agrees (admin > AI Conversations); deleted automatically | `ASSISTANT_KEEP_MONTHS` in `.env` and the privacy policy |

Answers given today: `docker compose exec assistant python -c "import os,urllib.request as u; print(u.urlopen('http://127.0.0.1:'+os.environ['PORT']+'/health').read().decode())"`

## Restore a backup

```bash
cd /opt/onevitiligo/deploy/onevitiligo
gunzip -c backups/onevitiligo-YYYYMMDD-HHMM.sql.gz | \
  docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root'
```

Copy `backups/` off the server regularly (and keep Hostinger's weekly VPS backups on).
**Never run `docker compose down -v`**: `-v` deletes the database volume.

## Go live (later, Phase 5)

1. Lower the DNS TTL of onevitiligo.com a day before.
2. Pause admin edits, export the shared-hosting database again and import it (step 4).
3. Point the `@` and `www` A records to the VPS address.
4. In `deploy/caddy/.env` set `ONEVITILIGO_DOMAINS=onevitiligo.com, www.onevitiligo.com`, then run
   `docker compose up -d --force-recreate` there. Caddy gets the certificates by itself.
5. Keep the shared-hosting site for 1-2 weeks as a fallback (switching DNS back undoes it).
