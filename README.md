# Draft Chess

> Chess with no pawns. Draft 9 oddball pieces, elect a leader, capture theirs.

**[▶ Play in your browser](https://dandoesgamedev.github.io/draftchess.io/)** · [Hub](https://dandoesgamedev.github.io/) · [Roadmap & issues](https://github.com/DanDoesGamedev/draftchess.io/issues)

![Draft Chess gameplay](docs/screenshot.jpg)

## How it works

- Draft from a pool of 42 piece types, then place your army.
- Elect a leader and a deputy; the game ends when a leader falls.
- Last-ditch move: promote your deputy instead of moving.

Inspired by chess variants such as Omega Chess and Ultima.

## At a glance

| | |
|---|---|
| **Status** | Work in progress (v0.2) |
| **Players** | 2p hotseat (online planned) |
| **Stack** | Vanilla JS, DOM grid, pieces as JSON |

## Development

| Need | Where |
|---|---|
| Design | `specs/design.md` |
| Decisions (append-only) | `specs/decisions.md` |
| Project rules for agents | `CLAUDE.md` |
| Run tests | `npm test` |
| Hub card | `ddgd.json` (synced hourly by the hub) |

Static site with no build step, deployed to GitHub Pages on push to `main`.

---
Part of [DanDoesGamedev](https://dandoesgamedev.github.io/) · Built from the [DDGD.io template](https://github.com/DanDoesGamedev/DDGD.io).
