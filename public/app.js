'use strict';
(() => {
  const UNITS = window.LINGO_UNITS || [];
  const AVATARS = ['🦎', '🦘', '🐨', '🌮', '🌶️', '🦜', '🐙', '🌵', '🍉', '🐊', '🦩', '🐢', '🥑', '🎸', '⚽', '🌞'];
  const DAILY_GOAL = 30;
  const PRAISE = ['¡Muy bien!', '¡Excelente!', '¡Perfecto!', '¡Eso es!', '¡Genial!', '¡Bien hecho!', '¡Fantástico!'];
  const app = document.getElementById('app');
  const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------ utils
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fmtDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const todayLocal = () => fmtDay(new Date());
  const fmtTime = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const uid = () => ((window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9_-]/g, '');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('lingo.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('lingo.' + k, JSON.stringify(v)); } catch { /* storage full or blocked */ } },
  };
  // Game events for Google Tag Manager (see analytics.js). Never include names or other personal details.
  // In GTM: Trigger = Custom Event with the event name; read the fields with Data Layer Variables.
  const track = (event, params = {}) => { (window.dataLayer = window.dataLayer || []).push({ event, ...params }); };
  const settings = Object.assign({ sfx: true, speak: true }, store.get('settings', {}));
  const saveSettings = () => store.set('settings', settings);

  const LESSONS = {};
  UNITS.forEach(u => u.lessons.forEach(l => { LESSONS[l.id] = { lesson: l, unit: u }; }));
  const MAIN = UNITS.filter(u => !u.bonus).flatMap(u => u.lessons);

  // ------------------------------------------------------------ answer checking
  const PUNCT = /[¿?¡!.,;:"“”«»()…]/g;
  const norm = s => String(s).toLowerCase().replace(PUNCT, ' ').replace(/\s+/g, ' ').trim();
  const plain = s => norm(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const ARTICLE = /^(el|la|los|las|un|una|unos|unas) /;

  function lev(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 1) return 2;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }

  // Every accepted Spanish answer for an item, including versions without a leading article.
  function variants(item) {
    const out = [];
    [item.es, ...(item.alt || [])].forEach(s => {
      out.push(s);
      const n = norm(s);
      if (ARTICLE.test(n)) out.push(n.replace(ARTICLE, ''));
    });
    return out;
  }

  function checkSpanish(input, item, lenient) {
    const a = norm(input);
    if (!a) return { ok: false };
    const vs = variants(item);
    if (vs.some(v => norm(v) === a)) return { ok: true };
    if (!lenient) return { ok: false };
    const ap = plain(input);
    const accent = vs.find(v => plain(v) === ap);
    if (accent) return { ok: true, note: `Watch the accents: <b lang="es">${esc(accent)}</b>` };
    const typo = vs.find(v => { const p = plain(v); return p.length > 5 && lev(p, ap) <= 1; });
    if (typo) return { ok: true, note: `Tiny typo. It's <b lang="es">${esc(typo)}</b>` };
    return { ok: false };
  }

  // Could b also be a right answer when the question is about a?
  function clashes(a, b) {
    if (a === b) return true;
    if (plain(a.en) === plain(b.en)) return true;
    const av = variants(a).map(plain);
    return variants(b).map(plain).some(x => av.includes(x));
  }

  // ------------------------------------------------------------ sound
  let actx = null;
  function tone(freq, start, dur, type = 'sine', vol = 0.12) {
    if (!settings.sfx) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime + start;
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch { /* no audio */ }
  }
  const sfx = {
    tap: () => tone(520, 0, 0.05, 'triangle', 0.05),
    good: () => { tone(660, 0, 0.12, 'triangle'); tone(990, 0.09, 0.2, 'triangle'); },
    bad: () => { tone(220, 0, 0.18, 'sawtooth', 0.05); tone(160, 0.12, 0.25, 'sawtooth', 0.05); },
    done: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.28, 'triangle', 0.1)),
    fail: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.1)),
  };

  // ------------------------------------------------------------ speech
  const synth = window.speechSynthesis;
  let esVoice = null;
  function pickVoice() {
    if (!synth) return;
    const vs = synth.getVoices().filter(v => /^es([-_]|$)/i.test(v.lang));
    const want = ['es-mx', 'es-us', 'es-419', 'es-es'];
    esVoice = want.map(p => vs.find(v => v.lang.replace('_', '-').toLowerCase() === p)).find(Boolean) || vs[0] || null;
  }
  if (synth) {
    pickVoice();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', pickVoice);
  }
  const canSpeak = () => !!(synth && esVoice);
  function speak(text, slow = false) {
    if (!synth) return;
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(String(text).replace(/\.\.\./g, ', '));
      u.lang = esVoice ? esVoice.lang : 'es-MX';
      if (esVoice) u.voice = esVoice;
      u.rate = slow ? 0.55 : 0.9;
      synth.speak(u);
    } catch { /* no speech */ }
  }
  function wireSpeak(root) {
    root.querySelectorAll('[data-say]').forEach(b => { b.onclick = e => { e.stopPropagation(); speak(b.dataset.say); }; });
  }

  // ------------------------------------------------------------ ui helpers
  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
  }

  function sheet(html, onMount) {
    closeSheet();
    const wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    wrap.addEventListener('click', e => { if (e.target === wrap) closeSheet(); });
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('open'));
    if (onMount) onMount(wrap.querySelector('.sheet'));
  }
  function closeSheet() { document.querySelectorAll('.sheet-wrap').forEach(w => w.remove()); }

  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  function confetti() {
    if (reduceMotion) return;
    const c = document.getElementById('confetti');
    const ctx = c.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const W = c.width = innerWidth * dpr;
    const H = c.height = innerHeight * dpr;
    c.style.display = 'block';
    const colors = ['#ff7a3d', '#ffc83d', '#2fbf71', '#3a86ff', '#e8566f', '#8a4fff'];
    const parts = Array.from({ length: 170 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.4, y: H * 0.38,
      vx: (Math.random() - 0.5) * 18 * dpr, vy: (-Math.random() * 17 - 6) * dpr,
      s: (6 + Math.random() * 8) * dpr, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: pick(colors),
    }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.45 * dpr; p.vx *= 0.99; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, W, H); c.style.display = 'none'; }
    })(t0);
  }

  // ------------------------------------------------------------ api
  async function api(path, { method = 'GET', body } = {}) {
    let res;
    try {
      res = await fetch(path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'same-origin',
      });
    } catch {
      throw Object.assign(new Error("Can't reach the server. Check your connection."), { status: 0 });
    }
    let data = {};
    try { data = await res.json(); } catch { /* not JSON */ }
    if (!res.ok) throw Object.assign(new Error(data.error || `Something went wrong (${res.status}).`), { status: res.status });
    return data;
  }

  // ------------------------------------------------------------ state & progress
  const S = { me: null, tab: 'learn', learnTab: 'path', boardTab: 'week', phraseQ: '' };
  let L = null; // the running lesson

  const done = id => (S.me && S.me.lessons[id]) || 0;
  const todayXp = () => (S.me && S.me.xpByDay[todayLocal()]) || 0;
  function furthestMain() { let f = -1; MAIN.forEach((l, i) => { if (done(l.id)) f = i; }); return f; }
  function isUnlocked(id) {
    if (LESSONS[id].unit.bonus) return true;
    return MAIN.findIndex(l => l.id === id) <= furthestMain() + 1;
  }

  const xpFor = p => (p.kind === 'test' ? 20 : (p.mistakes === 0 ? 15 : 10));
  const pendingKey = () => 'pending.' + (S.me ? S.me.name.toLowerCase() : '');

  function applyOptimistic(p) {
    const m = S.me;
    const xp = xpFor(p);
    const hadToday = (m.xpByDay[p.day] || 0) > 0;
    m.totalXp += xp;
    m.weekXp += xp;
    m.xpByDay[p.day] = (m.xpByDay[p.day] || 0) + xp;
    if (p.kind !== 'practice') p.lessons.forEach(id => { m.lessons[id] = (m.lessons[id] || 0) + 1; });
    if (!hadToday) m.streak += 1;
  }

  async function submitCompletion(p) {
    try {
      const r = await api('/api/complete', { method: 'POST', body: p });
      S.me = r.me;
      return r;
    } catch (e) {
      if (e.status && e.status < 500 && e.status !== 429) throw e;
      const q = store.get(pendingKey(), []);
      q.push(p);
      store.set(pendingKey(), q);
      applyOptimistic(p);
      return { xp: xpFor(p), offline: true };
    }
  }

  async function flushPending() {
    if (!S.me) return 0;
    const key = pendingKey();
    const q = store.get(key, []);
    if (!q.length) return 0;
    const left = [];
    for (const p of q) {
      try { const r = await api('/api/complete', { method: 'POST', body: p }); S.me = r.me; }
      catch (e) { if (!e.status || e.status >= 500 || e.status === 429) left.push(p); }
    }
    store.set(key, left);
    const synced = q.length - left.length;
    if (synced) toast(`Synced ${synced} offline lesson${synced === 1 ? '' : 's'} ✅`);
    return synced;
  }

  // ------------------------------------------------------------ exercise builders
  const lowerFirst = w => w.charAt(0).toLowerCase() + w.slice(1);
  const words = s => String(s).replace(PUNCT, ' ').split(/\s+/).filter(Boolean).map((w, i) => (i === 0 ? lowerFirst(w) : w));

  function distractors(item, pool, n, key) {
    const seen = new Set([plain(key === 'en' ? item.en : item.es)]);
    const out = [];
    for (const c of shuffle(pool.filter(p => !clashes(item, p)))) {
      const t = key === 'en' ? c.en : c.es;
      const k = plain(t);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(t);
      if (out.length >= n) break;
    }
    return out;
  }

  function mkPick(item, pool, dir) {
    const answer = dir === 'es-en' ? item.en : item.es;
    const ex = { type: 'pick', dir, item, answer, options: shuffle([answer, ...distractors(item, pool, 3, dir === 'es-en' ? 'en' : 'es')]) };
    ex.again = () => mkPick(item, pool, dir);
    return ex;
  }
  function mkTrap(item, pool) {
    const ex = { type: 'trap', item, answer: item.es, options: shuffle([item.es, item.trap, ...distractors(item, pool, 2, 'es')]) };
    ex.again = () => mkTrap(item, pool);
    return ex;
  }
  function mkListen(item, pool) {
    const ex = { type: 'listen', item, answer: item.es, options: shuffle([item.es, ...distractors(item, pool, 3, 'es')]) };
    ex.again = () => mkListen(item, pool);
    return ex;
  }
  function mkBuild(item, pool) {
    const ws = words(item.es);
    const want = Math.min(4, Math.max(2, 7 - ws.length));
    const extra = [];
    for (const w of shuffle(pool.filter(p => p !== item).flatMap(p => words(p.es)))) {
      if (ws.some(x => plain(x) === plain(w)) || extra.some(x => plain(x) === plain(w))) continue;
      extra.push(w);
      if (extra.length >= want) break;
    }
    const ex = { type: 'build', item, tiles: shuffle([...ws, ...extra]).map((w, id) => ({ id, w })) };
    ex.again = () => mkBuild(item, pool);
    return ex;
  }
  function mkType(item) {
    const ex = { type: 'type', item };
    ex.again = () => mkType(item);
    return ex;
  }
  const mkMatch = items => ({ type: 'match', pairs: items });
  // Up to n items where no two could be confused with each other.
  function distinct(items, n) {
    const out = [];
    for (const it of items) {
      if (!out.some(o => clashes(o, it))) out.push(it);
      if (out.length >= n) break;
    }
    return out;
  }

  function recognition(item, pool) {
    if (item.trap) return Math.random() < 0.7 ? mkTrap(item, pool) : mkPick(item, pool, 'es-en');
    if (canSpeak() && words(item.es).length <= 5 && Math.random() < 0.3) return mkListen(item, pool);
    return mkPick(item, pool, 'es-en');
  }
  function production(item, pool) {
    const n = words(item.es).length;
    if (item.trap) return Math.random() < 0.6 ? mkBuild(item, pool) : mkPick(item, pool, 'en-es');
    if (n >= 3) return Math.random() < 0.75 ? mkBuild(item, pool) : mkPick(item, pool, 'en-es');
    return Math.random() < 0.6 ? mkType(item) : mkPick(item, pool, 'en-es');
  }

  // A lesson: meet every phrase, match some pairs, then produce a few from memory.
  function planLesson(items, pool) {
    const its = shuffle(items);
    const half = Math.ceil(its.length / 2);
    const A = its.slice(0, half);
    const B = its.slice(half);
    const ex = A.map(i => recognition(i, pool));
    if (A.length >= 3) ex.push(mkMatch(distinct(shuffle(A), 5)));
    ex.push(...B.map(i => recognition(i, pool)));
    const k = Math.max(3, Math.min(5, 13 - its.length));
    shuffle(its).slice(0, k).forEach(i => ex.push(production(i, pool)));
    return ex;
  }
  // Practice and tests: a random mix of everything in the pool.
  function planMixed(items, count) {
    const its = shuffle(items);
    const ex = [mkMatch(distinct(its, 5))];
    for (let i = 0; ex.length < count; i++) {
      const it = its[(i + 5) % its.length];
      ex.push(Math.random() < 0.5 ? recognition(it, items) : production(it, items));
    }
    return ex;
  }

  function startLesson(id) {
    const { lesson, unit } = LESSONS[id];
    const pool = unit.lessons.flatMap(l => l.items);
    runLesson({
      mode: 'lesson', lessons: [id], title: lesson.title, color: unit.color, hearts: 5,
      make: () => planLesson(lesson.items, pool), restart: () => startLesson(id),
    });
  }
  function startPractice() {
    const items = UNITS.flatMap(u => u.lessons).filter(l => done(l.id)).flatMap(l => l.items);
    if (items.length < 4) return toast('Finish a lesson first!');
    runLesson({
      mode: 'practice', lessons: ['practice'], title: 'Practice', color: '#ff7a3d', hearts: 5,
      make: () => planMixed(items, 12), restart: startPractice,
    });
  }
  function startTest(unitId) {
    const unit = UNITS.find(u => u.id === unitId);
    const items = unit.lessons.flatMap(l => l.items);
    runLesson({
      mode: 'test', lessons: unit.lessons.map(l => l.id), title: `${unit.title} test`, color: unit.color, hearts: 3,
      make: () => planMixed(items, 12), restart: () => startTest(unitId),
    });
  }

  // ------------------------------------------------------------ lesson runner
  function runLesson(cfg) {
    closeSheet();
    const exercises = cfg.make();
    L = { ...cfg, queue: exercises, total: exercises.length, progress: 0, mistakes: 0, maxHearts: cfg.hearts, start: Date.now(), state: 'answer' };
    app.className = 'lesson-mode';
    app.innerHTML = `<div class="lesson" style="--c:${cfg.color}">
      <header class="l-top">
        <button class="icon-btn" id="quit" aria-label="Quit lesson">✕</button>
        <div class="pbar"><div class="pfill" id="pfill"></div></div>
        <div class="hearts" id="hearts">❤️ ${L.hearts}</div>
      </header>
      <main class="l-body" id="ex"></main>
      <footer class="l-foot" id="foot"></footer>
    </div>`;
    document.getElementById('quit').onclick = quitLesson;
    document.removeEventListener('keydown', onLessonKey);
    document.addEventListener('keydown', onLessonKey);
    window.scrollTo(0, 0);
    nextExercise();
  }

  function updateTop() {
    document.getElementById('pfill').style.width = `${Math.min(100, (L.progress / L.total) * 100)}%`;
    const h = document.getElementById('hearts');
    h.textContent = `${L.hearts > 0 ? '❤️' : '💔'} ${L.hearts}`;
  }

  function nextExercise() {
    if (!L) return;
    if (L.hearts <= 0) return failLesson();
    if (!L.queue.length) return finishLesson();
    L.ex = L.queue.shift();
    L.state = 'answer';
    L.getResult = null;
    L.select = null;
    const body = document.getElementById('ex');
    body.className = 'l-body';
    void body.offsetWidth;
    body.classList.add('slide-in');
    setFoot('check');
    ({ pick: renderPick, trap: renderPick, listen: renderPick, build: renderBuild, type: renderType, match: renderMatch })[L.ex.type](body, L.ex);
    updateTop();
  }

  function setFoot(mode, data) {
    const f = document.getElementById('foot');
    f.className = 'l-foot';
    if (mode === 'check') {
      if (L.ex.type === 'match') { f.innerHTML = '<div class="foot-hint">Tap the matching pairs</div>'; return; }
      f.innerHTML = '<button class="btn primary big" id="check" disabled>Check</button>';
      f.querySelector('#check').onclick = check;
      return;
    }
    f.classList.add(data.ok ? 'good' : 'bad');
    f.innerHTML = `<div class="fb"><div class="fb-title">${data.ok ? pick(PRAISE) : 'Not quite!'}</div>${data.html}</div>
      <button class="btn ${data.ok ? 'good' : 'bad'} big" id="cont">Continue</button>`;
    const c = f.querySelector('#cont');
    c.onclick = nextExercise;
    c.focus({ preventScroll: true });
  }
  function setReady(on) { const b = document.getElementById('check'); if (b) b.disabled = !on; }

  function check() {
    if (!L || L.state !== 'answer' || !L.getResult) return;
    const r = L.getResult();
    if (!r) return;
    L.state = 'feedback';
    const body = document.getElementById('ex');
    body.classList.add('answered');
    const item = L.ex.item;
    let html = '';
    if (r.ok) {
      L.progress++;
      sfx.good();
      if (r.note) html += `<p>${r.note}</p>`;
      if (item && settings.speak) speak(item.es);
    } else {
      L.mistakes++;
      L.hearts--;
      sfx.bad();
      shake(body);
      html += `<p class="fb-ans">Answer: <b lang="${r.correctLang || 'es'}">${esc(r.correct)}</b></p>`;
      if (r.trapped) html += '<p>😂 That\'s the word-for-word version. Nobody actually says that!</p>';
      if (L.mode === 'test') L.progress++;
      else if (L.ex.again) L.queue.push(L.ex.again());
    }
    if (item && item.lit) html += `<p class="fb-lit">Literally: “${esc(item.lit)}”</p>`;
    if (item && item.note) html += `<p class="fb-note">${esc(item.note)}</p>`;
    updateTop();
    if (!r.ok) { const h = document.getElementById('hearts'); shake(h); }
    setFoot('feedback', { ok: r.ok, html });
  }

  function onLessonKey(e) {
    if (!L || document.querySelector('.sheet-wrap')) return;
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (L.state === 'answer') check();
      else if (L.state === 'feedback') nextExercise();
      return;
    }
    if (/^[1-9]$/.test(e.key) && L.state === 'answer' && L.select) L.select(Number(e.key) - 1);
  }

  // ---- exercise renderers
  function renderPick(body, ex) {
    const esOptions = !(ex.type === 'pick' && ex.dir === 'es-en');
    const title = ex.type === 'trap' ? 'What would a Spanish speaker actually say?'
      : ex.type === 'listen' ? 'What did you hear?'
        : ex.dir === 'es-en' ? 'What does this mean?' : 'How do you say this in Spanish?';
    let prompt;
    if (ex.type === 'listen') prompt = '<div class="listen"><button class="speak huge" id="sp" aria-label="Play">🔊</button><button class="speak slow" id="spslow" aria-label="Play slowly">🐢</button></div>';
    else if (ex.type === 'trap') prompt = `<div class="bubble aussie"><span class="who">🦘</span><span class="say">${esc(ex.item.en)}</span></div>`;
    else if (ex.dir === 'es-en') prompt = `<div class="bubble"><button class="speak" data-say="${esc(ex.item.es)}" aria-label="Listen">🔊</button><span class="say" lang="es">${esc(ex.item.es)}</span></div>`;
    else prompt = `<div class="bubble"><span class="who">🦎</span><span class="say">${esc(ex.item.en)}</span></div>`;

    body.innerHTML = `<h2 class="ex-title">${title}</h2>${prompt}
      <div class="options">${ex.options.map((o, i) => `<button class="opt" data-i="${i}"${esOptions ? ' lang="es"' : ''}><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join('')}</div>`;
    let sel = -1;
    const opts = [...body.querySelectorAll('.opt')];
    opts.forEach(b => {
      b.onclick = () => {
        if (L.state !== 'answer') return;
        sel = Number(b.dataset.i);
        opts.forEach(x => x.classList.toggle('sel', x === b));
        sfx.tap();
        setReady(true);
      };
    });
    wireSpeak(body);
    if (ex.type === 'listen') {
      body.querySelector('#sp').onclick = () => speak(ex.item.es);
      body.querySelector('#spslow').onclick = () => speak(ex.item.es, true);
      setTimeout(() => speak(ex.item.es), 350);
    } else if (ex.dir === 'es-en' && settings.speak) {
      setTimeout(() => speak(ex.item.es), 300);
    }
    L.select = i => opts[i] && opts[i].click();
    L.getResult = () => {
      if (sel < 0) return null;
      const chosen = ex.options[sel];
      const ok = chosen === ex.answer;
      opts.forEach((b, i) => {
        if (ex.options[i] === ex.answer) b.classList.add('right');
        else if (i === sel) b.classList.add('wrong');
      });
      return { ok, correct: ex.answer, correctLang: esOptions ? 'es' : 'en', trapped: !ok && ex.type === 'trap' && chosen === ex.item.trap };
    };
  }

  function renderBuild(body, ex) {
    const it = ex.item;
    body.innerHTML = `<h2 class="ex-title">Build it in Spanish</h2>
      <div class="bubble${it.trap ? ' aussie' : ''}"><span class="who">${it.trap ? '🦘' : '🦎'}</span><span class="say">${esc(it.en)}</span></div>
      ${it.hint ? `<p class="hint">Hint: ${esc(it.hint)}</p>` : ''}
      <div class="answer-line" id="line"></div>
      <div class="bank" id="bank">${ex.tiles.map(t => `<button class="tile" data-id="${t.id}" lang="es">${esc(t.w)}</button>`).join('')}</div>`;
    const chosen = [];
    const line = body.querySelector('#line');
    const bank = body.querySelector('#bank');
    function draw() {
      line.innerHTML = chosen.map(id => `<button class="tile in" data-id="${id}" lang="es">${esc(ex.tiles[id].w)}</button>`).join('');
      bank.querySelectorAll('.tile').forEach(b => b.classList.toggle('used', chosen.includes(Number(b.dataset.id))));
      line.querySelectorAll('.tile').forEach(b => {
        b.onclick = () => {
          if (L.state !== 'answer') return;
          chosen.splice(chosen.indexOf(Number(b.dataset.id)), 1);
          sfx.tap();
          draw();
        };
      });
      setReady(chosen.length > 0);
    }
    bank.querySelectorAll('.tile').forEach(b => {
      b.onclick = () => {
        if (L.state !== 'answer' || b.classList.contains('used')) return;
        chosen.push(Number(b.dataset.id));
        sfx.tap();
        draw();
      };
    });
    draw();
    L.getResult = () => {
      if (!chosen.length) return null;
      const r = checkSpanish(chosen.map(id => ex.tiles[id].w).join(' '), it, false);
      return { ok: r.ok, correct: it.es };
    };
  }

  function renderType(body, ex) {
    const it = ex.item;
    body.innerHTML = `<h2 class="ex-title">Type it in Spanish</h2>
      <div class="bubble"><span class="who">🦎</span><span class="say">${esc(it.en)}</span></div>
      ${it.hint ? `<p class="hint">Hint: ${esc(it.hint)}</p>` : ''}
      <input class="type-in" id="tin" lang="es" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Type in Spanish…">
      <div class="accents">${['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'].map(c => `<button class="acc" data-c="${c}" tabindex="-1">${c}</button>`).join('')}</div>`;
    const inp = body.querySelector('#tin');
    inp.oninput = () => setReady(inp.value.trim().length > 0);
    inp.onkeydown = e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (L.state === 'answer') check();
    };
    body.querySelectorAll('.acc').forEach(b => {
      b.onmousedown = e => e.preventDefault(); // keep focus in the input
      b.onclick = () => {
        if (L.state !== 'answer') return;
        const s = inp.selectionStart ?? inp.value.length;
        const e = inp.selectionEnd ?? s;
        inp.value = inp.value.slice(0, s) + b.dataset.c + inp.value.slice(e);
        inp.focus();
        inp.setSelectionRange(s + 1, s + 1);
        inp.oninput();
      };
    });
    setTimeout(() => inp.focus({ preventScroll: true }), 60);
    L.getResult = () => {
      const v = inp.value.trim();
      if (!v) return null;
      inp.disabled = true;
      const r = checkSpanish(v, it, true);
      inp.classList.add(r.ok ? 'right' : 'wrong');
      return { ok: r.ok, correct: it.es, note: r.note };
    };
  }

  function renderMatch(body, ex) {
    const idx = it => ex.pairs.indexOf(it);
    body.innerHTML = `<h2 class="ex-title">Match the pairs</h2>
      <div class="match">
        <div class="col">${shuffle(ex.pairs).map(it => `<button class="mt" data-k="${idx(it)}" data-side="es" lang="es">${esc(it.es)}</button>`).join('')}</div>
        <div class="col">${shuffle(ex.pairs).map(it => `<button class="mt" data-k="${idx(it)}" data-side="en">${esc(it.en)}</button>`).join('')}</div>
      </div>`;
    let sel = null;
    let matched = 0;
    body.querySelectorAll('.mt').forEach(b => {
      b.onclick = () => {
        if (L.state !== 'answer' || b.classList.contains('ok')) return;
        if (b.dataset.side === 'es' && settings.speak) speak(b.textContent);
        if (!sel || sel.dataset.side === b.dataset.side) {
          if (sel) sel.classList.remove('sel');
          sel = b;
          b.classList.add('sel');
          sfx.tap();
          return;
        }
        if (sel.dataset.k === b.dataset.k) {
          [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('ok'); x.disabled = true; });
          sel = null;
          matched++;
          if (matched === ex.pairs.length) {
            L.getResult = () => ({ ok: true });
            setTimeout(check, 300);
          } else sfx.tap();
        } else {
          const a = sel;
          sel = null;
          [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('bad'); setTimeout(() => x.classList.remove('bad'), 500); });
          L.mistakes++;
          sfx.bad();
        }
      };
    });
  }

  // ---- end of lesson
  function quitLesson() {
    sheet(`<div class="ls"><div class="ls-ico">😢</div><h3>Quit this lesson?</h3><p class="ls-sub">You'll lose your progress in it.</p>
      <button class="btn primary big" id="stay">Keep going</button><button class="btn ghost big" id="leave">Quit</button></div>`, el => {
      el.querySelector('#stay').onclick = closeSheet;
      el.querySelector('#leave').onclick = () => { closeSheet(); exitLesson(); };
    });
  }
  function exitLesson() {
    document.removeEventListener('keydown', onLessonKey);
    if (synth) synth.cancel();
    L = null;
    S.tab = 'learn';
    renderShell();
  }

  function failLesson() {
    const cfg = L;
    L.state = 'end';
    document.removeEventListener('keydown', onLessonKey);
    track('lesson_fail', { lesson_id: cfg.lessons.join(','), lesson_mode: cfg.mode, mistakes: cfg.mistakes });
    sfx.fail();
    app.className = 'result-mode';
    app.innerHTML = `<div class="result" style="--c:${cfg.color}">
      <div class="r-hero">💔</div>
      <h1>Out of hearts!</h1>
      <p class="r-sub">${cfg.mode === 'test' ? "Not this time. Work through the lessons and you'll smash it." : 'No worries, she\'ll be right. Give it another crack!'}</p>
      <button class="btn primary big" id="again">Try again</button>
      <button class="btn ghost big" id="back">Back to lessons</button>
    </div>`;
    document.getElementById('again').onclick = () => cfg.restart();
    document.getElementById('back').onclick = exitLesson;
  }

  async function finishLesson() {
    const cfg = L;
    L.state = 'end';
    document.removeEventListener('keydown', onLessonKey);
    const perfect = cfg.mistakes === 0;
    const secs = Math.round((Date.now() - cfg.start) / 1000);
    const acc = cfg.mode === 'test'
      ? Math.round(((cfg.total - cfg.mistakes) / cfg.total) * 100)
      : Math.round((cfg.total / (cfg.total + cfg.mistakes)) * 100);
    const firstToday = todayXp() === 0;
    app.className = 'result-mode';
    app.innerHTML = '<div class="result"><div class="r-hero spin">🦎</div></div>';
    let res;
    try {
      res = await submitCompletion({ cid: uid(), kind: cfg.mode, lessons: cfg.lessons, mistakes: cfg.mistakes, day: todayLocal() });
    } catch (e) {
      if (e.status === 401) { L = null; return renderAuth('You were logged out, so that lesson could not be saved. Log in and try again.'); }
      toast(e.message);
      res = { xp: 0 };
    }
    track('lesson_complete', { lesson_id: cfg.lessons.join(','), lesson_mode: cfg.mode, xp: res.xp || 0, mistakes: cfg.mistakes, perfect, duration_sec: secs });
    sfx.done();
    confetti();
    const heading = cfg.mode === 'test' ? 'Unit unlocked!' : perfect ? '¡Perfecto!' : pick(['¡Muy bien!', '¡Excelente!', 'Lesson complete!']);
    app.innerHTML = `<div class="result" style="--c:${cfg.color}">
      <div class="r-hero">${cfg.mode === 'test' ? '🏅' : perfect ? '🌟' : '🎉'}</div>
      <h1>${heading}</h1>
      <p class="r-sub">${esc(cfg.title)}</p>
      <div class="r-cards">
        <div class="rc gold"><div class="rc-h">XP earned</div><div class="rc-v">⭐ ${res.xp || 0}</div></div>
        <div class="rc green"><div class="rc-h">${perfect ? 'Perfect!' : 'Accuracy'}</div><div class="rc-v">🎯 ${acc}%</div></div>
        <div class="rc blue"><div class="rc-h">Time</div><div class="rc-v">⏱️ ${fmtTime(secs)}</div></div>
      </div>
      ${firstToday && S.me.streak > 0 ? `<div class="r-streak">🔥 <b>${S.me.streak}</b> day streak!</div>` : ''}
      ${todayXp() >= DAILY_GOAL && todayXp() - (res.xp || 0) < DAILY_GOAL ? '<div class="r-streak goal">🎯 Daily goal smashed!</div>' : ''}
      ${res.offline ? '<p class="r-offline">📶 Saved on this device. It will sync when you are back online.</p>' : ''}
      <button class="btn primary big" id="cont">Continue</button>
    </div>`;
    const c = document.getElementById('cont');
    c.onclick = exitLesson;
    c.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------ main screens
  function renderShell() {
    closeSheet();
    const me = S.me;
    const t = todayXp();
    const goalPct = Math.min(100, Math.round((t / DAILY_GOAL) * 100));
    app.className = 'shell';
    app.innerHTML = `
      <header class="topbar">
        <div class="brand"><span class="brand-ico">🦎</span><span>Lingo Loco</span></div>
        <div class="chips">
          <span class="chip streak${t > 0 ? ' lit' : ''}" title="Day streak">🔥 ${me.streak}</span>
          <span class="chip xp" title="Total XP">⭐ ${me.totalXp}</span>
          <span class="chip goal${t >= DAILY_GOAL ? ' hit' : ''}" title="Daily goal: ${t} of ${DAILY_GOAL} XP"><span class="ring" style="--p:${goalPct}"></span>${Math.min(t, DAILY_GOAL)}/${DAILY_GOAL}</span>
        </div>
      </header>
      <main id="view" class="view"></main>
      <nav class="tabs">
        ${[['learn', '🏠', 'Learn'], ['phrases', '📖', 'Phrases'], ['board', '🏆', 'Leaders'], ['me', me.avatar, 'Me']]
          .map(([k, i, l]) => `<button class="tab${S.tab === k ? ' on' : ''}" data-tab="${k}"><span class="tab-ico">${esc(i)}</span><span>${l}</span></button>`).join('')}
      </nav>`;
    app.querySelectorAll('.tab').forEach(b => {
      b.onclick = () => { if (S.tab === b.dataset.tab) return; S.tab = b.dataset.tab; sfx.tap(); renderShell(); window.scrollTo(0, 0); };
    });
    ({ learn: renderLearn, phrases: renderPhrases, board: renderBoard, me: renderMe })[S.tab]();
  }

  function seg(options, current, attr) {
    return `<div class="seg">${options.map(([k, l]) => `<button class="${current === k ? 'on' : ''}" data-${attr}="${k}">${l}</button>`).join('')}</div>`;
  }

  function renderLearn() {
    const v = document.getElementById('view');
    const bonus = S.learnTab === 'bonus';
    const units = UNITS.filter(u => !!u.bonus === bonus);
    const mainUnits = UNITS.filter(u => !u.bonus);
    const anyDone = Object.keys(S.me.lessons).length > 0;
    const current = MAIN.find(l => !done(l.id) && isUnlocked(l.id));
    let html = seg([['path', '🛤️ Main path'], ['bonus', '🎁 Bonus']], S.learnTab, 'seg');
    if (anyDone) html += '<button class="practice-card" id="practice"><span class="pc-ico">💪</span><span class="pc-txt"><b>Practice</b><small>A mixed review of everything you\'ve learned</small></span><span class="pc-xp">+10 XP</span></button>';
    if (bonus) html += '<p class="bonus-note">Bonus units are always unlocked. Jump in any time! 🎉</p>';
    units.forEach(u => {
      const unitNo = mainUnits.indexOf(u) + 1;
      const locked = !isUnlocked(u.lessons[0].id);
      const allDone = u.lessons.every(l => done(l.id));
      html += `<section class="unit" style="--c:${u.color}">
        <div class="unit-head">
          <div class="unit-txt"><div class="unit-kicker">${u.bonus ? 'BONUS' : `UNIT ${unitNo}`} · <span lang="es">${esc(u.es)}</span></div><h2>${u.emoji} ${esc(u.title)}</h2><p>${esc(u.desc)}</p></div>
          ${locked ? `<button class="jump" data-jump="${u.id}">⏩<span>Jump here</span></button>` : allDone ? '<div class="unit-done" title="Unit complete">🏆</div>' : ''}
        </div>
        <div class="path">
          ${u.lessons.map((l, i) => {
            const n = done(l.id);
            const open = isUnlocked(l.id);
            const cur = current && l.id === current.id;
            const cls = n ? 'done' : open ? (cur ? 'current' : 'open') : 'locked';
            const x = [0, 56, 76, 56, 0, -56, -76, -56][i % 8];
            const stars = Math.min(3, n);
            return `<div class="node-wrap" style="--x:${x}px">
              ${cur ? '<div class="start-bubble">START</div>' : ''}
              <button class="node ${cls}" data-lesson="${l.id}" aria-label="${esc(l.title)}${open ? '' : ' (locked)'}"><span>${open ? l.icon : '🔒'}</span></button>
              <div class="node-label">${esc(l.title)}</div>
              ${n ? `<div class="stars" title="Completed ${n} time${n === 1 ? '' : 's'}">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : ''}
            </div>`;
          }).join('')}
        </div>
      </section>`;
    });
    if (!bonus) html += '<button class="bonus-teaser" data-seg="bonus">🦘 Aussie slang & fun stuff live in <b>Bonus</b> →</button>';
    v.innerHTML = html;
    v.querySelectorAll('[data-seg]').forEach(b => { b.onclick = () => { S.learnTab = b.dataset.seg; sfx.tap(); renderLearn(); window.scrollTo(0, 0); }; });
    v.querySelectorAll('[data-lesson]').forEach(b => { b.onclick = () => lessonSheet(b.dataset.lesson); });
    v.querySelectorAll('[data-jump]').forEach(b => { b.onclick = () => jumpSheet(b.dataset.jump); });
    const p = v.querySelector('#practice');
    if (p) p.onclick = startPractice;
  }

  function lessonSheet(id) {
    const { lesson: l, unit: u } = LESSONS[id];
    const open = isUnlocked(id);
    const n = done(id);
    sfx.tap();
    const preview = l.items.slice(0, 3).map(i => `<span lang="es">${esc(i.es)}</span>`).join(' · ');
    sheet(`<div class="ls" style="--c:${u.color}">
      <div class="ls-ico">${open ? l.icon : '🔒'}</div>
      <h3>${esc(l.title)}</h3>
      <p>${esc(u.title)} · ${l.items.length} phrases</p>
      <p class="ls-preview">${preview} …</p>
      ${open
        ? `<p class="ls-sub">${n ? `Completed ${n}×. Play again for more XP!` : 'Earn up to 15 XP'}</p><button class="btn primary big" id="go">${n ? 'Play again' : 'Start'}</button>`
        : '<p class="ls-sub">Finish the lesson before this one to unlock it, or use "Jump here" on the unit.</p><button class="btn ghost big" id="go">OK</button>'}
    </div>`, el => {
      el.querySelector('#go').onclick = () => { closeSheet(); if (open) startLesson(id); };
    });
  }

  function jumpSheet(unitId) {
    const u = UNITS.find(x => x.id === unitId);
    sfx.tap();
    sheet(`<div class="ls" style="--c:${u.color}">
      <div class="ls-ico">⏩</div>
      <h3>Jump to ${esc(u.title)}?</h3>
      <p class="ls-sub">Pass a 12-question test with only 3 hearts to unlock this unit and everything before it.</p>
      <button class="btn primary big" id="go">Start test</button>
      <button class="btn ghost big" id="no">Maybe later</button>
    </div>`, el => {
      el.querySelector('#go').onclick = () => startTest(unitId);
      el.querySelector('#no').onclick = closeSheet;
    });
  }

  function renderPhrases() {
    const v = document.getElementById('view');
    const learned = UNITS.flatMap(u => u.lessons.filter(l => done(l.id)).map(l => ({ u, l })));
    let html = '<h1 class="page-title">📖 Your phrasebook</h1>';
    if (!learned.length) {
      v.innerHTML = html + '<div class="empty"><div class="empty-ico">🦎</div><p>Finish a lesson and its phrases will show up here, ready to review.</p></div>';
      return;
    }
    html += `<input class="search" id="pq" type="search" placeholder="Search Spanish or English…" value="${esc(S.phraseQ)}"><div id="plist"></div>`;
    v.innerHTML = html;
    const list = v.querySelector('#plist');
    const draw = () => {
      const q = plain(S.phraseQ);
      let out = '';
      learned.forEach(({ u, l }) => {
        const its = l.items.filter(i => !q || plain(i.es).includes(q) || plain(i.en).includes(q));
        if (!its.length) return;
        out += `<section class="pgroup" style="--c:${u.color}"><h3>${l.icon} ${esc(l.title)} <small>${esc(u.title)}</small></h3>
          ${its.map(i => `<div class="phrase"><button class="speak sm" data-say="${esc(i.es)}" aria-label="Listen">🔊</button><div>
            <div class="p-es" lang="es">${esc(i.es)}</div><div class="p-en">${esc(i.en)}</div>
            ${i.lit ? `<div class="p-lit">lit. “${esc(i.lit)}”</div>` : ''}</div></div>`).join('')}</section>`;
      });
      list.innerHTML = out || '<p class="empty-s">No matches.</p>';
      wireSpeak(list);
    };
    v.querySelector('#pq').oninput = e => { S.phraseQ = e.target.value; draw(); };
    draw();
  }

  async function renderBoard() {
    const v = document.getElementById('view');
    v.innerHTML = `<h1 class="page-title">🏆 Leaderboard</h1>${seg([['week', 'This week'], ['all', 'All time']], S.boardTab, 'board')}
      <div id="blist"><div class="loading">🦎</div></div>`;
    v.querySelectorAll('[data-board]').forEach(b => { b.onclick = () => { S.boardTab = b.dataset.board; sfx.tap(); renderBoard(); }; });
    const list = v.querySelector('#blist');
    try {
      const { players } = await api('/api/leaderboard');
      if (S.tab !== 'board' || !list.isConnected) return;
      const key = S.boardTab === 'week' ? 'weekXp' : 'totalXp';
      players.sort((a, b) => b[key] - a[key] || b.streak - a.streak || a.name.localeCompare(b.name));
      list.innerHTML = players.map((p, i) => `<div class="lb-row${p.me ? ' me' : ''}">
          <div class="lb-rank">${['🥇', '🥈', '🥉'][i] || i + 1}</div>
          <div class="lb-av">${esc(p.avatar)}</div>
          <div class="lb-name">${esc(p.name)}${p.me ? ' <small>(you)</small>' : ''}<div class="lb-streak">🔥 ${p.streak} day${p.streak === 1 ? '' : 's'}</div></div>
          <div class="lb-xp">${p[key]} XP</div>
        </div>`).join('')
        + (S.boardTab === 'week' ? '<p class="empty-s">The weekly board resets every Monday.</p>' : '')
        + (players.length < 2 ? '<p class="empty-s">Invite your mates to get some competition going! 🦘</p>' : '');
    } catch (e) {
      list.innerHTML = `<p class="empty-s">${esc(e.message)}</p>`;
    }
  }

  function renderMe() {
    const v = document.getElementById('view');
    const m = S.me;
    const learned = UNITS.flatMap(u => u.lessons).filter(l => done(l.id));
    const phrases = learned.reduce((s, l) => s + l.items.length, 0);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = fmtDay(d);
      days.push({ label: i === 0 ? 'Today' : d.toLocaleDateString('en-AU', { weekday: 'short' }), xp: m.xpByDay[k] || 0 });
    }
    const max = Math.max(DAILY_GOAL, ...days.map(d => d.xp));
    v.innerHTML = `
      <div class="me-head">
        <button class="me-av" id="av" aria-label="Change avatar">${esc(m.avatar)}</button>
        <h1>${esc(m.name)}</h1>
        <p>Tap your avatar to change it</p>
      </div>
      <div class="stats">
        <div class="stat"><div class="s-v">🔥 ${m.streak}</div><div class="s-l">Day streak</div></div>
        <div class="stat"><div class="s-v">⭐ ${m.totalXp}</div><div class="s-l">Total XP</div></div>
        <div class="stat"><div class="s-v">📚 ${learned.length}</div><div class="s-l">Lessons done</div></div>
        <div class="stat"><div class="s-v">💬 ${phrases}</div><div class="s-l">Phrases learned</div></div>
      </div>
      <h3 class="sec">Last 7 days</h3>
      <div class="week" style="--goal:${(DAILY_GOAL / max) * 100}%">
        ${days.map(d => `<div class="wd"><div class="wx">${d.xp || ''}</div><div class="wbar"><div class="${d.xp >= DAILY_GOAL ? 'hit' : ''}" style="height:${(d.xp / max) * 100}%"></div></div><div class="wl">${d.label}</div></div>`).join('')}
      </div>
      <p class="small-note center">Daily goal: ${DAILY_GOAL} XP (about 2–3 lessons)</p>
      <h3 class="sec">Settings</h3>
      <label class="toggle"><span>🔔 Sound effects</span><input type="checkbox" id="t-sfx"${settings.sfx ? ' checked' : ''}><i></i></label>
      <label class="toggle"><span>🗣️ Read Spanish out loud</span><input type="checkbox" id="t-speak"${settings.speak ? ' checked' : ''}><i></i></label>
      ${canSpeak() ? '' : '<p class="small-note">This browser has no Spanish voice, so listening exercises are switched off.</p>'}
      <button class="btn ghost big" id="logout">Log out</button>`;
    v.querySelector('#t-sfx').onchange = e => { settings.sfx = e.target.checked; saveSettings(); sfx.tap(); };
    v.querySelector('#t-speak').onchange = e => { settings.speak = e.target.checked; saveSettings(); if (e.target.checked) speak('¡Hola!'); };
    v.querySelector('#av').onclick = avatarSheet;
    v.querySelector('#logout').onclick = async () => {
      try { await api('/api/logout', { method: 'POST', body: {} }); } catch { /* still log out locally */ }
      S.me = null;
      renderAuth();
    };
  }

  function avatarSheet() {
    sfx.tap();
    sheet(`<div class="ls"><h3>Pick your avatar</h3><div class="avatars">${AVATARS.map(a => `<button class="av${a === S.me.avatar ? ' sel' : ''}" data-a="${a}">${a}</button>`).join('')}</div></div>`, el => {
      el.querySelectorAll('.av').forEach(b => {
        b.onclick = async () => {
          try { const r = await api('/api/avatar', { method: 'POST', body: { avatar: b.dataset.a } }); S.me = r.me; closeSheet(); renderShell(); }
          catch (e) { toast(e.message); }
        };
      });
    });
  }

  // ------------------------------------------------------------ sign up / log in
  function renderAuth(msg) {
    L = null;
    document.removeEventListener('keydown', onLessonKey);
    closeSheet();
    const recent = store.get('names', []);
    const inviteFromLink = (location.hash.match(/invite=([^&]+)/) || [])[1];
    let mode = inviteFromLink || !recent.length ? 'signup' : 'login';
    let avatar = pick(AVATARS);
    app.className = 'auth';

    function draw() {
      const signup = mode === 'signup';
      app.innerHTML = `<div class="auth-card">
        <div class="mascot">🦎</div>
        <div class="speech">${signup ? '¡Hola! Ready to learn some Spanish, mate?' : '¡Hola de nuevo! Welcome back!'}</div>
        <h1 class="logo">Lingo Loco</h1>
        ${msg ? `<p class="auth-msg">${esc(msg)}</p>` : ''}
        ${seg([['signup', "I'm new"], ['login', 'I have an account']], mode, 'mode')}
        <form id="f" novalidate>
          ${!signup && recent.length ? `<div class="recent">${recent.map(n => `<button type="button" class="chip-btn" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
          <label>Your name<input name="name" maxlength="20" required autocomplete="username" autocapitalize="words" placeholder="e.g. Sam"></label>
          ${signup ? `<div class="lbl">Pick an avatar</div><div class="avatars">${AVATARS.map(a => `<button type="button" class="av${a === avatar ? ' sel' : ''}" data-a="${a}">${a}</button>`).join('')}</div>` : ''}
          <label>4-digit PIN<input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="${signup ? 'new-password' : 'current-password'}" placeholder="••••"></label>
          ${signup ? `<label>Invite code<input name="invite" required autocapitalize="off" autocomplete="off" value="${esc(decodeURIComponent(inviteFromLink || ''))}"></label>
            <p class="small-note">Ask whoever sent you the link for the invite code. Your PIN is like a phone unlock code, so pick one you'll remember.</p>` : ''}
          <p class="auth-err" id="err" role="alert"></p>
          <button class="btn primary big" type="submit" id="go">${signup ? "Let's go! 🚀" : 'Log in'}</button>
        </form>
      </div>`;
      const f = app.querySelector('#f');
      const nameIn = f.querySelector('input[name="name"]');
      const pinIn = f.querySelector('input[name="pin"]');
      const inviteIn = f.querySelector('input[name="invite"]');
      const err = app.querySelector('#err');
      app.querySelectorAll('[data-mode]').forEach(b => { b.onclick = () => { mode = b.dataset.mode; msg = ''; draw(); }; });
      app.querySelectorAll('.chip-btn').forEach(b => { b.onclick = () => { nameIn.value = b.dataset.n; pinIn.focus(); }; });
      app.querySelectorAll('.av').forEach(b => {
        b.onclick = () => { avatar = b.dataset.a; app.querySelectorAll('.av').forEach(x => x.classList.toggle('sel', x === b)); sfx.tap(); };
      });
      pinIn.oninput = () => { pinIn.value = pinIn.value.replace(/\D/g, '').slice(0, 4); };
      f.onsubmit = async e => {
        e.preventDefault();
        err.textContent = '';
        const name = nameIn.value.trim();
        const pin = pinIn.value;
        if (!name) { err.textContent = 'Type your name.'; return nameIn.focus(); }
        if (!/^\d{4}$/.test(pin)) { err.textContent = 'Your PIN is 4 numbers.'; return pinIn.focus(); }
        const body = signup ? { name, pin, avatar, invite: inviteIn.value.trim() } : { name, pin };
        const go = app.querySelector('#go');
        go.disabled = true;
        try {
          const r = await api(signup ? '/api/signup' : '/api/login', { method: 'POST', body });
          S.me = r.me;
          track(signup ? 'sign_up' : 'login', { method: 'pin' });
          store.set('names', [r.me.name, ...recent.filter(n => n.toLowerCase() !== r.me.name.toLowerCase())].slice(0, 5));
          if (inviteFromLink) history.replaceState(null, '', location.pathname);
          S.tab = 'learn';
          await flushPending();
          renderShell();
          if (signup) { sfx.done(); toast(`¡Bienvenido, ${r.me.name}! Tap START to begin 🚀`); }
        } catch (e2) {
          err.textContent = e2.message;
          go.disabled = false;
          sfx.bad();
        }
      };
    }
    draw();
  }

  // ------------------------------------------------------------ boot
  async function refreshMe() {
    try { const r = await api('/api/me'); S.me = r.me; return true; } catch { return false; }
  }

  async function boot() {
    try {
      const r = await api('/api/me');
      S.me = r.me;
      await flushPending();
      renderShell();
    } catch (e) {
      if (e.status === 401) return renderAuth();
      app.className = 'auth';
      app.innerHTML = `<div class="auth-card"><div class="mascot">🦎</div><h1 class="logo">Lingo Loco</h1>
        <p class="auth-msg">${esc(e.message)}</p><button class="btn primary big" id="retry">Try again</button></div>`;
      document.getElementById('retry').onclick = boot;
    }
  }

  window.addEventListener('online', async () => {
    if (S.me && (await flushPending()) && !L) renderShell();
  });
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || !S.me || L || document.querySelector('.sheet-wrap')) return;
    await flushPending();
    if (await refreshMe() && !L && S.me) renderShell();
  });

  boot();
})();
