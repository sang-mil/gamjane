{
const $ = s => document.querySelector(s), cv = $('#c'), g = cv.getContext('2d'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), T = () => performance.now() / 1000;
const MOODS = ['happy', 'tired', 'lid', 'sulk', 'wow', 'poke'], COLORS = ['#78B8FF', '#A9E06F', '#F5A3D7', '#FFC93C', '#C6A6F2'];
let opt = {}, bag = [], lang = 'ko', speed = 1, cur = { x: -999, y: -999 }, idle = 0, typing = false, typed = 0, workStart = T(), W = innerWidth, H = innerHeight, drag = null, menuOn = false, awaySince = 0;

/* ---------- 감자 한 마리 ---------- */
const make = (id, name, color) => ({ id, name, color, x: 0, y: 0, vy: 0, home: 0, tx: null, then: null, mood: null, until: 0, lid: false, sink: 0, lift: 0, liftTo: 0, face: 1, back: false, wantBack: false, squash: 0, sv: 0, lag: 0, lv: 0, tilt: 0, tv: 0, open: 0, voice: false, hot: false, call: 0, away: 'ok', blink: rnd(1, 4), say: null, pokes: [], seed: Math.random() * 9, going: false });
const me = make('me', '나', '#FF9466'), pal = make('pal', '친구', '#78B8FF'); let here = [me], nextVisit = T() + rnd(50, 90);
const friends = () => here.filter(c => c !== me && c !== pal && !c.going);
const say = (c, key, s = 2.6, i = Words.pick(key)) => { c.say = { text: Words.line(lang, key, i), until: T() + s }; if (c === me) emit({ t: 'say', k: key, i }); };
const jump = (c, v = 330) => { if (c.y <= 0) { c.vy = v; c.y = .1; } c.liftTo = 1; c.liftEnd = T() + .55; if (c === me) emit({ t: 'jump', v }); };
const lidTo = (c, v) => { c.lid = v; if (v) { c.mood = null; c.wantBack = false; } if (c === me) quietMic(); };
function feel(c, k, sec) {
  if (k !== 'lid' && c.lid) lidTo(c, false); if (k !== 'sulk') c.wantBack = false; if (k !== 'poke' && c.then) { c.tx = c.home; c.then = null; }
  if (k === 'happy') { c.mood = 'happy'; c.until = T() + (sec || 25); jump(c, 240); say(c, 'happy'); }
  if (k === 'tired') { c.mood = 'tired'; c.until = T() + (sec || 60); say(c, 'tired'); }
  if (k === 'lid') { lidTo(c, !c.lid); if (!c.lid) say(c, 'out'); }
  if (k === 'sulk') { c.mood = 'sulk'; c.until = T() + (sec || 30); c.wantBack = true; say(c, 'sulk'); }
  if (k === 'wow') { c.mood = null; jump(c, 430); c.wow = T() + .9; say(c, 'wow', 1.6); }
  if (k === 'poke') { const o = here.filter(x => x !== c && !x.going).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0]; if (!o) return say(c, 'alone'); if (c.then) return; if (o !== pal) emit({ t: 'poke', to: o.id }); visit(c, o); }
}
function visit(c, o) {                                   // 총총 가서 박스를 툭 친다
  if (c.then) return; const gap = 172 * opt.size, side = c.x < o.x ? -1 : 1; if (c !== me || c.mood !== 'tired') c.mood = null; c.tx = clamp(o.x + side * gap, 60, W - 60);
  c.then = () => { c.then = null; c.tilt = 0; c.tv = -side * 5; setTimeout(() => { o.tv += -side * 3.4; o.sv += 1.2; if (o === me || o === pal) react(o, c); }, 140); setTimeout(() => { if (!c.then) c.tx = c.home; }, 2300); };
}
function react(o, from) {                                // 맞은 쪽의 반응은 그 사람 컴퓨터가 정해서 알린다
  if (o.lid) { if (o === me) emit({ t: 'knock', to: from.id }); from.say = { text: Words.line(lang, 'knock', 0), until: T() + 2.6 }; return; }
  if (o === me) { jump(o, 260); say(o, 'poked'); return; }
  const r = Math.random(); if (r < .4) { jump(o, 260); say(o, 'glad'); } else if (r < .65) { o.mood = 'happy'; o.until = T() + 14; jump(o, 200); say(o, 'glad'); } else if (r < .85) { o.mood = 'sulk'; o.wantBack = true; o.until = T() + 12; say(o, 'nah'); } else { lidTo(o, true); o.lidEnd = T() + 14; }
}
function clicked(c) {
  const t = T(); if (c !== me && c !== pal) { feel(me, 'poke'); return; }
  if (c.lid) { c.tv += rnd(-3, 3); c.pokes = c.pokes.filter(x => t - x < 3); c.pokes.push(t); if (c.pokes.length >= 3) { c.pokes = []; lidTo(c, false); say(c, 'ok'); } return; }
  c.pokes = c.pokes.filter(x => t - x < 4); c.pokes.push(t); if (c.pokes.length >= 5) { c.pokes = []; feel(c, 'sulk', 15); } else { c.sv += 1.6; jump(c, 190); if (c.pokes.length === 1) say(c, 'hey', 1.8); }
}

