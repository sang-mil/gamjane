// 친구와 바로 잇기(WebRTC). 서버를 두지 않고, 서로 찾을 때만 공개 중계소에 암호화된 쪽지를 남긴다.
import { joinRoom } from 'trystero';
export const MAX = 6;
const ALPHA = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
export const newCode = () => { const b = [...crypto.getRandomValues(new Uint8Array(40))].filter(x => x < 240).slice(0, 10).map(x => ALPHA[x % 30]).join(''); return b.slice(0, 5) + '-' + b.slice(5); };
export const cleanCode = s => { const c = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return c.length === 10 && [...c].every(x => ALPHA.includes(x)) ? c.slice(0, 5) + '-' + c.slice(5) : null; };
export function enter(code, { relays, turn, on }) {
  const cfg = { appId: 'sang-mil/gamjane/v1', password: code, maxUsers: MAX, relayConfig: { warnOnRelayFailure: false } };
  if (relays?.length) cfg.relayConfig.urls = relays; if (turn?.length) cfg.turnConfig = turn;
  const room = joinRoom(cfg, code), act = {}; let stream = null; const safe = p => Promise.resolve(p).catch(() => { });
  for (const k of ['state', 'event', 'plant', 'dig']) { act[k] = room.makeAction(k); act[k].onMessage((d, { userId }) => on.message(k, d, userId)); }
  room.onUserJoin(({ userId }) => { on.join(userId); if (stream) safe(room.addStream(stream, { target: userId })); });
  room.onUserLeave(({ userId }) => on.leave(userId)); room.onPeerStream((s, { userId }) => on.stream(s, userId)); room.onError(e => on.error(e.code || 'error'));
  return {
    self: () => room.getSelf().then(s => s.userId), send: (k, d, to) => safe(act[k].send(d, to ? { target: to } : undefined)),
    voice: async s => { if (stream && stream !== s) { try { room.removeStream(stream); } catch { } } stream = s; if (s) await safe(room.addStream(s)); }, leave: () => safe(room.leave())
  };
}
