'use strict';
// Lingo Loco: a small Spanish learning game for friends.
// Zero npm dependencies: Node's built-in http, crypto and sqlite modules only.
//
// Environment:
//   LINGO_INVITE  (required) code needed to create an account
//   LINGO_PORT    API port, default 8083
//   LINGO_HOST    bind address, default 127.0.0.1
//   LINGO_DB      SQLite file, default ./data/lingo.db
//   LINGO_TZ      time zone for streaks and weeks, default Australia/Brisbane
//   LINGO_STATIC  "0" to stop serving ./public (nginx serves it in production)

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = Number(process.env.LINGO_PORT || 8083);
const HOST = process.env.LINGO_HOST || '127.0.0.1';
const DB_PATH = process.env.LINGO_DB || path.join(__dirname, 'data', 'lingo.db');
const INVITE = (process.env.LINGO_INVITE || '').trim().toLowerCase();
const TZ = process.env.LINGO_TZ || 'Australia/Brisbane';
const STATIC_DIR = process.env.LINGO_STATIC === '0' ? null : path.join(__dirname, 'public');

if (!INVITE) {
  console.error('LINGO_INVITE is not set; refusing to start without an invite code.');
  process.exit(1);
}

const AVATARS = ['🦎', '🦘', '🐨', '🌮', '🌶️', '🦜', '🐙', '🌵', '🍉', '🐊', '🦩', '🐢', '🥑', '🎸', '⚽', '🌞'];
const SESSION_DAYS = 365;
const MAX_PIN_FAILS = 5;
const LOCK_MINUTES = 15;

// ---------------------------------------------------------------- database
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    avatar TEXT NOT NULL,
    pin_hash TEXT NOT NULL,
    pin_salt TEXT NOT NULL,
    failed INTEGER NOT NULL DEFAULT 0,
    locked_until INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    last_seen INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS completions (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cid TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    xp INTEGER NOT NULL,
    mistakes INTEGER NOT NULL,
    day TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (user_id, cid)
  );
  CREATE INDEX IF NOT EXISTS idx_completions_user_day ON completions(user_id, day);
`);

const q = {
  userByName: db.prepare('SELECT * FROM users WHERE name = ?'),
  userById: db.prepare('SELECT * FROM users WHERE id = ?'),
  insertUser: db.prepare('INSERT INTO users (name, avatar, pin_hash, pin_salt, created_at) VALUES (?, ?, ?, ?, ?)'),
  setFails: db.prepare('UPDATE users SET failed = ?, locked_until = ? WHERE id = ?'),
  setAvatar: db.prepare('UPDATE users SET avatar = ? WHERE id = ?'),
  allUsers: db.prepare('SELECT id, name, avatar FROM users ORDER BY name'),
  insertSession: db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, last_seen) VALUES (?, ?, ?, ?)'),
  sessionUser: db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.last_seen > ?'),
  touchSession: db.prepare('UPDATE sessions SET last_seen = ? WHERE token_hash = ?'),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
  pruneSessions: db.prepare('DELETE FROM sessions WHERE last_seen < ?'),
  cidExists: db.prepare('SELECT 1 FROM completions WHERE user_id = ? AND cid = ?'),
  insertCompletion: db.prepare('INSERT INTO completions (user_id, cid, lesson_id, kind, xp, mistakes, day, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'),
  countToday: db.prepare('SELECT COUNT(*) AS n FROM completions WHERE user_id = ? AND day = ?'),
  totalXp: db.prepare('SELECT COALESCE(SUM(xp), 0) AS xp FROM completions WHERE user_id = ?'),
  xpSince: db.prepare('SELECT COALESCE(SUM(xp), 0) AS xp FROM completions WHERE user_id = ? AND day >= ?'),
  xpByDay: db.prepare('SELECT day, SUM(xp) AS xp FROM completions WHERE user_id = ? AND day >= ? GROUP BY day'),
  activeDays: db.prepare('SELECT DISTINCT day FROM completions WHERE user_id = ? ORDER BY day DESC LIMIT 1000'),
  lessonCounts: db.prepare("SELECT lesson_id, COUNT(*) AS n FROM completions WHERE user_id = ? AND kind IN ('lesson', 'test') GROUP BY lesson_id"),
};

// ---------------------------------------------------------------- dates
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const today = () => dayFmt.format(new Date());
function addDays(day, n) {
  const d = new Date(day + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function weekStart(day) {
  const dow = (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7; // Monday = 0
  return addDays(day, -dow);
}

// ---------------------------------------------------------------- stats
function streakFor(userId, now) {
  const days = new Set(q.activeDays.all(userId).map(r => r.day));
  let cursor = [addDays(now, 1), now, addDays(now, -1)].find(d => days.has(d));
  if (!cursor) return 0;
  let n = 0;
  while (days.has(cursor)) { n++; cursor = addDays(cursor, -1); }
  return n;
}

function statsFor(user) {
  const now = today();
  const xpByDay = {};
  for (const r of q.xpByDay.all(user.id, addDays(now, -13))) xpByDay[r.day] = Number(r.xp);
  const lessons = {};
  for (const r of q.lessonCounts.all(user.id)) lessons[r.lesson_id] = Number(r.n);
  return {
    name: user.name,
    avatar: user.avatar,
    totalXp: Number(q.totalXp.get(user.id).xp),
    weekXp: Number(q.xpSince.get(user.id, weekStart(now)).xp),
    streak: streakFor(user.id, now),
    xpByDay,
    lessons,
    today: now,
  };
}

// ---------------------------------------------------------------- auth helpers
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');
function hashPin(pin, salt) {
  return crypto.scryptSync(pin, salt, 32).toString('hex');
}
function safeEqual(a, b) {
  const x = Buffer.from(sha256(String(a)));
  const y = Buffer.from(sha256(String(b)));
  return crypto.timingSafeEqual(x, y);
}

function parseCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function sessionCookie(req, token, maxAge) {
  const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
  return `lingo_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function startSession(req, res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  q.insertSession.run(sha256(token), userId, now, now);
  res.setHeader('Set-Cookie', sessionCookie(req, token, SESSION_DAYS * 86400));
}

