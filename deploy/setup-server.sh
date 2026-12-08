#!/usr/bin/env bash
# One-time setup for a fresh Hostinger KVM VPS (Ubuntu 22.04/24.04). Run as root:
#   curl -fsSL https://raw.githubusercontent.com/Gamface/Katies-Boutique/main/deploy/setup-server.sh -o setup-server.sh
#   less setup-server.sh   # read it first
#   bash setup-server.sh
# Installs Docker, creates a "deploy" user for GitHub Actions, clones the site to /opt/katies-boutique,
# and turns on a firewall that only lets Cloudflare reach ports 80/443. Safe to re-run.
set -euo pipefail

APP_DIR=/opt/katies-boutique
REPO_URL=https://github.com/Gamface/Katies-Boutique.git
DEPLOY_USER=deploy

[ "$(id -u)" = 0 ] || { echo "Run as root." >&2; exit 1; }

echo "==> Updating packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get upgrade -y
apt-get install -y git curl ufw unattended-upgrades ca-certificates

if ! command -v docker >/dev/null 2>&1; then
  echo "==> Installing Docker"
  curl -fsSL https://get.docker.com | sh
fi
systemctl enable --now docker

echo "==> Creating the $DEPLOY_USER user"
if ! id "$DEPLOY_USER" >/dev/null 2>&1; then
  adduser --disabled-password --gecos "" "$DEPLOY_USER"
fi
usermod -aG docker "$DEPLOY_USER"
install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh"
touch "/home/$DEPLOY_USER/.ssh/authorized_keys"
chown "$DEPLOY_USER:$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh/authorized_keys"
chmod 600 "/home/$DEPLOY_USER/.ssh/authorized_keys"

echo "==> Getting the site code"
if [ ! -d "$APP_DIR/.git" ]; then
  git clone "$REPO_URL" "$APP_DIR"
fi
install -d -m 700 "$APP_DIR/deploy/certs"
chown -R "$DEPLOY_USER:$DEPLOY_USER" "$APP_DIR"
chmod +x "$APP_DIR/deploy/"*.sh
if [ ! -f "$APP_DIR/.env" ]; then
  cp "$APP_DIR/deploy/production.env.example" "$APP_DIR/.env"
  for k in NEWSLETTER_SECRET CRON_SECRET AGENT_API_KEY; do
    sed -i "s|^$k=.*|$k=$(openssl rand -hex 32)|" "$APP_DIR/.env"
  done
  chown "$DEPLOY_USER:$DEPLOY_USER" "$APP_DIR/.env"
  chmod 600 "$APP_DIR/.env"
fi

echo "==> Firewall: SSH from anywhere, web ports only from Cloudflare"
SSH_PORT="${SSH_PORT:-22}"
ufw default deny incoming
ufw default allow outgoing
ufw allow "$SSH_PORT/tcp" comment ssh
for ip in $(curl -fsSL https://www.cloudflare.com/ips-v4) $(curl -fsSL https://www.cloudflare.com/ips-v6); do
  ufw allow proto tcp from "$ip" to any port 80,443 comment cloudflare >/dev/null
done
ufw --force enable
ufw status | head -n 5
# Caddy runs with host networking (see docker-compose.yml), so these ufw rules apply to it.
# The app container is only published on 127.0.0.1:3000.

echo
echo "Done. Next steps (see DEPLOY.md):"
echo "  1. Add the GitHub Actions public key to /home/$DEPLOY_USER/.ssh/authorized_keys"
echo "  2. Put the Cloudflare Origin Certificate in $APP_DIR/deploy/certs/origin.pem and origin-key.pem"
echo "  3. Review $APP_DIR/.env (secrets were generated for you)"
echo "  4. sudo -u $DEPLOY_USER $APP_DIR/deploy/deploy.sh"
