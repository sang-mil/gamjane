<div align="center">

# Gamjane (감자네)

**Calls end. Potatoes stay.**

A Windows desktop pet that grows from the time you spend talking with friends

[Download](https://github.com/sang-mil/gamjane/releases) · [한국어](README.md) · [Changelog](CHANGELOG.md)

<img src="docs/demo.gif" width="720" alt="A friend's potato visits, sends a mood, pokes your box, a plant grows between you during a call, and a small potato stays when you hang up">

</div>

When a call ends, nothing is left. In Gamjane a plant grows between two box potatoes while you talk back and forth, and hanging up digs out one potato. Long talks make big ones, shared laughter makes one with a flower, and quiet company makes a sleepy one. Both of you keep the same potato.

*Gamja* is Korean for potato. *Gamjane* means "the potato's place", and is also how a potato would say "oh, a potato."

## What it does

- **Conversation grows.** Taking turns grows the plant faster than a monologue. Each potato keeps who, when, how long, and how many shared laughs.
- **No streaks.** Nothing dies or shrinks when you are away.
- **Moods instead of words.** A flower for happy, a wilted sprout for tired, a closed lid for do not disturb. Poke a friend's box and their potato jumps on their desktop.
- **Keep your call app.** Already on Discord? Send mouth movement only, or call inside the app.

## Get started

1. Download the file starting with `Gamjane-Setup` from the [releases page](https://github.com/sang-mil/gamjane/releases). Windows 10 or later, 64-bit.
2. Right-click the potato and choose **Open Gamjane**.
3. Create a room and send the code to a friend (up to 6 people).
4. Press **Start call**.

This is a pre-release. The app is not code-signed, so Windows may show a warning. Each release includes `SHA256SUMS.txt`.

## Privacy

- Nothing is recorded or transcribed. The app only counts who made sound and when.
- It cannot see which keys you press, only the pointer position and time since the last input.
- There is no Gamjane server. Friends connect directly over WebRTC. Encrypted connection details pass through public Nostr relays so you can find each other.
- Because the connection is direct, people in your room may be able to see your IP address.
- Potatoes and settings stay in `%APPDATA%\Gamjane`.

## Known limits

Strict school or office networks may block direct connections. Laughter is a guess (several people loud at once). There is no auto-update.

## Develop

```bash
npm ci
npm start
npm test
npm run e2e
```

The growth rules live in [`src/shared/garden.js`](src/shared/garden.js). See [CONTRIBUTING.md](CONTRIBUTING.md) and [LICENSE](LICENSE).
