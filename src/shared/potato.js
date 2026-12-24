// 박스 감자 그리기. 좌표는 캐릭터 기준표와 같다(박스 너비 140). 원점은 바닥 가운데.
const INK = '#2B211C', p2 = s => new Path2D(s);
const P = {
  body: p2('M50 150 C42 94 60 58 101 58 C143 58 158 96 150 150Z'), flapL: p2('M30 130 L5 150 L12 166 L30 154Z'), flapR: p2('M170 130 L195 150 L188 166 L170 154Z'), tape: p2('M91 131 v20 h18 v-20'),
  up: ['M0 4 C0 -10 -1 -16 0 -24', 'M0 -20 C-13 -20 -21 -28 -21 -38 C-9 -38 0 -31 0 -20Z', 'M0 -20 C2 -33 12 -41 25 -40 C25 -28 15 -20 0 -20Z'].map(p2),
  wilt: ['M0 4 C0 -18 11 -26 21 -14', 'M21 -14 C11 -8 9 2 13 10 C21 4 25 -4 21 -14Z', 'M21 -14 C25 -6 33 0 41 0 C41 -10 33 -16 21 -14Z'].map(p2),
  bloom: ['M0 4 L0 -26', 'M0 -8 C-10 -8 -17 -13 -18 -21 C-8 -21 0 -17 0 -8Z'].map(p2)
};
function sprout(g, kind) {
  g.lineWidth = 5; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; const leaf = (p, c) => { g.fillStyle = c; g.fill(p); g.stroke(p); }, dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); g.stroke(); };
  if (kind === 'bloom') { g.stroke(P.bloom[0]); leaf(P.bloom[1], '#6DB33F'); for (const [x, y] of [[0, -52], [11.5, -44], [7, -30], [-7, -30], [-11.5, -44]]) dot(x, y, 10, '#FFFFFF'); dot(0, -40, 6, '#FFC93C'); }
  else { const w = kind === 'wilt', p = w ? P.wilt : P.up, c = w ? '#A9A65B' : '#6DB33F'; g.stroke(p[0]); leaf(p[1], c); leaf(p[2], c); }
}
// s: kind 새싹, open 입 0~2, eyes open|closed, gx/gy 시선, sink 0~1 박스 속으로, lift 0~1 쑥 올라옴, lid 뚜껑, back 돌아앉음, lag 새싹 기울기, squash
function potato(g, s) {
  g.save(); g.scale(1 + s.squash * .5, 1 - s.squash); g.translate(-100, -222); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  g.lineWidth = 6; g.beginPath(); g.moveTo(80, 208); g.lineTo(80, 219); g.moveTo(120, 208); g.lineTo(120, 219); g.stroke();
  if (s.sink < .98) {
    g.save(); g.beginPath(); g.rect(-60, -200, 320, 404); g.clip(); g.translate(100, 150 + s.sink * 82 - s.lift * 14); g.scale(1 - s.lift * .05, 1 + s.lift * .16); g.translate(-100, -150);
    for (const [x, y, r] of s.kind === 'many' ? [[66, 76, -38], [137, 76, 38], [101, 58, 0]] : [[101, 58, 0]]) { g.save(); g.translate(x, y); g.rotate(r * Math.PI / 180 + s.lag); sprout(g, s.kind); g.restore(); }
    g.lineWidth = 6; g.fillStyle = '#F6D88C'; g.fill(P.body); g.stroke(P.body);
    if (!s.back) {
      g.fillStyle = INK; const gx = s.gx, gy = s.gy;
      if (s.eyes === 'closed') { g.lineWidth = 4; g.beginPath(); for (const x of [84, 116]) { g.moveTo(x - 5, 98); g.lineTo(x + 5, 98); } g.stroke(); } else for (const x of [84, 116]) { g.beginPath(); g.arc(x + gx, 98 + gy, 4.5, 0, 7); g.fill(); }
      g.lineWidth = 4; g.beginPath(); if (!s.open) { g.moveTo(95 + gx * .6, 110 + gy * .6); g.quadraticCurveTo(100 + gx * .6, 114 + gy * .6, 105 + gx * .6, 110 + gy * .6); g.stroke(); } else { g.ellipse(100 + gx * .6, (s.open === 1 ? 112.5 : 115.5) + gy * .6, s.open === 1 ? 5.5 : 7, s.open === 1 ? 4 : 8.5, 0, 0, 7); g.fill(); }
    }
    g.restore();
  } else { g.save(); g.translate(101, 120); g.rotate(s.lag * .6); sprout(g, s.kind === 'many' ? 'up' : s.kind); g.restore(); }
  g.strokeStyle = INK; g.lineWidth = 6; const shut = s.sink > .9;
  if (!shut) { g.fillStyle = '#B87B3F'; for (const p of [P.flapL, P.flapR]) { g.fill(p); g.stroke(p); } }
  g.fillStyle = '#D0934F'; g.beginPath(); g.rect(30, 130, 140, 78); g.fill(); g.stroke();
  if (shut) { g.fillStyle = '#B87B3F'; g.beginPath(); g.rect(24, 116, 152, 18); g.fill(); g.stroke(); }
  g.lineWidth = 4; g.fillStyle = '#EBC58F'; if (!shut) { g.fill(P.tape); g.stroke(P.tape); } else { g.beginPath(); g.rect(91, 116, 18, 36); g.fill(); g.stroke(); }
  if (!s.back) { g.font = '22px Jua, "Malgun Gothic", sans-serif'; const w = Math.max(46, g.measureText(s.name).width + 18); g.fillStyle = s.color; g.beginPath(); g.rect(100 - w / 2, 166, w, 30); g.fill(); g.stroke(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.name, 100, 182); }
  g.restore();
}
// 함께 키우는 식물. stage 0~4: 흙, 싹, 잎, 큰 잎, 꽃
function plant(g, stage, sway, pop) {
  g.save(); g.scale(1 + pop * .1, 1 - pop * .1); g.lineJoin = g.lineCap = 'round';
  const s = [0, .75, 1.15, 1.6, 1.75][stage]; if (s) { g.save(); g.translate(0, -16); g.rotate(sway); g.scale(s, s); if (stage > 2) { g.save(); g.scale(-1, 1); g.rotate(.55); g.scale(.6, .6); sprout(g, 'up'); g.restore(); g.save(); g.rotate(.55); g.scale(.6, .6); sprout(g, 'up'); g.restore(); } sprout(g, stage === 4 ? 'bloom' : 'up'); g.restore(); }
  g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#8A5A34'; g.beginPath(); g.moveTo(-36, -2); g.quadraticCurveTo(-30, -26, 0, -26); g.quadraticCurveTo(30, -26, 36, -2); g.closePath(); g.fill(); g.stroke();
  if (!stage) { g.fillStyle = '#F6D88C'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -25, 9, 7, .3, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
// 캔 감자. 같은 id면 누구 화면에서나 같은 모양이다. 원점은 바닥 가운데, 크기 1이 약 48
function baby(g, p, s = {}) {
  let h = 7; for (const c of String(p.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; const r = i => (h >>> (i * 5) & 31) / 31, k = [0, .78, 1, 1.24][p.size] || 1, w = (21 + r(0) * 6) * k, t = (38 + r(1) * 9) * k, lean = (r(2) - .5) * 8;
  g.save(); g.scale(1 + (s.squash || 0) * .5, 1 - (s.squash || 0)); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  const heads = p.kind === 'many' ? [[-w * .62, -t * .82, -.7], [w * .62, -t * .82, .7], [lean, -t, 0]] : [[lean, -t, 0]]; for (const [x, y, a] of heads) { g.save(); g.translate(x, y + 1); g.rotate(a + (s.sway || 0)); g.scale(.52 * k, .52 * k); sprout(g, p.kind === 'bloom' ? 'bloom' : 'up'); g.restore(); }
  g.lineWidth = 3.4; g.fillStyle = '#F6D88C'; g.beginPath(); g.moveTo(-w * .8, -1); g.bezierCurveTo(-w * 1.25, -t * .55, -w * .8 + lean, -t, lean, -t); g.bezierCurveTo(w * .8 + lean, -t, w * 1.25, -t * .55, w * .8, -1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; const ey = -t * .55, ex = w * .36, shut = p.kind === 'sleepy' || s.blink; for (const d of [-1, 1]) { g.beginPath(); if (shut) { g.lineWidth = 2.2; g.moveTo(d * ex - 3, ey); g.lineTo(d * ex + 3, ey); g.stroke(); } else { g.arc(d * ex, ey, 2.4, 0, 7); g.fill(); } }
  g.lineWidth = 2.2; g.beginPath(); g.moveTo(-3, ey + 7); g.quadraticCurveTo(0, ey + 9.5, 3, ey + 7); g.stroke(); g.restore();
}