/* ---------- 친구와 잇기 ---------- */
let net = null, code = null, myId = '', err = '', lastSent = '', lastSentAt = 0, meet = 0;
const emit = d => net?.send('event', d);
const stateOf = () => ({ n: opt.name || Words.UI[lang].friend, c: opt.color, m: me.mood, l: me.lid, b: me.wantBack, o: me.open, v: me.voice, x: me.hot, k: call, a: me.away });
function pushState(to) { if (!net) return; const s = stateOf(), j = JSON.stringify(s), t = T(); if (to) return net.send('state', s, to); if (j !== lastSent && t - lastSentAt > .06 || t - lastSentAt > 5) { lastSent = j; lastSentAt = t; net.send('state', s); } }
function got(kind, d, id) {                              // 친구가 보낸 값은 모양을 확인하고만 쓴다
  const c = here.find(x => x.id === id); if (!c || !d || typeof d !== 'object') return;
  if (kind === 'state') {
    c.name = Garden.text(d.n, 8) || Words.UI[lang].friend; if (/^#[0-9a-f]{6}$/i.test(d.c)) c.color = d.c; c.open = d.o === 2 ? 2 : d.o ? 1 : 0; c.voice = !!d.v; c.hot = !!d.x; c.away = ['bored', 'left'].includes(d.a) ? d.a : 'ok';
    if (!!d.l !== c.lid) lidTo(c, !!d.l); c.mood = ['happy', 'tired', 'sulk'].includes(d.m) ? d.m : null; c.until = Infinity; c.wantBack = !!d.b; const was = c.call; c.call = d.k === 1 || d.k === 2 ? d.k : 0; if (was !== c.call) report();
  }
  if (kind === 'event') {
    if (d.t === 'say' && Object.hasOwn(Words.SAY.ko, d.k)) c.say = { text: Words.line(lang, d.k, Number.isInteger(d.i) && d.i >= 0 ? d.i : 0), until: T() + 2.6 };
    if (d.t === 'jump') { if (d.v > 400) c.wow = T() + .9; jump(c, clamp(+d.v || 200, 100, 430)); }
    if (d.t === 'knock' && d.to === myId) me.say = { text: Words.line(lang, 'knock', 0), until: T() + 2.6 };
    if (d.t === 'poke') { const o = d.to === myId ? me : here.find(x => x.id === d.to); if (o && o !== c) visit(c, o); }
  }
  if (kind === 'plant' && id === lead()) { const p = Garden.accept(d); if (p && call && c.call) { if (root && root.id !== p.id) dig(); if (!root) planted(p); root = p; if (d.ev === 'laugh') laughed(); } }
  if (kind === 'dig' && id === lead() && root && d.id === root.id && call) dig();
}
function joined(id) {
  if (here.some(c => c.id === id)) return; if (here.includes(pal)) here = here.filter(c => c !== pal); const c = make(id, Words.UI[lang].friend, COLORS[friends().length % COLORS.length]); here.push(c); c.x = me.home < W / 2 ? W + 90 : -90; arrange(); c.say = { text: Words.line(lang, 'hi', Words.pick('hi')), until: T() + 4 }; err = ''; pushState(id); report();
}
function left(id) { const c = here.find(x => x.id === id); if (!c) return; sound.get(id)?.remove(); sound.delete(id); c.going = true; c.call = 0; c.voice = false; c.tx = c.home < W / 2 ? -110 : W + 110; c.say = { text: Words.line(lang, 'bye', Words.pick('bye')), until: T() + 3 }; c.then = () => { here = here.filter(x => x !== c); arrange(); practice(); }; report(); }
function arrange() { const k = 205 * opt.size, dir = me.home > W / 2 ? -1 : 1; let i = 0; for (const c of here) if (c !== me && !c.going) { const h = clamp(me.home + dir * k * (++i + (i > 0 ? .45 : 0)), 60, W - 60); if (Math.abs(h - c.home) > 2) { c.home = h; if (!c.then) c.tx = h; } } }
async function join(v) {
  const nc = v === 'new' ? Net.newCode() : Net.cleanCode(v); if (!nc) { err = 'code'; return report(); } if (nc === code) return; await leaveRoom(); code = nc; err = ''; const mine = ++meet;
  net = Net.enter(code, { relays: opt.relays, turn: opt.turn, on: { message: got, join: joined, leave: left, stream: hearFriend, error: e => { if (mine !== meet) return; err = e; report(); } } }); desk.send('set', { code }); report(); try { myId = await net.self(); } catch { }
}
async function leaveRoom(forget) { if (call) await hang(); const n = net; net = null; code = null; meet++; for (const c of friends()) left(c.id); if (forget) desk.send('set', { code: null }); report(); await n?.leave(); }
let lastReport = ''; function report() { const s = { code, call, err, people: friends().map(c => ({ n: c.name, c: c.color, k: c.call })), stage: root ? Garden.stage(root) : -1, min: root ? Math.floor((root.talk + root.quiet) / 60) : 0 }, j = JSON.stringify(s); if (j !== lastReport) { lastReport = j; desk.send('status', s); paint(); } }

/* ---------- 통화: 1 = 목소리도 보냄, 2 = 다른 앱으로 통화 중(입 모양만) ---------- */
let call = 0, mic = null, ear = null; const sound = new Map(), buf = new Float32Array(1024);
async function dial() {
  if (call || !net) return; try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } }), ac = new AudioContext(), an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an); mic = { stream, ac, an }; ear = makeEar(); call = opt.mode; stream.getAudioTracks()[0].onended = () => hang(); quietMic(); say(me, 'call'); if (call === 1) await net.voice(stream);
  } catch { say(me, 'nomic', 4); err = 'mic'; } report();
}
async function hang() { if (!call) return; dig(); call = 0; const m = mic; mic = ear = null; me.open = 0; me.voice = me.hot = false; await net?.voice(null); m?.stream.getTracks().forEach(t => t.stop()); m?.ac.close(); pushState(); report(); }
function quietMic() { const t = mic?.stream.getAudioTracks()[0]; if (t) t.enabled = !me.lid; }                     // 뚜껑을 닫으면 정말 음소거
function hearFriend(stream, id) { sound.get(id)?.remove(); const a = document.createElement('audio'); a.srcObject = stream; a.autoplay = true; a.volume = opt.vol / 100; document.body.append(a); sound.set(id, a); }
function listen(t) { if (!mic) return; mic.an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const r = ear.step(20 * Math.log10(Math.sqrt(s / 1024) + 1e-6), t); me.open = me.lid ? 0 : r.open; me.voice = !me.lid && r.voice; me.hot = !me.lid && r.hot; }