function currentUser(req) {
  const token = parseCookies(req).lingo_session;
  if (!token) return null;
  const h = sha256(token);
  const user = q.sessionUser.get(h, Date.now() - SESSION_DAYS * 86400 * 1000);
  if (user) q.touchSession.run(Date.now(), h);
  return user || null;
}

// Per-IP limit on failed logins and bad invite codes, on top of the per-name lockout.
const ipFails = new Map();
function clientIp(req) {
  return req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || req.socket.remoteAddress || '?';
}
function ipBlocked(ip) {
  const e = ipFails.get(ip);
  return !!e && e.reset > Date.now() && e.count >= 30;
}
function noteIpFail(ip) {
  const now = Date.now();
  const e = ipFails.get(ip);
  if (!e || e.reset < now) ipFails.set(ip, { count: 1, reset: now + 15 * 60 * 1000 });
  else e.count++;
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, e] of ipFails) if (e.reset < now) ipFails.delete(ip);
  q.pruneSessions.run(now - SESSION_DAYS * 86400 * 1000);
}, 60 * 60 * 1000).unref();

// ---------------------------------------------------------------- http helpers
function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) {
      return reject(Object.assign(new Error('Expected JSON'), { status: 415 }));
    }
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 16 * 1024) { reject(Object.assign(new Error('Too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('Bad JSON'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

const cleanName = n => String(n || '').normalize('NFC').trim().replace(/\s+/g, ' ');
const NAME_RE = /^[\p{L}\p{N} ._'-]{1,20}$/u;
const PIN_RE = /^\d{4}$/;
const ID_RE = /^[a-z0-9-]{1,40}$/;
const CID_RE = /^[A-Za-z0-9_-]{8,40}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------------------------------------------------------------- api
async function handleApi(req, res, url) {
  const route = `${req.method} ${url.pathname}`;
  const ip = clientIp(req);

  if (route === 'POST /api/signup') {
    if (ipBlocked(ip)) return send(res, 429, { error: 'Too many tries. Have a break and come back in 15 minutes.' });
    const b = await readJson(req);
    if (!safeEqual(String(b.invite || '').trim().toLowerCase(), INVITE)) {
      noteIpFail(ip);
      return send(res, 403, { error: "That invite code isn't right. Ask whoever sent you the link." });
    }
    const name = cleanName(b.name);
    if (!NAME_RE.test(name)) return send(res, 400, { error: 'Pick a name with 1 to 20 letters or numbers.' });
    if (!PIN_RE.test(String(b.pin || ''))) return send(res, 400, { error: 'Your PIN needs to be exactly 4 digits.' });
    const avatar = AVATARS.includes(b.avatar) ? b.avatar : AVATARS[0];
    if (q.userByName.get(name)) return send(res, 409, { error: 'Someone already has that name. Try another one!' });
    const salt = crypto.randomBytes(16).toString('hex');
    const r = q.insertUser.run(name, avatar, hashPin(String(b.pin), salt), salt, Date.now());
    startSession(req, res, Number(r.lastInsertRowid));
    return send(res, 200, { me: statsFor(q.userById.get(r.lastInsertRowid)) });
  }

  if (route === 'POST /api/login') {
    if (ipBlocked(ip)) return send(res, 429, { error: 'Too many tries. Have a break and come back in 15 minutes.' });
    const b = await readJson(req);
    const user = q.userByName.get(cleanName(b.name));
    if (!user) { noteIpFail(ip); return send(res, 401, { error: "We couldn't find that name. Check the spelling, or sign up." }); }
    const now = Date.now();
    if (user.locked_until > now) {
      const mins = Math.ceil((user.locked_until - now) / 60000);
      return send(res, 429, { error: `Too many wrong PINs. Try again in ${mins} minute${mins === 1 ? '' : 's'}.` });
    }
    const pin = String(b.pin || '');
    const ok = PIN_RE.test(pin) && crypto.timingSafeEqual(Buffer.from(hashPin(pin, user.pin_salt), 'hex'), Buffer.from(user.pin_hash, 'hex'));
    if (!ok) {
      noteIpFail(ip);
      const fails = user.failed + 1;
      if (fails >= MAX_PIN_FAILS) {
        q.setFails.run(0, now + LOCK_MINUTES * 60000, user.id);
        return send(res, 429, { error: `Too many wrong PINs. Locked for ${LOCK_MINUTES} minutes.` });
      }
      q.setFails.run(fails, 0, user.id);
      const left = MAX_PIN_FAILS - fails;
      return send(res, 401, { error: `Wrong PIN. ${left} ${left === 1 ? 'try' : 'tries'} left.` });
    }
    q.setFails.run(0, 0, user.id);
    startSession(req, res, user.id);
    return send(res, 200, { me: statsFor(user) });
  }

  if (route === 'POST /api/logout') {
    const token = parseCookies(req).lingo_session;
    if (token) q.deleteSession.run(sha256(token));
    res.setHeader('Set-Cookie', sessionCookie(req, '', 0));
    return send(res, 200, { ok: true });
  }

  const user = currentUser(req);
  if (!user) return send(res, 401, { error: 'Please log in.' });

  if (route === 'GET /api/me') return send(res, 200, { me: statsFor(user) });

  if (route === 'POST /api/avatar') {
    const b = await readJson(req);
    if (!AVATARS.includes(b.avatar)) return send(res, 400, { error: 'Unknown avatar.' });
    q.setAvatar.run(b.avatar, user.id);
    return send(res, 200, { me: statsFor(q.userById.get(user.id)) });
  }

  if (route === 'POST /api/complete') {
    const b = await readJson(req);
    const kind = b.kind;
    const lessons = Array.isArray(b.lessons) ? b.lessons : [];
    const mistakes = Number(b.mistakes);
    if (!['lesson', 'practice', 'test'].includes(kind)) return send(res, 400, { error: 'Bad kind.' });
    if (!CID_RE.test(String(b.cid || ''))) return send(res, 400, { error: 'Bad id.' });
    if (lessons.length < 1 || lessons.length > 12 || !lessons.every(l => ID_RE.test(String(l)))) return send(res, 400, { error: 'Bad lessons.' });
    if (kind !== 'test' && lessons.length !== 1) return send(res, 400, { error: 'Bad lessons.' });
    if (!Number.isInteger(mistakes) || mistakes < 0 || mistakes > 100) return send(res, 400, { error: 'Bad mistakes.' });

    // Already recorded (a retry from the offline queue): report the current state.
    if (q.cidExists.get(user.id, b.cid)) return send(res, 200, { xp: 0, duplicate: true, me: statsFor(user) });

    const now = today();
    let day = DAY_RE.test(String(b.day || '')) ? b.day : now;
    if (day < addDays(now, -2) || day > addDays(now, 1)) day = now;
    if (Number(q.countToday.get(user.id, day).n) >= 300) return send(res, 429, { error: "That's a lot of Spanish for one day! Come back tomorrow." });

    const xp = kind === 'test' ? 20 : (mistakes === 0 ? 15 : 10);
    const stamp = Date.now();
    db.exec('BEGIN');
    try {
      lessons.forEach((lessonId, i) => {
        const cid = i === 0 ? b.cid : `${b.cid}-${i}`;
        q.insertCompletion.run(user.id, cid, lessonId, kind, i === 0 ? xp : 0, mistakes, day, stamp);
      });
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    return send(res, 200, { xp, me: statsFor(user) });
  }

  if (route === 'GET /api/leaderboard') {
    const now = today();
    const since = weekStart(now);
    const players = q.allUsers.all().map(u => ({
      name: u.name,
      avatar: u.avatar,
      me: u.id === user.id,
      weekXp: Number(q.xpSince.get(u.id, since).xp),
      totalXp: Number(q.totalXp.get(u.id).xp),
      streak: streakFor(u.id, now),
    }));
    return send(res, 200, { players });
  }

  return send(res, 404, { error: 'Not found.' });
}

// ---------------------------------------------------------------- static (dev only)
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
};
function serveStatic(req, res, pathname) {
  let rel = decodeURIComponent(pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(STATIC_DIR, path.normalize(rel).replace(/^([/\\])+/, ''));
  if (!file.startsWith(STATIC_DIR + path.sep)) return send(res, 403, { error: 'Forbidden' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Not found' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

// ---------------------------------------------------------------- server
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    if (STATIC_DIR && (req.method === 'GET' || req.method === 'HEAD')) return serveStatic(req, res, url.pathname);
    send(res, 404, { error: 'Not found' });
  } catch (e) {
    if (e.status) return send(res, e.status, { error: e.message });
    console.error(e);
    if (!res.headersSent) send(res, 500, { error: 'Something went wrong on the server.' });
  }
});

server.listen(PORT, HOST, () => console.log(`Lingo Loco API on http://${HOST}:${PORT} (db ${DB_PATH}, tz ${TZ})`));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { server.close(); db.close(); process.exit(0); });
