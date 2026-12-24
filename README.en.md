<div align="center">

<img src="docs/art/hero-en.png" width="100%" alt="Calls end. Potatoes stay. Two box potatoes talk with a flower between them; below ground lie dated potatoes from past calls">

# Gamjane (감자네)

**A desktop pet that grows from the time you spend talking with friends**

<a href="https://github.com/sang-mil/gamjane/releases"><img src="docs/art/download-en.png" width="280" alt="Download for Windows"></a>

[한국어](README.md) · [Get started](#get-started) · [Privacy](#privacy) · [Changelog](CHANGELOG.md)

</div>

When a call ends, nothing is left. In Gamjane something grows between two box potatoes while you talk, and hanging up digs out **one potato**. Both of you keep the same one.

*Gamja* is Korean for potato. *Gamjane* means "the potato's place", and is also how a potato would say "oh, a potato."

<div align="center"><img src="docs/demo.gif" width="720" alt="A friend's potato visits, sends a mood, pokes your box, a plant grows during a call, and a small potato stays"></div>

## Talk and it grows

<img src="docs/art/grow-en.png" width="100%" alt="Planted, sprout, leaves, big leaves, bloom. A lively talk blooms in about 12 minutes">

A monologue barely waters it. **Taking turns** does. Already on Discord? Send mouth movement only, or call inside the app.

## Hang up and it stays

<img src="docs/art/kinds-en.png" width="100%" alt="Full of laughs, chatterbox, quiet one, easygoing">

Each potato keeps who, when, how long, and how many shared laughs. **Nothing dies or shrinks** when you are away.

## No words needed

<img src="docs/art/mood-en.png" width="100%" alt="Happy blooms, tired wilts, do not disturb closes the lid, sulk turns around, surprise jumps, poke bumps a friend's box">

Pick a mood and your potato acts it out on your friend's desktop. Bored? Go poke their box.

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
