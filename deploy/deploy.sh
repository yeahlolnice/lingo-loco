#!/usr/bin/env bash
# Copies Lingo Loco to the Pi and installs or updates it. Run in Git Bash from the repo folder:
#   bash deploy/deploy.sh
set -euo pipefail
PI=yeahlolnice@192.168.1.186
cd "$(dirname "$0")/.."
tar -czf - server.js public deploy | ssh -o BatchMode=yes "$PI" \
  'rm -rf /tmp/lingo-deploy && mkdir -p /tmp/lingo-deploy && tar -xzf - -C /tmp/lingo-deploy && sudo bash /tmp/lingo-deploy/deploy/install.sh'
