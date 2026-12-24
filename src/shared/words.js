// 감자 말투는 짧은 혼잣말, 끝은 "~네." 네트워크로는 글이 아니라 [갈래, 번호]만 보내서 각자 자기 언어로 본다.
const Words = (() => {
  const SAY = {
    ko: { happy: ['기분 좋네.', '꽃 폈네.', '오늘 되네.'], tired: ['지치네.', '시드네.', '눕고 싶네.'], out: ['나왔네.', '바깥이네.'], sulk: ['삐졌네.', '안 보네.'], wow: ['깜짝이네.', '놀랐네.'], poked: ['왜 치네.', '누가 치네.', '왔네.'], alone: ['아무도 없네.'], knock: ['똑똑. 닫혔네.'], back: ['왔네.', '돌아왔네.'], late: ['오래 걸렸네.'], sat: ['오래 앉아 있네.'], hey: ['왜 부르네.', '여기 있네.', '간지럽네.'], ok: ['알았네.'], up: ['뜨네.', '높네.', '어디 가네.'], hi: ['놀러 왔네.', '나도 왔네.'], bye: ['가네.', '또 오네.'], glad: ['반갑네.', '심심했네.'], nah: ['귀찮네.'], first: ['오른쪽 클릭하면 뭐 나오네.'], start: ['왔네.', '오늘도 켰네.'], call: ['들리네.', '통화하네.'], nomic: ['마이크가 없네.'], plant: ['뭐 심었네.', '싹 나겠네.'], dug: ['감자 나왔네.', '한 알 캤네.', '수다가 남았네.'], small: ['아직 작네.'], ha: ['웃기네.', '꽃 피겠네.'] },
    en: { happy: ['feeling good.', 'oh, a flower.', 'good day.'], tired: ['so tired.', 'wilting.', 'need a nap.'], out: ['i am out.', 'fresh air.'], sulk: ['sulking.', 'not looking.'], wow: ['whoa.', 'oh!'], poked: ['who poked me?', 'hm?', 'hi there.'], alone: ['nobody here.'], knock: ['knock knock. closed.'], back: ['you are back.', 'hello again.'], late: ['that took a while.'], sat: ['been sitting long.'], hey: ['yes?', 'right here.', 'that tickles.'], ok: ['fine, fine.'], up: ['floating.', 'so high.', 'where to?'], hi: ['came to visit.', 'i am here too.'], bye: ['off i go.', 'see you.'], glad: ['good to see you.', 'was bored.'], nah: ['not now.'], first: ['try a right click.'], start: ['hello.', 'on again today.'], call: ['i can hear.', 'on a call.'], nomic: ['no microphone.'], plant: ['planted something.', 'it will sprout.'], dug: ['a potato!', 'dug one up.', 'our chat stayed.'], small: ['still tiny.'], ha: ['that is funny.', 'might bloom.'] }
  };
  const UI = {
    ko: { happy: '신남', tired: '지침', lid: '말 걸지 마', sulk: '삐짐', wow: '놀람', poke: '툭 치기', me: '나', friend: '친구', house: '감자네 열기', call: '통화 시작', hang: '통화 끝내기', quit: '끝내기', practice: '연습 친구', size: '크기', small: '작게', mid: '보통', big: '크게', login: '컴퓨터 켤 때 같이 켜기', monitor: '다른 모니터로 옮기기', tip: '감자네' },
    en: { happy: 'Happy', tired: 'Tired', lid: 'Do not disturb', sulk: 'Sulk', wow: 'Surprise', poke: 'Poke', me: 'me', friend: 'pal', house: 'Open Gamjane', call: 'Start call', hang: 'End call', quit: 'Quit', practice: 'Practice friend', size: 'Size', small: 'Small', mid: 'Medium', big: 'Large', login: 'Start with computer', monitor: 'Move to other monitor', tip: 'Gamjane' }
  };
  const lang = l => String(l || '').startsWith('ko') ? 'ko' : 'en';
  return { SAY, UI, lang, line: (l, key, i) => { const a = SAY[lang(l)][key]; return a ? a[(i | 0) % a.length] : ''; }, pick: key => Math.floor(Math.random() * (SAY.ko[key]?.length || 1)) };
})();
if (typeof module !== 'undefined') module.exports = Words;
