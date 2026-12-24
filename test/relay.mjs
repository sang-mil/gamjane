// 시험용 초소형 Nostr 중계소. 받은 쪽지를 맞는 구독자에게 돌려주기만 한다.
import { WebSocketServer } from 'ws';
export function relay(port = 0) {
  const s = new WebSocketServer({ port, host: '127.0.0.1' }), subs = new Map(), seen = [];
  const match = (f, e) => (!f.kinds || f.kinds.includes(e.kind)) && (!f.since || e.created_at >= f.since) && (!f.authors || f.authors.includes(e.pubkey)) && Object.keys(f).filter(k => k[0] === '#').every(k => e.tags.some(t => t[0] === k.slice(1) && f[k].includes(t[1])));
  s.on('connection', ws => { subs.set(ws, new Map()); ws.on('close', () => subs.delete(ws)); ws.on('message', m => { const [t, a, ...f] = JSON.parse(m); if (t === 'REQ') { subs.get(ws).set(a, f); ws.send(JSON.stringify(['EOSE', a])); } if (t === 'CLOSE') subs.get(ws).delete(a); if (t === 'EVENT') { seen.push(a); ws.send(JSON.stringify(['OK', a.id, true, ''])); for (const [w, q] of subs) for (const [id, fs] of q) if (fs.some(x => match(x, a))) w.send(JSON.stringify(['EVENT', id, a])); } }); });
  return new Promise(ok => s.on('listening', () => ok({ url: `ws://127.0.0.1:${s.address().port}`, seen, close: () => s.close() })));
}