/* ---------- 함께 키우기 ---------- */
let root = null, rootX = 0, rootPop = 0, lonely = 0, plantAt = 0, babies = [];
const inCall = () => [me, ...friends()].filter(c => c.call || c === me && call);
const lead = () => inCall().map(c => c === me ? myId : c.id).sort()[0];                                             // 한 사람만 세고 나머지는 받아 적는다. 그래야 모두 같은 감자를 캔다
function planted(p) { root = p; rootPop = 1; if (p.talk < 5) say(me, 'plant'); report(); }
function laughed() { rootPop = 1; say(me, 'ha', 1.8); }
function tend(t, dt) {
  const L = inCall(); if (!call || L.length < 2) { if (root) { lonely += dt; if (lonely > 20 || !call) dig(); } return; } lonely = 0;
  if (!myId || lead() !== myId) return; if (!root) planted(Garden.create('g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), Date.now()));
  const was = Garden.stage(root), ev = Garden.step(root, L.map(c => ({ id: c === me ? myId : c.id, voice: c.voice, hot: c.hot })), dt * speed); if (ev === 'laugh') laughed();
  if (ev === 'laugh' || Garden.stage(root) !== was || t > plantAt) { plantAt = t + 1.5; if (Garden.stage(root) !== was) rootPop = 1; net.send('plant', { ...root, ev }); report(); }
  if (Garden.full(root)) { net.send('plant', { ...root }); net.send('dig', { id: root.id }); dig(); }
}
let company = []; function dig() {                       // 통화가 끝나면 캔다
  if (!root) return; const p = Garden.harvest(root, { names: company, hour: new Date().getHours() }); root = null; lonely = 0; company = []; report(); if (!p) return say(me, 'small', 3);
  desk.send('dug', p); say(me, 'dug', 5); const b = nest(p); b.x = rootX; b.y = 6; b.vy = 420; b.fresh = T() + 5;
}
const nest = p => { let b = babies.find(x => x.p.id === p.id); if (!b) { b = { p, x: 0, y: 0, vy: 0, squash: 0, sv: 0, blink: rnd(1, 5), hop: T() + rnd(4, 30) }; babies.unshift(b); babies = babies.slice(0, 4); } b.p = p; return b; };
function moveBaby(b, i, t, dt) {
  const dir = me.home > W / 2 ? 1 : -1, far = me.home + dir * (150 + 58 * i) * opt.size, goal = far > 20 && far < W - 20 ? far : me.home - dir * (150 + 58 * i) * opt.size, d = goal - b.x, hopping = b.y > 0 || b.vy > 0;
  if (hopping) { b.vy -= 1500 * dt; b.y += b.vy * dt; b.x += clamp(d * 3, -170, 170) * dt; if (b.y <= 0) { b.y = 0; b.sv += clamp(-b.vy / 260, 0, 2); b.vy = 0; } } else if (Math.abs(d) > 4) { b.vy = 150; b.y = .1; } else if (t > b.hop) { b.hop = t + rnd(8, 40); b.vy = 170; b.y = .1; }
  b.sv += (-b.squash * 380 - b.sv * 17) * dt; b.squash = clamp(b.squash + b.sv * dt, -.12, .2); if (t > b.blink + .13) b.blink = t + rnd(2, 6);
}

/* ---------- 알아서 티 내기 ---------- */
function auto(t, dt) {
  typed = typing ? Math.min(40, typed + dt) : Math.max(0, typed - dt * .5); const s = call && idle < 3600 ? 'ok' : idle > 900 ? 'left' : idle > 300 ? 'bored' : 'ok';
  if (s !== me.away) { if (s === 'ok') { jump(me, 380); me.wow = t + .8; say(me, me.away === 'left' ? 'late' : 'back'); workStart = t; } me.away = s; } if (idle > 120) workStart = t;
  if (!me.mood && !me.lid && typed > 25) { me.mood = 'happy'; me.until = t + 20; typed = 0; }
  if (t - workStart > 3000 && !me.lid && !call) { workStart = t; me.mood = 'tired'; me.until = t + 90; say(me, 'sat', 5); }
  if (here.includes(pal)) { if (pal.lidEnd && t > pal.lidEnd) { pal.lidEnd = 0; if (pal.lid) { lidTo(pal, false); say(pal, 'out'); } } if (t > nextVisit) { nextVisit = t + rnd(240, 540); if (idle < 60 && !drag && !pal.lid && !pal.wantBack) visit(pal, me); } }
}
function look(c, t) {
  const kind = c.mood === 'happy' ? 'bloom' : c.mood === 'tired' ? 'wilt' : c.away === 'left' ? 'many' : c.away === 'bored' ? 'wilt' : 'up'; if (t > c.blink + .13) c.blink = t + rnd(2.4, 5);
  const sleepy = c.away !== 'ok', wow = t < (c.wow || 0), dx = cur.x - c.x, dy = cur.y - (H - 110 * opt.size), d = Math.hypot(dx, dy) || 1, near = Math.min(1, d / 160);
  return { kind, sleepy, eyes: !wow && (sleepy || t > c.blink) ? 'closed' : 'open', open: wow || drag?.c === c ? 2 : c.open || (c.say && t < c.say.until && !c.wantBack && !c.call && !(c === me && call) ? (Math.sin((c.say.until - t) * 17) > .2 ? 1 : 0) : 0), gx: dx / d * 3.2 * near, gy: dy / d * 2.4 * near };
}

/* ---------- 움직임 ---------- */
function move(c, t, dt) {
  const k = opt.size, px = c.x; if (c.mood && t > c.until) { c.mood = null; c.wantBack = false; }
  if (drag?.c === c && drag.on) { c.x = clamp(cur.x + drag.ox, 50, W - 50); c.y = clamp(H - cur.y + drag.oy, 0, H - 230 * k); c.vy = 0; c.tx = null; c.then = null; }
  else {
    if (c.y > 0 || c.vy > 0) { c.vy -= 1500 * dt; c.y += c.vy * dt; if (c.y <= 0) { c.sv += clamp(-c.vy / 260, 0, 2.6); c.y = 0; c.vy = 0; } }
    if (c.tx !== null) { const d = c.tx - c.x; if (Math.abs(d) < 3) { c.x = c.tx; c.tx = null; c.then?.(); } else { c.x += Math.sign(d) * Math.min(Math.abs(d), (c.going || Math.abs(d) > 500 ? 260 : 150) * k * dt * (c.y > 0 ? 1.5 : .35)); if (c.y <= 0) { c.vy = 170; c.y = .1; } } }
  }
  const spr = (v, s, kk, dd) => { s += (-v * kk - s * dd) * dt; return [v + s * dt, s]; }; [c.squash, c.sv] = spr(c.squash, c.sv, 380, 17); c.squash = clamp(c.squash, -.12, .16); [c.tilt, c.tv] = spr(c.tilt, c.tv, 260, 13);
  const bob = c === me && typing && !c.lid && !c.wantBack && !call ? (Math.sin(t * 15) > 0 ? .5 : 0) : 0; if (t > (c.liftEnd || 0)) c.liftTo = 0; c.lift += (Math.max(c.liftTo, bob, c.open * .3) - c.lift) * Math.min(1, dt * 22);
  const deep = c.lid ? 1 : c.mood === 'tired' || c.away !== 'ok' ? .2 : 0; c.sink += (deep - c.sink) * Math.min(1, dt * 11); if (Math.abs(c.sink - deep) < .012) c.sink = deep;
  const vx = (c.x - px) / Math.max(dt, .001); c.lv += ((clamp(-vx * .0011, -.6, .6) + Math.sin(t * 1.3 + c.seed) * .035 - c.lag) * 90 - c.lv * 9) * dt; c.lag += c.lv * dt;             // 새싹은 몸보다 늦게 따라온다
  if (c.wantBack !== c.back) { c.face -= dt * 7; if (c.face <= 0) { c.face = 0; c.back = c.wantBack; } } else c.face = Math.min(1, c.face + dt * 7);
}
function bubble(text, cx, y) {
  g.font = '18px Jua, "Malgun Gothic", sans-serif'; const w = g.measureText(text).width + 26, x = clamp(cx, w / 2 + 6, W - w / 2 - 6); y = Math.max(20, y - 18); g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = '#FFFDF8'; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x - w / 2, y - 18, w, 36, 11); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(cx - 7, y + 17); g.lineTo(cx, y + 27); g.lineTo(cx + 7, y + 17); g.fill(); g.beginPath(); g.moveTo(cx - 7, y + 18.5); g.lineTo(cx, y + 27); g.lineTo(cx + 7, y + 18.5); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1);
}
function draw(c, t) {
  const L = look(c, t), k = opt.size; g.save(); g.translate(c.x, H - c.y - 2); g.rotate(c.tilt * .5); g.scale(k * Math.max(.04, c.face), k);
  potato(g, { name: c === me ? opt.name || Words.UI[lang].me : c.name, color: c === me ? opt.color : c.color, kind: L.kind, open: L.open, eyes: L.eyes, gx: L.gx, gy: L.gy, sink: c.sink, lift: c.lift, back: c.back, lag: c.lag, squash: c.squash }); g.restore();
  if (L.sleepy && !c.lid && !c.back) { g.font = `${22 * k}px Jua`; g.textAlign = 'center'; g.lineJoin = 'round'; for (let i = 0; i < 2; i++) { const a = (t * .35 + i * .5) % 1, x = c.x + (58 + a * 26) * k, y = H - (120 + a * 60) * k; g.globalAlpha = Math.sin(a * Math.PI); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#FFFFFF'; g.strokeText('z', x, y); g.fillText('z', x, y); } g.globalAlpha = 1; }
  if (c.say && t < c.say.until && !(menuOn && c === me)) bubble(c.say.text, c.x, H - ((c.sink > .5 ? 158 : L.kind === 'bloom' ? 236 : 212) * k + c.y + 14 + c.lift * 34 * k));
}
let last = T();
function frame() {
  requestAnimationFrame(frame); const t = T(), raw = t - last; if (raw < .03) return; last = t; const dt = Math.min(.05, raw), r = devicePixelRatio || 1;
  if (innerWidth !== W || innerHeight !== H || cv.width !== Math.round(W * r)) { W = innerWidth; H = innerHeight; cv.width = Math.round(W * r); cv.height = Math.round(H * r); me.home = clamp(me.home, 60, W - 60); me.x = clamp(me.x, 60, W - 60); arrange(); }
  listen(t); auto(t, dt); for (const c of [...here]) move(c, t, dt); tend(t, Math.min(1, raw)); for (const c of inCall()) if (c !== me && !company.includes(c.name)) company.push(c.name); pushState();
  if (here.includes(pal) && !me.then && !pal.then && me.tx === null && pal.tx === null && !drag && Math.abs(pal.x - me.x) < 200 * opt.size) arrange();
  const by = friends().filter(c => c.call)[0]; if (root && by) { const x = (me.home + by.home) / 2; rootX += (x - rootX) * (rootX ? Math.min(1, dt * 4) : 1); } rootPop = Math.max(0, rootPop - dt * 1.6);
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); if (root && rootX) { const k = opt.size * 1.1; g.save(); g.translate(rootX, H - 2); g.scale(k, k); plant(g, Garden.stage(root), Math.sin(t * 1.4) * .05 + Math.sin(t * 22) * rootPop * .12, Math.sin(rootPop * Math.PI)); g.restore(); }
  if (opt.babies) babies.forEach((b, i) => { moveBaby(b, i, t, dt); g.save(); g.translate(b.x, H - b.y - 2); g.scale(opt.size, opt.size); baby(g, b.p, { squash: b.squash, sway: Math.sin(t * 1.5 + i) * .05, blink: t > b.blink }); g.restore(); });
  for (const c of [...here].reverse()) draw(c, t); hover(t);
}

/* ---------- 마우스와 메뉴 ---------- */
const hit = () => here.find(c => { const k = opt.size, y = H - cur.y - c.y; return Math.abs(cur.x - c.x) < (y < 110 * k ? 92 : 58) * k && y > 0 && y < (c.sink > .5 ? 145 : 200) * k; });
let isOver = null;
function hover(t) {
  const h = hit(); let v = !!drag || !!h; if (menuOn) { const b = $('#panel').getBoundingClientRect(), i = (m, low) => cur.x > b.left - m && cur.x < b.right + m && cur.y > b.top - m && cur.y < low; if (i(0, b.bottom)) v = true; if (i(14, H) || h === me) awaySince = t; else if (t - awaySince > 1.2) closeMenu(); }
  if (v !== isOver) { isOver = v; desk.send('over', v); document.body.style.cursor = v ? 'grab' : 'default'; }
}
const point = e => { cur = { x: e.clientX, y: e.clientY }; };
addEventListener('pointerdown', e => { if (e.target.closest('#panel')) return; point(e); const c = hit(); if (!c) return closeMenu(); if (e.button === 2) return openMenu(); if (e.button) return; drag = { c, sx: e.clientX, sy: e.clientY, ox: c.x - e.clientX, oy: -(H - e.clientY) + c.y, on: false }; cv.setPointerCapture?.(e.pointerId); });
addEventListener('pointermove', e => { point(e); if (drag && !drag.on && (drag.c === me || drag.c === pal) && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) { drag.on = true; closeMenu(); say(drag.c, 'up', 1.6); } });
const drop = () => { if (!drag) return; const { c, on } = drag; drag = null; if (!on) return clicked(c); c.home = c.x; if (c.y > 90) c.wow = T() + .7; if (c === me) { desk.send('set', { x: me.home / W }); arrange(); } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('contextmenu', e => e.preventDefault());
function openMenu() { menuOn = true; awaySince = T(); const p = $('#panel'); p.hidden = false; paint(); p.style.left = clamp(me.x - 144, 8, W - 296) + 'px'; p.style.top = Math.max(4, H - 215 * opt.size - p.offsetHeight - 10) + 'px'; }
function closeMenu() { menuOn = false; $('#panel').hidden = true; }
function paint() { const u = Words.UI[lang]; $('#moods').innerHTML = MOODS.map((k, i) => `<button data-k="${k}">${u[k]}<small>Ctrl+Alt+${i + 1}</small></button>`).join(''); $('#call').hidden = !code; $('#call').textContent = call ? u.hang : u.call; $('#house').textContent = u.house; $('#quit').textContent = u.quit; }
$('#moods').onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k) { closeMenu(); feel(me, k); } }; $('#call').onclick = () => { closeMenu(); call ? hang() : dial(); }; $('#house').onclick = () => { closeMenu(); desk.send('cmd', { house: true }); }; $('#quit').onclick = () => desk.send('cmd', { quit: true });

