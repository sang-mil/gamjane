<div align="center">

<img src="docs/art/hero-ko.png" width="100%" alt="통화는 끝나도 감자는 남네. 두 박스 감자가 꽃을 사이에 두고 이야기하고, 땅속에는 지난 통화에서 나온 감자들이 날짜와 함께 묻혀 있다">

# 감자네 Gamjane

**친구와 떠든 시간이 바탕화면에서 자라는 데스크톱 펫**

<a href="https://github.com/sang-mil/gamjane/releases"><img src="docs/art/download-ko.png" width="250" alt="윈도우용 내려받기"></a>

[English](README.en.md) · [시작하기](#시작하기) · [개인정보](#개인정보) · [바뀐 점](CHANGELOG.md)

![시험](https://github.com/sang-mil/gamjane/actions/workflows/ci.yml/badge.svg) ![버전](https://img.shields.io/github/v/release/sang-mil/gamjane?include_prereleases&label=%EB%B2%84%EC%A0%84&color=FFC93C) ![윈도우 10 이상](https://img.shields.io/badge/Windows-10%2B-8FD3C8)

</div>

통화는 끊는 순간 아무것도 남지 않습니다. 감자네에서는 떠드는 동안 두 감자 사이에 뭔가 자라고, 끊으면 **감자 한 알**이 나옵니다. 둘의 바탕화면에 같은 감자가 남습니다.

<div align="center"><img src="docs/demo.gif" width="720" alt="친구 감자가 놀러 와 감정을 보내고, 박스를 툭 치고, 통화하는 동안 식물이 자란 뒤, 끊으면 작은 감자가 남는 모습"></div>

## 떠들면 자라요

<img src="docs/art/grow-ko.png" width="100%" alt="심기, 싹, 잎, 큰 잎, 꽃의 다섯 단계. 활발히 주고받으면 약 12분에 꽃이 핀다">

혼자 오래 말하면 물이 잘 안 갑니다. **주고받아야** 자랍니다. 디스코드로 통화 중이라면 입 모양만 보내고, 앱 안에서 바로 통화할 수도 있습니다.

## 끊으면 남아요

<img src="docs/art/kinds-ko.png" width="100%" alt="많이 웃은 감자, 수다쟁이 감자, 조용한 감자, 무던한 감자">

누구와, 언제, 몇 분 떠들었고 함께 몇 번 웃었는지 감자마다 남습니다. 며칠 안 켜도 **죽거나 줄어들지 않습니다.** 출석 압박은 넣지 않았습니다.

## 말 안 해도 돼요

<img src="docs/art/mood-ko.png" width="100%" alt="신남은 꽃, 지침은 시든 새싹, 말 걸지 마는 닫힌 뚜껑, 삐짐은 돌아앉기, 놀람은 튀어 오르기, 툭 치기는 친구 박스 치기">

감정을 누르면 친구 바탕화면의 내 감자가 바로 따라 합니다. 심심하면 가서 툭 칩니다. 혼자 있을 때도 타자를 치면 들썩이고, 자리를 비우면 시들고, 50분 동안 안 쉬면 알려 줍니다.

## 시작하기

1. [릴리스](https://github.com/sang-mil/gamjane/releases)에서 `Gamjane-Setup`으로 시작하는 파일을 받아 설치합니다. 윈도우 10 이상, 64비트용입니다.
2. 감자를 오른쪽 클릭하고 **감자네 열기**를 누릅니다.
3. **새 방 만들기**를 누르고 코드를 친구에게 보냅니다. 최대 6명까지 들어옵니다.
4. **통화 시작**을 누르면 뭔가 심깁니다.

> 아직 시험판(pre-release)입니다. 이상한 점은 [이슈](https://github.com/sang-mil/gamjane/issues)로 알려 주세요.
>
> 코드 서명을 하지 않은 앱이라 윈도우가 경고를 띄울 수 있습니다. 이 저장소의 릴리스에서 받은 파일이 맞다면 **추가 정보 → 실행**을 누르세요. 릴리스에 `SHA256SUMS.txt`가 함께 있습니다.

| 단축키 | 감정 | 단축키 | 감정 |
| --- | --- | --- | --- |
| `Ctrl+Alt+1` | 신남 | `Ctrl+Alt+4` | 삐짐 |
| `Ctrl+Alt+2` | 지침 | `Ctrl+Alt+5` | 놀람 |
| `Ctrl+Alt+3` | 말 걸지 마(음소거) | `Ctrl+Alt+6` | 툭 치기 |

<img src="docs/house.png" width="320" alt="감자네 창. 방 코드, 함께 있는 친구, 통화 방식, 캔 감자 목록이 보인다">

## 개인정보

- **대화를 녹음하거나 글로 옮기지 않습니다.** 누가 언제 소리를 냈는지만 셉니다.
- **무슨 글자를 쳤는지 알 수 없습니다.** 마우스 위치와 마지막 입력 뒤 지난 시간만 봅니다.
- **감자네 서버는 없습니다.** 친구와 직접 연결합니다(WebRTC). 서로를 찾을 때만 공개 Nostr 중계소에 암호화된 연결 정보를 남깁니다.
- 직접 연결하므로 같은 방 사람에게는 내 IP 주소가 보일 수 있습니다. 코드는 아는 사람에게만 주세요.
- 감자와 설정은 내 컴퓨터의 `%APPDATA%\Gamjane`에만 저장합니다.

## 아직 안 되는 것

- 학교나 회사처럼 막힌 인터넷에서는 친구와 연결되지 않을 수 있습니다. TURN 서버가 있다면 `settings.json`의 `turn`에 넣을 수 있습니다.
- 웃음은 "여럿이 동시에 크게 소리 냄"으로 짐작합니다. 뜻을 알아듣는 것이 아닙니다.
- 전체 화면을 독점하는 게임 위에는 보이지 않을 수 있습니다.
- 자동 업데이트는 없습니다.

<details>
<summary><b>자라는 규칙 자세히</b></summary>

규칙은 전부 [`src/shared/garden.js`](src/shared/garden.js) 한 파일에 있습니다.

| 일어난 일 | 자라는 정도 |
| --- | --- |
| 이야기한 1분 | 1 |
| 45초 넘게 한 사람만 말한 1분 | 0.3 |
| 말을 주고받음 | 한 번에 0.05, 이야기한 만큼까지 |
| 함께 웃음 | 한 번에 0.3, 이야기한 만큼까지 |
| 말없이 같이 있은 1분 | 0.15, 최대 3 |

1.2 이상 자라고 세 번 이상 주고받아야 감자가 됩니다. 8부터 중간, 20부터 큰 감자입니다. 한 뿌리는 45분까지 자라고, 넘으면 캔 뒤 새로 심습니다.

</details>

## 개발

Node.js 22 이상이 필요합니다.

```bash
npm ci
npm start        # 앱 켜기
npm test         # 규칙 시험
npm run e2e      # 앱 두 개를 켜서 만나기부터 감자 캐기까지 시험
npm run dist     # 윈도우 설치 파일 만들기
```

`GAMJANE_SPEED=60 npm start`로 켜면 식물이 60배 빨리 자랍니다(개발 중에만). 구조와 고칠 때 지킬 것은 [CONTRIBUTING.md](CONTRIBUTING.md)에 있습니다.

## 참고한 프로젝트

- [BongoCat](https://github.com/ayangweb/BongoCat): 입력에 바로 반응하고 방해하지 않는 투명 창
- [VPet](https://github.com/LorisYounger/VPet): 오래 곁에 두는 데스크톱 펫
- [BongoParty](https://github.com/geometrybomb2/BongoParty): 친구 방과 마이크에 반응하는 펫

코드와 그림은 가져오지 않았습니다. 감자네는 펫을 꾸미는 것보다 **둘 사이의 대화가 무엇으로 남는가**에 집중합니다.

## 권리

Copyright 2026 sang-mil. 앱은 개인이 무료로 쓸 수 있습니다. 코드와 박스 감자 캐릭터의 권리는 [LICENSE](LICENSE)를, 함께 쓴 오픈소스는 [THIRD_PARTY.md](THIRD_PARTY.md)를 보세요.
