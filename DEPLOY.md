# Deploying Katie's Hair Boutique

The site runs on the **Hostinger KVM 2 VPS** in Docker, next to the other site already on that server, with **Cloudflare** in front for DNS, CDN, HTTPS and DDoS protection.

```
Visitor ──HTTPS──> Cloudflare (proxy, cache) ──HTTPS (Let's Encrypt, Full strict)──> VPS: Traefik :443 ──> Katie's container :3000
                                                                                                     └──> other sites (e.g. propertiesofriet.com)
```

- The VPS uses Hostinger's **"Ubuntu 24.04 with Docker and Traefik"** template. Traefik (`/docker/traefik`) owns ports 80/443 for every site on the server and gets Let's Encrypt certificates for them.
- `docker-compose.yml` runs only the Next.js app. Its labels tell Traefik to route `www.katieshairboutique.com` (and redirect the bare domain to `www`) to it. Nothing else on the server is changed.
- `Dockerfile` builds the Next.js app as a small standalone server.
- `deploy/setup-server.sh` prepares the server once. `deploy/deploy.sh` updates and restarts the site.
- `.github/workflows/deploy.yml` runs `deploy.sh` over SSH on every push to `main`.
- Secrets live only on the server in `/opt/katies-boutique/.env` and in GitHub repository secrets. Never commit them.

---

## 1. Cloudflare DNS and SSL

In the Cloudflare dashboard for `katieshairboutique.com` (registered at Cloudflare, so the nameservers are already right):

1. **DNS → Records**: A record `katieshairboutique.com` (`@`) and A record `www`, both pointing at the VPS IPv4 (hPanel → VPS → Overview).
2. **SSL/TLS → Overview**: mode **Full (strict)**.
3. **SSL/TLS → Edge Certificates**: **Always Use HTTPS** on.

**First certificate:** set both A records to **DNS only** (grey cloud) until step 4 succeeds, so Let's Encrypt can reach Traefik directly. Then switch them to **Proxied** (orange cloud). Renewals keep working through the proxy because Cloudflare passes Let's Encrypt's `/.well-known/acme-challenge/` requests through over plain HTTP.

## 2. Set up the server (once)

hPanel → **VPS** → **Web console** (or `ssh root@<VPS IP>`):

```bash
curl -fsSL https://raw.githubusercontent.com/Gamface/Katies-Boutique/main/deploy/setup-server.sh -o setup-server.sh
less setup-server.sh     # read what it does (q to quit)
bash setup-server.sh
```

It creates a `deploy` user, clones the site to `/opt/katies-boutique`, and creates `.env` with random secrets. It does not touch Traefik, the firewall or the other site.

## 3. Fill in the site settings

```bash
nano /opt/katies-boutique/.env
```

`NEWSLETTER_SECRET`, `CRON_SECRET` and `AGENT_API_KEY` were generated for you. Fill in what you have; empty values are fine for a first launch:

- **Supabase** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). Without them the site runs in **demo mode** and does not save orders or sign-ups. See `SUPABASE.md`.
- **Business links**: Google review URL, Instagram, Facebook, TikTok.
- **Email**: `EMAIL_PROVIDER=resend` plus `RESEND_API_KEY` to send real emails.

Any change to a `NEXT_PUBLIC_*` value needs a rebuild: run step 4 again.

## 4. First deploy

```bash
sudo -u deploy /opt/katies-boutique/deploy/deploy.sh
```

The first build takes a few minutes. When it prints `Deployed.`, Traefik requests the certificate. Check it within a minute or two:

```bash
curl -sI https://www.katieshairboutique.com | head -1     # expect HTTP/2 200
```

Then turn the Cloudflare proxy (orange cloud) back on for both records (step 1).

## 5. Automatic deploys from GitHub

After this, every merge to `main` deploys by itself.

1. On your own PC (PowerShell or a terminal), make a key just for deploys:

   ```powershell
   ssh-keygen -t ed25519 -C "github-deploy" -f katies_deploy -N '""'
   ssh-keyscan -t ed25519 <VPS IP>
   ```

   (On macOS/Linux use `-N ""`.) This creates `katies_deploy` (private) and `katies_deploy.pub` (public).
2. On the server, add the **public** key for the deploy user:

   ```bash
   nano /home/deploy/.ssh/authorized_keys    # paste the one line from katies_deploy.pub
   ```

3. GitHub → the repo → **Settings → Secrets and variables → Actions → New repository secret**:

   | Secret | Value |
   |---|---|
   | `VPS_HOST` | the VPS IPv4 |
   | `VPS_SSH_KEY` | the full contents of the private file `katies_deploy` |
   | `VPS_KNOWN_HOSTS` | the line printed by `ssh-keyscan` |
   | `VPS_PORT` | only if SSH is not on port 22 |

4. GitHub → **Actions → Deploy to VPS → Run workflow** to test it. Then delete `katies_deploy` from your PC or keep it somewhere safe.

Until `VPS_HOST` is set, the workflow skips itself instead of failing.

## 6. Daily database check

Supabase pauses a Free-plan project when it sees too little activity in a week. A daily call keeps it awake.
On the server, as root, `crontab -e` and add (9 AM server time):

```
0 9 * * * . /opt/katies-boutique/.env; curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://www.katieshairboutique.com/api/cron/daily >/dev/null
```

Free projects have no automatic backups. Export the database now and then (Supabase dashboard → Database → Backups,
or `supabase db dump`).

## 7. Square booking link

Square Dashboard → **Appointments → Online booking** → copy the booking site link, put it in `.env` as
`NEXT_PUBLIC_BOOKING_URL=...`, and redeploy (step 4). Until it is set, the Book page asks customers to call.

---

## Everyday commands (on the server)

```bash
cd /opt/katies-boutique
docker compose ps                     # is the app up and healthy?
docker compose logs -f web            # app logs (Ctrl+C to stop)
docker logs traefik-traefik-1 --tail 50   # routing / certificate errors
sudo -u deploy ./deploy/deploy.sh     # pull main and redeploy by hand
docker compose restart web            # restart the app (picks up non-NEXT_PUBLIC .env changes)
```

**Roll back:** `git -C /opt/katies-boutique log --oneline -5`, then `git -C /opt/katies-boutique reset --hard <commit> && docker compose up -d --build`. The next push to `main` will move it forward again.

## Troubleshooting

| You see | Usually means | Fix |
|---|---|---|
| Cloudflare **526** | Traefik has no valid certificate yet | Set DNS records to DNS only, check `docker logs traefik-traefik-1`, wait for the cert, then proxy again |
| Cloudflare **521/522** | App or Traefik down, or server unreachable | `docker compose ps`, `docker ps` (is `traefik-traefik-1` running?) |
| **Too many redirects** | SSL mode is "Flexible" | Set **Full (strict)** |
| Traefik **404** | Container not healthy or labels not picked up | `docker compose ps`, `docker compose logs web` |
| Deploy says "did not become healthy" | App crashed on start | `docker compose logs web`, usually a typo in `.env` |
| Site works but data isn't saved | Demo mode | Add the Supabase values to `.env` and redeploy |
