#!/usr/bin/env bash
# Pull the latest main branch and rebuild/restart the site. Run on the VPS:
#   /opt/katies-boutique/deploy/deploy.sh
# GitHub Actions runs this same script over SSH on every push to main.
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/katies-boutique}"
BRANCH="${BRANCH:-main}"
cd "$APP_DIR"

if [ ! -f .env ]; then
  echo "Missing $APP_DIR/.env. Create it from deploy/production.env.example first." >&2
  exit 1
fi
if [ ! -f deploy/certs/origin.pem ] || [ ! -f deploy/certs/origin-key.pem ]; then
  echo "Missing Cloudflare Origin Certificate in $APP_DIR/deploy/certs/ (origin.pem, origin-key.pem)." >&2
  exit 1
fi

echo "==> Updating code ($BRANCH)"
git fetch --prune origin "$BRANCH"
git reset --hard "origin/$BRANCH"
echo "    now at $(git log -1 --format='%h %s')"

echo "==> Building and starting containers"
docker compose up -d --build --remove-orphans

echo "==> Waiting for the app to be healthy"
for i in $(seq 1 30); do
  status="$(docker inspect -f '{{.State.Health.Status}}' "$(docker compose ps -q web)" 2>/dev/null || echo unknown)"
  if [ "$status" = "healthy" ]; then
    echo "    web is healthy"
    break
  fi
  if [ "$i" = 30 ]; then
    echo "App did not become healthy. Recent logs:" >&2
    docker compose logs --tail=80 web >&2
    exit 1
  fi
  sleep 3
done

# Caddy re-reads its config on restart; reload picks up Caddyfile changes without downtime.
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile >/dev/null 2>&1 || docker compose restart caddy

echo "==> Cleaning up old images"
docker image prune -f >/dev/null

echo "Deployed."
