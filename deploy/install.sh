#!/usr/bin/env bash
# Runs ON THE PI as root (deploy.sh calls it). Safe to run again: it updates code and keeps data and config.
set -euo pipefail

SRC=/tmp/lingo-deploy
APP=/var/www/lingo.yeahlolnice.com

id lingo >/dev/null 2>&1 || useradd --system --no-create-home --home-dir /var/lib/lingo --shell /usr/sbin/nologin lingo
install -d -o lingo -g lingo -m 750 /var/lib/lingo
install -d -m 755 /etc/lingo

if [ ! -f /etc/lingo/lingo.env ]; then
  invite="vamos-$(od -An -N3 -tx1 /dev/urandom | tr -d ' \n')"
  printf 'LINGO_INVITE=%s\nLINGO_PORT=8083\nLINGO_HOST=127.0.0.1\nLINGO_DB=/var/lib/lingo/lingo.db\nLINGO_TZ=Australia/Brisbane\nLINGO_STATIC=0\n' "$invite" > /etc/lingo/lingo.env
  chown root:lingo /etc/lingo/lingo.env
  chmod 640 /etc/lingo/lingo.env
  echo "Created /etc/lingo/lingo.env with invite code: $invite"
fi

install -d -m 755 "$APP"
install -m 644 "$SRC/server.js" "$APP/server.js"
rm -rf "$APP/public"
cp -r "$SRC/public" "$APP/public"
find "$APP/public" -type d -exec chmod 755 {} +
find "$APP/public" -type f -exec chmod 644 {} +
chown -R root:root "$APP"

install -m 644 "$SRC/deploy/lingo.service" /etc/systemd/system/lingo.service
install -m 644 "$SRC/deploy/nginx.conf" /etc/nginx/sites-available/lingo.yeahlolnice.com
ln -sf /etc/nginx/sites-available/lingo.yeahlolnice.com /etc/nginx/sites-enabled/lingo.yeahlolnice.com

systemctl daemon-reload
systemctl enable --quiet lingo.service
systemctl restart lingo.service
nginx -t
systemctl reload nginx
sleep 2

echo "service: $(systemctl is-active lingo.service)"
curl -s -o /dev/null -w 'site: HTTP %{http_code}\n' http://127.0.0.1:8082/
curl -s -o /dev/null -w 'api:  HTTP %{http_code} (401 = working, not logged in)\n' http://127.0.0.1:8082/api/me
rm -rf "$SRC"
