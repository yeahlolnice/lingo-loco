# Lingo Loco 🦎

A small Duolingo-style Spanish game for friends, hosted on the Pi at **lingo.yeahlolnice.com**.

- `public/`: the game (plain HTML/CSS/JS, no build step). Lesson content lives in `public/lessons.js`.
- `server.js`: the API (Node 24, built-in SQLite, no npm packages). Handles name+PIN logins, XP, streaks and the leaderboard.
- `deploy/`: nginx site, systemd service and the install script.

## On the Pi

| What | Where |
|---|---|
| Site (nginx) | `127.0.0.1:8082` → Cloudflare tunnel hostname `lingo` |
| API (Node, `lingo.service`) | `127.0.0.1:8083`, only reachable through nginx |
| Code | `/var/www/lingo.yeahlolnice.com` |
| Database | `/var/lib/lingo/lingo.db` |
| Settings, including the invite code | `/etc/lingo/lingo.env` |

## Common jobs

Deploy changes (from Git Bash on the PC, in this folder):

```bash
bash deploy/deploy.sh
```

Change the invite code: edit `LINGO_INVITE` in `/etc/lingo/lingo.env`, then `sudo systemctl restart lingo`.

Back up the database:

```bash
ssh yeahlolnice@192.168.1.186 "sudo systemctl stop lingo && sudo cat /var/lib/lingo/lingo.db; sudo systemctl start lingo" > lingo-backup.db
```

(The service is stopped for a second so the copy is consistent.)

Run it locally: copy `dev.env.example` to `dev.env`, run `node --env-file=dev.env server.js` in this folder, then open http://localhost:8083 (invite code `localtest`). Local data goes in `data/`, which git ignores.

## Adding lessons

Add items to a lesson in `public/lessons.js`, or add a new lesson or unit; the format is described at the top of that file. Keep lesson ids unchanged once people have played them, because progress is stored by id.
