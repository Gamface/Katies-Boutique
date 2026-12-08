#!/usr/bin/env bash
# One-time setup on the Hostinger KVM VPS (Ubuntu 24.04 with Docker and Traefik). Run as root:
#   curl -fsSL https://raw.githubusercontent.com/Gamface/Katies-Boutique/main/deploy/setup-server.sh -o setup-server.sh
#   less setup-server.sh   # read it first
#   bash setup-server.sh
# Creates a "deploy" user for GitHub Actions, clones the site to /opt/katies-boutique and creates .env
# with generated secrets. Installs Docker only if missing. Does not touch Traefik, the firewall or
# other sites on the server. Safe to re-run.
set -euo pipefail

APP_DIR=/opt/katies-boutique
REPO_URL=https://github.com/Gamface/Katies-Boutique.git
DEPLOY_USER=deploy

[ "$(id -u)" = 0 ] || { echo "Run as root." >&2; exit 1; }

echo "==> Updating packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y git curl openssl ca-certificates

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

echo
echo "Done. Next steps (see DEPLOY.md):"
echo "  1. Review $APP_DIR/.env (secrets were generated for you)"
echo "  2. sudo -u $DEPLOY_USER $APP_DIR/deploy/deploy.sh"
echo "  3. For auto-deploys, add the GitHub Actions public key to /home/$DEPLOY_USER/.ssh/authorized_keys"
