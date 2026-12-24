// README와 릴리스에 쓰는 그림을 앱과 같은 그림 코드로 그린다. 쓰는 법: node scripts/art.mjs (크롬 위치는 CHROME으로 바꾼다)
import { chromium } from 'playwright-core'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), b = await chromium.launch({ executablePath: process.env.CHROME || undefined, channel: process.env.CHROME ? undefined : 'chrome' }), p = await b.newPage();
await p.setContent('<style>@font-face{font-family:Jua;src:url(data:font/ttf;base64,' + fs.readFileSync(path.join(root, 'assets/font/Jua-Regular.ttf'), 'base64') + ')}</style><p style="font-family:Jua">감자</p>'); await p.addScriptTag({ path: path.join(root, 'src/shared/potato.js') }); await p.evaluate(() => document.fonts.load('40px Jua', '감자네').then(() => document.fonts.ready));
const draw = (name, w, h, f, arg) => p.evaluate(async ([w, h, f, arg]) => {
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); g.beginPath(); g.roundRect(0, 0, w, h, 22); g.clip();
  const K = {
    fill: (c, x = 0, y = 0, a = w, b = h) => { g.fillStyle = c; g.fillRect(x, y, a, b); },
    text: (s, x, y, size, color = INK, align = 'center', max = 0) => { g.font = `${size}px Jua`; g.textAlign = align; g.textBaseline = 'alphabetic'; if (max && g.measureText(s).width > max) g.font = `${size * max / g.measureText(s).width}px Jua`; g.fillStyle = color; g.fillText(s, x, y); },
    box: (x, y, k, o = {}) => { g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(k * (o.face || 1), k); potato(g, { name: '', color: '#FFC93C', kind: 'up', open: 0, eyes: 'open', gx: 0, gy: 0, sink: 0, lift: 0, back: false, lag: 0, squash: 0, ...o }); g.restore(); },
    baby: (x, y, k, id, kind, size = 2, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(k, k); baby(g, { id, kind, size }); g.restore(); },
    plant: (x, y, k, s, a = 0) => { g.save(); g.translate(x, y); g.scale(k, k); plant(g, s, a, 0); g.restore(); },
    say: (s, x, y, size = 20) => { g.font = `${size}px Jua`; const a = g.measureText(s).width / 2 + size * .7, b = size; g.lineWidth = size * .16; g.strokeStyle = INK; g.fillStyle = '#FFFDF8'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 9, y + b - 1); g.lineTo(x, y + b + 13); g.lineTo(x + 9, y + b - 1); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - a, y - b, a * 2, b * 2, b * .6); g.fill(); g.stroke(); g.fillRect(x - 7.5, y + b - 4, 15, 5); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); },
    pill: (s, x, y, size, bg) => { g.font = `${size}px Jua`; const a = g.measureText(s).width / 2 + size * .6; g.fillStyle = bg; g.beginPath(); g.roundRect(x - a, y - size * .8, a * 2, size * 1.6, size * .8); g.fill(); K.text(s, x, y + size * .36, size); },
    line: (y, t = 5) => { g.fillStyle = INK; g.fillRect(0, y, w, t); }
  };
  new Function('g', 'w', 'h', 'K', 'T', f)(g, w, h, K, arg); return c.toDataURL('image/png').split(',')[1];
}, [w, h, f, arg]).then(d => fs.writeFileSync(path.join(root, 'docs/art', name + '.png'), Buffer.from(d, 'base64')));
const TXT = {
  ko: { size: 84, big: ['통화는 끝나도', '감자는 남네.'], me: '민수', pal: '지현', a: '벌써 두 시간이네.', b: '더 떠드네.', dates: ['12월 3일 · 42분', '12월 9일 · 7분', '12월 14일 · 45분', '12월 20일 · 25분'], growT: '주고받는 말이 물이 돼요', grow: ['심기', '싹', '잎', '큰 잎', '꽃'], min: ['통화 시작', '20초쯤', '2분쯤', '5분쯤', '12분쯤'], moodT: '얼굴 대신 새싹과 박스가 말해요', mood: ['신남', '지침', '말 걸지 마', '삐짐', '놀람', '툭 치기'], say: ['꽃 폈네.', '시드네.', '', '안 보네.', '깜짝이네.', '심심했네.'], kindT: '대화를 닮은 감자가 나와요', kind: ['많이 웃은 감자', '수다쟁이 감자', '조용한 감자', '무던한 감자'], why: ['함께 자주 웃음', '쉴 새 없이 주고받음', '말없이 같이 있음', '도란도란'], btn: '윈도우용 내려받기' },
  en: { size: 68, big: ['Calls end.', 'Potatoes stay.'], me: 'Min', pal: 'Jay', a: 'two hours already.', b: 'still talking.', dates: ['Dec 3 · 42 min', 'Dec 9 · 7 min', 'Dec 14 · 45 min', 'Dec 20 · 25 min'], growT: 'Taking turns is the water', grow: ['Planted', 'Sprout', 'Leaves', 'Big leaves', 'Bloom'], min: ['call starts', 'about 20 s', 'about 2 min', 'about 5 min', 'about 12 min'], moodT: 'The sprout and the box do the talking', mood: ['Happy', 'Tired', 'Do not disturb', 'Sulk', 'Surprise', 'Poke'], say: ['oh, a flower.', 'wilting.', '', 'not looking.', 'whoa.', 'was bored.'], kindT: 'Every potato looks like the talk it came from', kind: ['Full of laughs', 'Chatterbox', 'Quiet one', 'Easygoing'], why: ['laughed together a lot', 'nonstop back and forth', 'silent company', 'an unhurried chat'], btn: 'Download for Windows' }
};
for (const [l, T] of Object.entries(TXT)) {
  await draw(`hero-${l}`, 1200, 640, `
    K.fill('#8FD3C8'); g.fillStyle = '#FFC93C'; g.beginPath(); g.arc(1010, 150, 74, 0, 7); g.fill();
    g.fillStyle = '#7CC5B9'; for (const [x, y, r] of [[120, 430, 190], [420, 450, 150], [760, 440, 210], [1090, 450, 170]]) { g.beginPath(); g.ellipse(x, y, r, r * .55, 0, Math.PI, 0); g.fill(); }
    K.text(T.big[0], 64, 134, T.size, INK, 'left'); K.text(T.big[1], 64, 134 + T.size * 1.14, T.size, INK, 'left');
    K.fill('#8A5A34', 0, 430, w, h); K.fill('#6DB33F', 0, 424, w, 18); K.line(420); g.fillStyle = '#754A29'; for (let i = 0; i < 34; i++) { const x = (i * 257) % 1200, y = 466 + (i * 83) % 166; g.beginPath(); g.ellipse(x, y, 9 + i % 4 * 3, 5 + i % 3, i, 0, 7); g.fill(); }
    K.box(640, 426, 1.12, { name: T.me, color: '#FF9466', open: 2, gx: 3, lift: .5 }); K.box(1000, 426, 1.12, { name: T.pal, color: '#78B8FF', gx: -3, kind: 'bloom' }); K.plant(820, 426, 1.35, 4, .04);
    K.say(T.a, 640, 112, 21);
    g.setLineDash([3, 9]); g.lineCap = 'round'; g.lineWidth = 4; g.strokeStyle = '#EBC58F'; g.beginPath(); g.moveTo(820, 440); g.quadraticCurveTo(790, 500, 742, 520); g.stroke(); g.setLineDash([]);
    [[150, 566, 'many', 3, 'gA1', -.12], [430, 580, 'sleepy', 1, 'gB2', .1], [712, 566, 'bloom', 3, 'gC3', -.05], [1010, 576, 'up', 2, 'gD4', .1]].forEach(([x, y, kind, size, id, turn], i) => { K.baby(x, y, 1.35, id, kind, size, turn); K.text(T.dates[i], x, 616, 21, '#FBE7C2'); });`, T);
  await draw(`grow-${l}`, 1200, 400, `
    K.fill('#FFE3A3'); K.text(T.growT, w / 2, 66, 42); K.fill('#EBC58F', 0, 306, w, h); K.line(304); for (let i = 0; i < 5; i++) { const x = 130 + i * 235; K.plant(x, 308, 1.32, i, (i % 2 ? 1 : -1) * .05); K.text(T.grow[i], x, 346, 27); K.text(T.min[i], x, 376, 20, '#6B4A2E'); if (i < 4) { g.fillStyle = INK; g.beginPath(); g.moveTo(x + 108, 250); g.lineTo(x + 126, 261); g.lineTo(x + 108, 272); g.fill(); } }`, T);
  await draw(`mood-${l}`, 1200, 770, `
    K.fill('#FFC2A6'); K.text(T.moodT, w / 2, 70, 42, INK, 'center', 1100); const S = [{ kind: 'bloom', lift: .6 }, { kind: 'wilt', sink: .2 }, { sink: 1 }, { back: true }, { lift: 1, open: 2 }, { tilt: .12 }], C = ['#FF9466', '#78B8FF', '#A9E06F', '#F5A3D7', '#FFC93C', '#C6A6F2'];
    for (let i = 0; i < 6; i++) { const x = 210 + i % 3 * 390, y = i < 3 ? 338 : 694, up = i === 4 ? 22 : 0; g.fillStyle = '#FFD9C6'; g.beginPath(); g.ellipse(x, y - 2, 118, 16, 0, 0, 7); g.fill(); if (i === 5) { K.box(x + 74, y, .82, { name: T.pal, color: '#78B8FF', tilt: .14, lift: .8 }); K.box(x - 74, y, .82, { name: T.me, color: '#FF9466', tilt: .1, gx: 3 }); } else K.box(x, y - up, .92, { name: T.me, color: '#FF9466', ...S[i] }); K.pill(T.mood[i], x, y + 34, 25, '#FFFDF8'); }`, T);
  await draw(`kinds-${l}`, 1200, 420, `
    K.fill('#BFE3A8'); K.text(T.kindT, w / 2, 68, 42, INK, 'center', 1100); ['bloom', 'many', 'sleepy', 'up'].forEach((k, i) => { const x = 165 + i * 290; g.fillStyle = '#D9F0C8'; g.beginPath(); g.arc(x, 218, 104, 0, 7); g.fill(); K.baby(x, 286, 2.15, ['gK1', 'gM7', 'gS4', 'gU9'][i], k, [3, 2, 2, 2][i]); K.text(T.kind[i], x, 360, 28); K.text(T.why[i], x, 392, 20, '#3F5A2E'); });`, T);
  await draw(`download-${l}`, l === 'ko' ? 380 : 440, 84, `
    g.clearRect(0, 0, w, h); g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#FFC93C'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 20); g.fill(); g.stroke(); K.baby(52, 68, .98, 'gBT', 'up', 2); K.text(T.btn, w / 2 + 28, 54, 33);`, T);
}
await b.close();