/* ---------- 시작 ---------- */
function practice() { const want = opt.practice && !friends().length, is = here.includes(pal); if (want && !is) { pal.name = Words.UI[lang].friend; here.push(pal); pal.x = me.home < W / 2 ? W + 80 : -80; pal.lid = false; arrange(); say(pal, 'hi', 4); } else if (!want && is) here = here.filter(c => c !== pal); }
function apply(o) { const re = o.size !== opt.size; opt = o; for (const a of sound.values()) a.volume = opt.vol / 100; if (re) arrange(); practice(); }
desk.on('cursor', p => { cur = p; }); desk.on('sense', s => { idle = s.idle; typing = s.typing; }); desk.on('opt', apply); desk.on('bag', b => { bag = b; });
desk.on('cmd', async c => { if (MOODS.includes(c.mood)) feel(me, c.mood); if ('call' in c) c.call ? dial() : hang(); if (c.join) join(c.join); if (c.leave) leaveRoom(true); if (c.bye) leaveRoom(); });
desk.hello().then(h => {
  lang = Words.lang(h.locale); document.documentElement.lang = lang; speed = h.speed; const { x } = h.opt; me.home = me.x = clamp((x ?? .8) * W, 60, W - 60); me.y = H - 260; opt = { ...h.opt, practice: false }; for (const p of h.bag.slice(-3)) { const b = nest(p); b.x = me.home; }
  paint(); say(me, x === null ? 'first' : 'start', x === null ? 8 : 3); if (x === null) desk.send('set', { x: me.home / W }); setTimeout(() => apply({ ...opt, practice: h.opt.practice }), 1500); if (h.opt.code) join(h.opt.code); report(); frame();
});
self.gamjane = { me, get here() { return here; }, get root() { return root; }, get call() { return call; }, get babies() { return babies; }, feel, join, dial, hang, sense: (i, y) => { idle = i; typing = y; }, get id() { return myId; }, get code() { return code; }, get err() { return err; }, get sounds() { return sound; }, get over() { return isOver; }, get menu() { return menuOn; } };
}
