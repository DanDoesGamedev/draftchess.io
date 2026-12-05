# Decisions (append-only)

Newest at the bottom. Never edit an old entry; add a new one that supersedes it.

| Date | Decision | Why | Supersedes |
|---|---|---|---|
| 2026-12-04 | Repo created from the hub epic; design plan in `design.md` | Do-first shortlist (Dec 2026) | |
| 2026-12-05 | Piece rules copied verbatim from the Masterfile into `specs/pieces-source.md`; that file is the source of truth | Rules were only on Dan's PC | |
| 2026-12-05 | **Shared pool** draft: both players may pick the same type; a player's own 9 must differ | MVP pool is 10, an exclusive draft needs 18+ (Dan) | |
| 2026-12-05 | **Snake** draft order (A B B A A …) | Reduces first-pick advantage (Dan); resolves §2 vs §5 conflict | |
| 2026-12-05 | Army setup: pick order gives the default (1st leader, 2nd deputy, next 4 front, last 3 back); placement screen swaps any two slots | Keeps choice without a drag UI | |
| 2026-12-05 | When the source gives no capture rule and doesn't say "cannot capture", capture = move pattern (Grappler, Drunk, Trapper) | Source is silent; pieces would be toothless otherwise | |
| 2026-12-05 | Lancer captures 1–2 squares cardinal with a clear line ("one piece away if unblocked") | Ambiguous source; matches design.md example | |
| 2026-12-05 | Archer shoots exactly 2 away in all 8 directions, over pieces, and stays put | Source gives no direction; "does not need to move" | |
| 2026-12-05 | Brute push: brute takes the pushed enemy's square; no push if the square behind is off-board or occupied | "pushes back one space if it can (unblocked)" | |
| 2026-12-05 | Spy can target any enemy anywhere; the spy counts as captured by the opponent | Source has no range | |
| 2026-12-05 | Grappler pull is optional (Skip button), after a move or capture, straight line only, gap must be empty | "pull any foe a space away … if a valid move" | |
| 2026-12-05 | Drunk uses the absolute board direction of the last straight move by either player (normal moves and brute charges; not swaps, shots or pulls); cannot move before the first one; immune until its owner's next turn | Source: "last unit … excluding special movements" | |
| 2026-12-05 | Saboteur jam: checked against the saboteur's row/column on the enemy's next turn; "only valid option" counts promotion as a valid option | Strict reading of the source | |
| 2026-12-05 | Trapper: 8-square adjacency; blocks the enemy's own relocating actions (move, capture-and-move, mage/spy swap as actor); stay-put shots and forced moves (push, pull) still allowed | "cannot move out of spaces adjacent" | |
| 2026-12-05 | **Enhanced versions are provisional** (source defines none): see `enhanced.text` in `pieces.json` | Needed for leader/deputy; playtest | |
| 2026-12-05 | A player with no legal action loses | Source silent; chess-like stalemate is meaningless with promotion | |
| 2026-12-05 | `board`, `draft_size`, front/back counts and pool live in `data/variants.json`; `tunables.json` holds colours and `show_danger` | Rules vs feel; Tarot variant needs a second rule set | Spec §3 tunables table |
| 2026-12-05 | UI is DOM grid + CSS; colours set from `tunables.json` at runtime. Tested at 1280×800 and 390×844 touch: no sideways scroll, 46px squares on phone. Hover info is desktop-only; on phone, tap any piece for the same card | CLAUDE.md mobile rule | |
| 2026-12-05 | `version: "0.2"` in `ddgd.json`; hub `/ddgd-version.js` shows tiny "Title v0.2" bottom-right while playing. Checked at 1440×900 and 390×844 touch: no sideways scroll, no overlap | Dan: version every game. Rule: live 1.0, wip/with repo 0.2, other 0.1 | |
| 2026-12-05 | Status `live` (hub carousel) with a `shots` block: fixed draft, then one move per frame | MVP playable; hub needs live + shots for carousel frames | |
| 2026-12-05 | Back to `wip` (off the carousel). `shots` block kept for when it returns | Dan: broken on mobile; dislikes balance and gameplay | 2026-12-05 go-live |
| 2026-12-05 | `version` set to "0.2" to match status `wip` (rule: live 1.0, wip 0.2); removed a duplicate version-badge script tag | Dan: correct all versions | Earlier version entry |
