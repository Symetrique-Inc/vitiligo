# OneVitiligo on the Hostinger VPS (Docker Compose)

```
Visitor ─HTTPS─> Caddy (deploy/caddy, ports 80/443, automatic certificates)
                   └─> onevitiligo-app:3000      Next.js pages + API          (deploy/onevitiligo)
                         ├─> onevitiligo-assistant:8000   Python AI assistant (private)
                         └─> onevitiligo-db:3306          MySQL 8.4 (private, volume db_data)
                               └─ onevitiligo-backup      daily dump -> deploy/onevitiligo/backups/
```

- **Caddy** is shared by every website on the VPS. Each site is its own Compose project.
- Only Caddy publishes ports (80, 443). The app, assistant and database are reachable only
  inside Docker. MySQL is on an internal network with no internet access at all.
- Secrets live only in `deploy/onevitiligo/.env` on the server (git-ignored).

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

### 2. Secrets

```bash
cd /opt/onevitiligo/deploy/onevitiligo
cp .env.example .env
chmod 600 .env
nano .env        # fill in every value; generate random ones with: openssl rand -base64 36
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

### 4. Copy the database from shared hosting

1. hPanel → Websites → onevitiligo.com → Databases → phpMyAdmin → database
   `u856489652_Vitiligo` → **Export** (Quick, SQL) → save `vitiligo.sql`.
2. Upload it to the VPS, e.g. `scp vitiligo.sql root@191.216.112.87:/opt/onevitiligo/`.
3. Import into the new database (it asks for nothing: the password comes from the container):

```bash
cd /opt/onevitiligo/deploy/onevitiligo
docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -u root "$MYSQL_DATABASE"' < /opt/onevitiligo/vitiligo.sql
rm /opt/onevitiligo/vitiligo.sql
```

The import brings the existing admin accounts. For a fresh admin instead, leave the
database empty, set `ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD` in `.env`, start the
app and open `/admin/login`; then delete `ADMIN_INITIAL_PASSWORD` from `.env` and run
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
   .\deploy\build-and-push.ps1 -Repo yourname/onevitiligo -GtmId GTM-XXXXXXX
   ```

   It builds both images, pushes them, and prints the release tag, e.g. `20261228-d13375e`.

2. **On the VPS:**

   ```bash
   cd /opt/onevitiligo && git pull                 # only needed when deploy/ files changed
   cd deploy/onevitiligo
   nano .env                                       # set IMAGE_TAG=<the tag the script printed>
   docker compose pull app assistant && docker compose up -d --no-build
   ```

The database, its data and the HTTPS certificates are not touched; the site is down for a few
seconds while the app restarts.

**Roll back:** set `IMAGE_TAG` back to the previous tag and run the last command again.

**Private repository:** if the Docker Hub repository is private, run `docker login` once on
the VPS too, with a **read-only** access token.

## Everyday commands (from `deploy/onevitiligo`)

| Task | Command |
|---|---|
| Status | `docker compose ps` |
| Logs | `docker compose logs -f app` (or `assistant`, `db`, `backup`) |
| Restart one service | `docker compose restart app` |
| Reload Caddy after editing the Caddyfile | `docker exec caddy caddy reload --config /etc/caddy/Caddyfile` |
| Backup now | `docker compose restart backup` (it dumps on start) |
| List backups | `ls -lh backups/` |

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
3. In `deploy/caddy/Caddyfile`, uncomment the `onevitiligo.com, www.onevitiligo.com` block,
   then reload Caddy.
4. Point the `@` and `www` A records to `191.216.112.87`.
5. Keep the shared-hosting site for 1-2 weeks as a fallback (switching DNS back undoes it).
