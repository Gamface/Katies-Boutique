# Deploying Katie's Hair Boutique

The site runs on the **Hostinger KVM 2 VPS** in Docker, with **Cloudflare** in front for DNS, CDN, HTTPS and DDoS protection.

```
Visitor ──HTTPS──> Cloudflare (proxy, cache) ──HTTPS (Origin Cert, Full strict)──> VPS: Caddy :443 ──> Next.js :3000
```

- `Dockerfile` builds the Next.js app as a small standalone server.
- `docker-compose.yml` runs the app plus Caddy (the HTTPS front door).
- `deploy/Caddyfile` serves `www.katieshairboutique.com`, redirects the bare domain to `www`, and passes the real visitor IP from Cloudflare to the app.
- `deploy/setup-server.sh` prepares a fresh server once. `deploy/deploy.sh` updates and restarts the site.
- `.github/workflows/deploy.yml` runs `deploy.sh` over SSH on every push to `main`.
- Secrets live only on the server in `/opt/katies-boutique/.env` and in GitHub repository secrets. Never commit them.

You will need: hPanel access, a free Cloudflare account, and about 30 minutes. Do the steps in order.

---

## 1. Prepare the VPS in hPanel

1. hPanel → **VPS** → your KVM 2 → **OS & Panel → Operating System**. Choose **Ubuntu 24.04** (plain, or "Ubuntu 24.04 with Docker"; both work). Skip this if it already runs Ubuntu 22.04/24.04 and nothing else.
2. Note the server's **IPv4 address** from the VPS overview page.
3. Optional but recommended: hPanel → VPS → **Settings → SSH keys**, add your own computer's public key so you can log in as root without a password.
4. If you turned on hPanel's **Firewall** for the VPS, allow TCP 22, 80 and 443 there. The server's own firewall (step 3) narrows 80/443 to Cloudflare.

## 2. Put the domain on Cloudflare

1. Sign in at <https://dash.cloudflare.com> → **Add a domain** → `katieshairboutique.com` → **Free** plan.
2. Cloudflare imports existing DNS records. Make sure these two exist, both **Proxied** (orange cloud):

   | Type | Name | Content |
   |---|---|---|
   | A | `katieshairboutique.com` (`@`) | your VPS IPv4 |
   | A | `www` | your VPS IPv4 |

   Keep any **MX/TXT** records for email exactly as imported. Delete old A/AAAA/CNAME records for `@` or `www` that point at other hosting.
3. Cloudflare shows two **nameservers**. Set them at the domain's registrar. If the domain is registered at Hostinger: hPanel → **Domains** → katieshairboutique.com → **DNS / Nameservers** → **Change nameservers** → paste the two Cloudflare ones. It can take from minutes up to a day; Cloudflare emails you when the domain is active.
4. Cloudflare → **SSL/TLS → Overview** → set mode to **Full (strict)**.
5. **SSL/TLS → Edge Certificates** → turn on **Always Use HTTPS**.

## 3. Set up the server (once)

Open a terminal on the server: hPanel → VPS → **Browser terminal**, or from your PC `ssh root@<VPS IP>`.

```bash
curl -fsSL https://raw.githubusercontent.com/Gamface/Katies-Boutique/main/deploy/setup-server.sh -o setup-server.sh
less setup-server.sh     # read what it does (q to quit)
bash setup-server.sh
```

It updates Ubuntu, installs Docker, creates a `deploy` user, clones the site to `/opt/katies-boutique`, creates `.env` with random secrets, and turns on the `ufw` firewall: SSH open, ports 80/443 open **only to Cloudflare**. (If your SSH runs on a port other than 22, run `SSH_PORT=2222 bash setup-server.sh`.)

Because 80/443 only accept Cloudflare, opening `http://<VPS IP>` directly will not load. That is expected.

## 4. Install the Cloudflare Origin Certificate

1. Cloudflare → **SSL/TLS → Origin Server → Create Certificate**. Keep "Generate private key and CSR with Cloudflare", key type **RSA**, hostnames `katieshairboutique.com` and `*.katieshairboutique.com`, validity **15 years** → **Create**.
2. On the server, paste each part into its file (`nano` → paste → Ctrl+O, Enter, Ctrl+X):

   ```bash
   nano /opt/katies-boutique/deploy/certs/origin.pem       # the "Origin Certificate" block
   nano /opt/katies-boutique/deploy/certs/origin-key.pem   # the "Private Key" block (shown only once)
   chown deploy:deploy /opt/katies-boutique/deploy/certs/*.pem
   chmod 600 /opt/katies-boutique/deploy/certs/*.pem
   ```

The private key stays on the server. Don't email it or paste it into chat.

## 5. Fill in the site settings

```bash
nano /opt/katies-boutique/.env
```

`NEWSLETTER_SECRET`, `CRON_SECRET` and `AGENT_API_KEY` were generated for you. Fill in what you have now; empty values are fine for a first launch:

- **Supabase** (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). Without them the site runs in **demo mode** and does not save bookings, orders or sign-ups. See `SUPABASE.md`.
- **Business links**: Google review URL, Instagram, Facebook, TikTok.
- **Email**: `EMAIL_PROVIDER=resend` plus `RESEND_API_KEY` to send real emails.

Any change to a `NEXT_PUBLIC_*` value needs a rebuild: run step 6 again.

## 6. First deploy

```bash
sudo -u deploy /opt/katies-boutique/deploy/deploy.sh
```

The first build takes a few minutes. When it prints `Deployed.`, open <https://www.katieshairboutique.com>.

## 7. Automatic deploys from GitHub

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

## 8. Daily follow-up emails (after the Supabase PR is merged)

The booking follow-up reminders need a daily call. On the server, as root:

```bash
crontab -e
```

Add this line (9 AM server time):

```
0 9 * * * . /opt/katies-boutique/.env; curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://www.katieshairboutique.com/api/cron/follow-ups >/dev/null
```

---

## Everyday commands (on the server)

```bash
cd /opt/katies-boutique
docker compose ps                     # are both containers up?
docker compose logs -f web            # app logs (Ctrl+C to stop)
docker compose logs -f caddy          # HTTPS / proxy logs
sudo -u deploy ./deploy/deploy.sh     # pull main and redeploy by hand
docker compose restart web            # restart the app (picks up non-NEXT_PUBLIC .env changes)
```

**Roll back:** `git -C /opt/katies-boutique log --oneline -5`, then `git -C /opt/katies-boutique reset --hard <commit> && docker compose up -d --build`. The next push to `main` will move it forward again.

## Troubleshooting

| You see | Usually means | Fix |
|---|---|---|
| Cloudflare **521** | Caddy isn't running or the firewall blocks Cloudflare | `docker compose ps`, `docker compose logs caddy`, `ufw status` |
| Cloudflare **522** | Server unreachable | VPS powered on? hPanel firewall allows 80/443? |
| Cloudflare **525/526** | SSL problem between Cloudflare and the server | SSL mode is **Full (strict)**, cert files are in `deploy/certs/` and match the Cloudflare origin cert |
| **Too many redirects** | SSL mode is "Flexible" | Set **Full (strict)** |
| Deploy says "did not become healthy" | App crashed on start | `docker compose logs web`, usually a typo in `.env` |
| Site works but data isn't saved | Demo mode | Add the Supabase values to `.env` and redeploy |
