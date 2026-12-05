# Draft Chess — Design

> **One line:** Chess with no pawns. Each player drafts 9 oddball piece types from a pool of 42, elects a leader and a deputy, and the game ends when a leader falls.

| Status | Size | Players | Stack | Based on |
|---|---|---|---|---|
| WIP (pulled from carousel 2026-12-05) | weekend (evening cut) | 2p hotseat, then PeerJS | Vanilla JS, DOM grid, pieces as JSON | Chess, Shogi, Chess variants (Omega, Ultima) |

**Kill if:** two players draft, play 3 games, and the same 3 pieces win every time, even after one balance pass.

---

## 1. Core loop

```mermaid
flowchart LR
  D[Draft: alternate picks] --> P[Place: 4 front, 3 back, leader + deputy]
  P --> T[Turn: move, capture, or promote deputy]
  T --> C{Leader captured?}
  C -- no --> T
  C -- yes --> W[Winner]
  W --> D
```

- **Hook:** the draft *is* the strategy. Two games never start the same.
- **Fail state:** your leader is captured.
- **Last-ditch move:** instead of moving, **promote your deputy** to leader. The old leader loses its enhanced abilities.

## 2. Rules

### Board and setup (from the Masterfile)
- **8x8**, no pawns.
- Draft **9 different piece types**.
  - **4** go on the front row, edge inward, mirrored → you get **2 of each** (one per side).
  - **3** go on the back row, edge inward, mirrored → 2 of each.
  - **2** fill the two middle back squares as **leader** and **deputy**. One of each, **enhanced**.

```mermaid
flowchart TB
  subgraph Back row
    b1[B1] --- b2[B2] --- b3[B3] --- L[LEADER] --- Dp[DEPUTY] --- b3m[B3] --- b2m[B2] --- b1m[B1]
  end
  subgraph Front row
    f1[F1] --- f2[F2] --- f3[F3] --- f4[F4] --- f4m[F4] --- f3m[F3] --- f2m[F2] --- f1m[F1]
  end
```

### Draft order
- Snake draft (A, B, B, A, A...) so first pick isn't a free advantage. Log in decisions after testing.

### A turn
- Move a piece, capture with it, use its ability, **or** promote your deputy.

### Edge cases
- Abilities that react (Martyr, Hanged Man, Duelist) resolve **before** the capture completes.
- Two reactions on one capture → defender's first, then board order.

## 3. Content as data

| File | One row is | Key fields |
|---|---|---|
| `data/pieces.json` | a piece type | `id`, `name`, `move`, `capture`, `ability`, `enhanced`, `tags` |
| `data/variants.json` | a rule set | `id`, `board`, `draft_size`, `pool[]` |

Moves are **vectors + range**. The `ability` field names a hook function; most pieces need **no new code**.

```json
{ "id": "lancer", "name": "Lancer",
  "move":    { "dirs": "cardinal", "range": 3 },
  "capture": { "dirs": "cardinal", "range": 2, "needs_clear": true },
  "ability": null,
  "enhanced": { "move": { "range": 4 } } }
```

### Tunables (`data/tunables.json`)

| Key | Meaning | Start |
|---|---|---|
| `board_size` | squares per side | 8 |
| `draft_size` | types each player drafts | 9 |
| `show_danger` | danger overlay on by default | true |

## 4. Screens

```mermaid
flowchart LR
  T[Title] --> D[Draft] --> P[Placement] --> G[Game] --> R[Result] --> D
```

Hover any piece → **full info card** (the Masterfile asks for complete information on hover).

## 5. MVP (first build)

- [x] 8x8 board, click to move, legal-move highlights
- [x] 10 pieces: Mage, Lancer, Brute, Cleric, Spy, Archer, Grappler, Drunk, Saboteur, Trapper
- [x] Draft screen: snake picks, shared pool, auto-placement 4/3/leader+deputy with swap
- [x] Deputy promotion
- [x] Hotseat only; capturing the leader wins

## 6. Roadmap

| Issue | Status |
|---|---|
| MVP | Done (2026-12-05) |
| Pieces batch 1 (next 4 of the 42) | Active |
| Danger overlay | Pending |
| Archess units: Martyr, Imposter, Vampire, Bard | Pending |
| AI opponent (random → greedy → 2-ply) | Pending |
| PeerJS online match | Pending |
| Tarot major arcana variant (6x6) | Not planned |
| Demon's mirror board | Not planned (breaks everything) |

## 7. Inspiration

- **Masterfile › Chess 2 / DRAFT CHESS:** setup rules, all **42 pieces** written out (Mage → Trickster), deputy promotion, danger overlays, "complete information on hover", and a colour-capture idea (red can only take red).
- **Masterfile › Archess:** 6x6, pick 6 unique pieces, Tarot major arcana pieces (Magician, Hierophant, Lovers, Wheel of Fortune, Justice, Hanged Man, Devil, Tower) → variant.
- **`archess_unit_ideas.md`:** Martyr, Imposter, Demon (mirror board), Vampire, Bard.
- **`bullet_chess_heroes.md`:** VIP loss condition, fatigue, hero units. Optional HP layer (weak 1, elite 2, leader 3) is in the Masterfile too → **not MVP**.
- **Prior art:** Chess 2: The Sequel (armies + duels), Shogi (drops), Omega/Ultima chess (odd pieces), Chesscraft (custom pieces).

## 8. Open questions

- [x] Snake draft or alternate? → snake (decisions 2026-12-05)
- [ ] Show the full 42 in the draft or deal a random 15? → start with random 15 so drafts vary
- [ ] HP layer from Bullet Chess Heroes: variant or never? → after MVP
- [ ] Colour captures: variant? → Later

---

Decisions go in [`decisions.md`](decisions.md) (append-only). Piece rules: [`pieces-source.md`](pieces-source.md).
