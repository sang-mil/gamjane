// 소리 크기(dB)만 보고 입 모양, 말하는 중인지, 신난 소리인지를 정한다.
const makeEar = () => {
  const e = { floor: -60, peak: -90, avg: -30, open: 0, held: -9, last: null, voiceAt: -9, hotAt: -9, loud: 0 };
  return {
    step(db, t) {
      const dt = e.last === null ? .03 : Math.min(.2, t - e.last); e.last = t;
      if (db > -88) e.floor = db < e.floor ? e.floor + (db - e.floor) * .2 : e.floor + dt;      // 바닥 소음은 빨리 내려가고 천천히 오른다
      const thr = Math.max(-58, Math.min(-22, e.floor + 14)); e.peak = Math.max(db, e.peak - 24 * dt);
      const gate = Math.max(thr, e.peak - (e.open ? 11 : 9)), want = db <= gate ? 0 : db > e.peak - 4.5 ? 2 : 1;
      if (want !== e.open && t - e.held > .06) { e.open = want; e.held = t; }                    // 잡음에 떨지 않게 최소 0.06초 유지
      if (db > thr) { e.voiceAt = t; e.loud = db > e.avg + 4 ? e.loud + dt : Math.max(0, e.loud - dt); if (e.loud > .12) e.hotAt = t; e.avg += (db - e.avg) * Math.min(1, .6 * dt); }
      return { open: e.open, voice: t - e.voiceAt < .25, hot: t - e.hotAt < .5, thr };
    }
  };
};
if (typeof module !== 'undefined') module.exports = makeEar;
