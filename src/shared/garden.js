// 대화가 식물을 키우는 규칙. 화면도 네트워크도 모르는 순수 함수만 둔다.
// 녹음하거나 글로 옮기지 않는다. 아는 것은 "누가 언제 소리를 냈나"뿐이다.
const Garden = (() => {
  const CAP = 45 * 60;                                   // 한 뿌리가 자라는 최대 시간(초). 넘으면 캐고 새로 심는다
  const num = (v, max) => Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0;
  const text = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : '';
  const create = (id, at) => ({ id, at, talk: 0, water: 0, quiet: 0, turns: 0, laughs: 0, last: '', gap: 99, stale: 99, both: 0, cool: 0 });

  // voices: 통화 중인 사람들 [{id, voice, hot}], dt: 지난 시간(초). 일어난 일을 돌려준다: 'turn' | 'laugh' | null
  function step(p, voices, dt) {
    if (voices.length < 2) return null;
    dt = Math.min(1, Math.max(0, dt)); const on = voices.filter(v => v.voice); let ev = null;
    p.gap += dt; p.stale += dt; p.cool = Math.max(0, p.cool - dt);
    if (on.length === 1 && on[0].id !== p.last) { if (p.last && p.gap < 4) { p.turns++; p.stale = 0; ev = 'turn'; } p.last = on[0].id; }
    if (on.length) { p.talk += dt; p.water += dt * (p.stale < 45 ? 1 : .3); p.gap = 0; } else p.quiet += dt;   // 45초 넘게 혼자 말하면 물이 잘 안 간다
    p.both = on.length > 1 && on.every(v => v.hot) ? p.both + dt : 0;
    if (p.both > .9 && !p.cool) { p.laughs++; p.cool = 6; p.both = 0; ev = 'laugh'; }   // 여럿이 함께 크게 = 웃음으로 본다
    return ev;
  }
  const grow = p => p.water / 60 + Math.min(p.turns * .05, p.water / 60) + Math.min(p.laughs * .3, p.water / 60 + 1) + Math.min(p.quiet / 60 * .15, 3);
  const stage = p => { const g = grow(p); return g < .5 ? 0 : g < 3 ? 1 : g < 8 ? 2 : g < 18 ? 3 : 4; };
  const full = p => p.talk + p.quiet >= CAP;

  function harvest(p, { names = [], hour = 12 } = {}) {  // 캐기. 너무 짧은 대화는 감자가 되지 않는다
    const g = grow(p), min = (p.talk + p.quiet) / 60; if (g < 1.2 || p.turns < 3) return null;
    const kind = p.laughs / min >= .35 ? 'bloom' : p.quiet > p.talk * 1.5 || hour < 5 ? 'sleepy' : p.turns / min >= 7 ? 'many' : 'up';
    return { id: p.id, at: p.at, with: names.map(n => text(n, 8)).filter(Boolean).slice(0, 5), min: Math.max(1, Math.round(min)), turns: p.turns, laughs: p.laughs, kind, size: g < 8 ? 1 : g < 20 ? 2 : 3 };
  }
  function accept(x) {                                   // 친구에게서 온 값은 그대로 믿지 않는다
    if (!x || typeof x !== 'object' || !/^[a-z0-9-]{6,40}$/.test(x.id) || !Number.isFinite(x.at) || x.at > Date.now() + 36e5 || x.at < Date.now() - 864e5) return null;
    const p = create(x.id, x.at); for (const k of ['talk', 'water', 'quiet']) p[k] = num(x[k], CAP * 1.1); p.turns = Math.round(num(x.turns, 3000)); p.laughs = Math.round(num(x.laughs, 500)); p.water = Math.min(p.water, p.talk);
    p.last = text(x.last, 100); p.gap = num(x.gap, 99); p.stale = num(x.stale, 9999); p.cool = num(x.cool, 6); return p;
  }
  return { create, step, grow, stage, full, harvest, accept, text, CAP };
})();
if (typeof module !== 'undefined') module.exports = Garden;
