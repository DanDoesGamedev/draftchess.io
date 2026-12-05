# Draft Chess — source rules (verbatim)

Copied from the Video Game Ideas Masterfile (Chess › Archess, Chess 2 / DRAFT CHESS), 2026-12-05.
This is the **source of truth** for piece rules. Interpretations of ambiguous lines are logged in `decisions.md`.
Enhanced (leader/deputy) versions are **not** defined in the source; ours are provisional.

```text
Chess

Archess

Draft chess-like

Choose 6 very unique pieces (max 1 of each), play against another player
on a 6x6 grid

Pieces have very distinct and (compared to vanilla chess) considerable
movement and capture ranges, as well as unique abilities

Cardinal - left/right/up/down

Diagonal - left-up/right-up/left-down/right-down

Omni(directional) - both cardinal and diagonal movement

THE MAGICIAN - can move to any position but cannot capture

THE HIGH PRIESTESS -

THE EMPRESS -

THE EMPEROR -

THE HIEROPHANT - 1 cardinal move/capture, after move if foe piece 2spc
away in same dir, pull

THE LOVERS - 2 omni move, 1 omni capture, or can exchange places with
any allied piece

THE CHARIOT -

STRENGTH -

THE HERMIT -

WHEEL OF FORTUNE - cannot move, can capture 1-2 directional, randomly
omni(2) moves after capture

JUSTICE 1 cardinal move, 2 (only) cardinal capture - can capture the
last piece to capture

THE HANGED MAN - 1 cardinal move/capture, if captured instead captures
its would-be captor (once)

DEATH -

TEMPERANCE -

THE DEVIL - 1 diagonal, captures pieces at any distance but can be
captured at 1 cardinal by any piece

THE TOWER - can move any number of spaces cardinal on outer 2 edge of
board, pushing up to 1 piece

THE STAR -

THE MOON -

THE SUN -

JUDGEMENT -

THE WORLD -

THE FOOL -

-

Chess 2/DRAFT CHESS

[]

Left image chess variants: Orthodox, Omega, Compound, Shogi, Ultima

Image to the left link

With own pieces and rules from Bullet Chess Heroes (no hp/damage system
but unique pieces with SIMPLE special abilities)

w/difficulty aid overlays for showing where foe pieces can capture on
their next turn, and where they could move next turn, and where they
could capture with a move on a subsequent turn

Complete information hovering over foe pieces

Enhanced capabilities for leader/deputy pieces (replacements for
king/queen)

Major Arcana Tarot card special commander powers or pieces? Forced
leader/deputy pieces?

Judgement - 1 omnidirectional move/capture, automatically captures the
opposed deputy piece

The Immortal - 1 cardinal move/capture, if captured may instead capture
the piece attempting to (once)

The Hanged Man - cannot move or capture, ignores check, can only be
captured from adjacent

Perhaps multiple versions of each piece and piece ranks based on
positioning? (Front row as weakest, back row as elite, leader/deputy
versions best)

Perhaps with rudimentary hp/damage system from bullet chess heroes but
simple weak is 1hp/1dmg, elite is 2hp/2dmg, leader/deputy is 3hp/3dmg.

MAGE piece - can swap places with any piece on your side, no movement or
capture

LANCER piece - captures one piece away if unblocked and moves cardinal 3
spaces

BRUTE piece - moves in cardinal any number of spaces and pushes first
foe piece encountered back one space if it can (unblocked), cannot
capture

CLERIC piece - move diagonal 2 spaces but capture cardinal one space

SPY piece - can swap places with a foe’s piece but is captured when it
does so, cannot move otherwise or capture

ARCHER piece - move cardinal 1 space, can capture at only 2 spaces away
(not adjacent) and does not need to move when capturing

GRAPPLER - can move cardinal up to 2 spaces and at the end of its
movement pull any foe unit a space away (in any cardinal direction) a
space toward the grappler, so they are adjacent (if a valid move)

DRUNK - can move 1 space, the direction of which is equal to the
direction moved by the last unit (excluding any special movements,
cardinal/diagonal only) - after moving the drunk cannot be captured
(unless it is a leader or deputy unit) ~~after its movement your foe
cannot move a unit adjacent to the drunk unit for their next turn~~

SABOTEUR - any foe pieces in the same row/column as a saboteur piece
cannot move (unless they are the only valid option for the player) in a
turn following a turn the saboteur moves, 1 space cardinal
movement/capture

TRAPPER - can move up to 2 spaces cardinally or 1 space diagonally,
enemy pieces cannot move out of spaces adjacent to a trapper

(10)

CAVALIER - can move cardinal any number of spaces, can capture a single
piece adjacent to any position it occupies during its movement

GUARDIAN - can move up to 2 spaces cardinally; if an allied piece is
captured adjacent to the guardian you may choose to substitute the
guardian as the captured piece instead (repositioning the captured piece
to the guardian’s previous space)

BERSERKER piece - can move up to 3 spaces cardinally and can capture any
number of pieces next to itself if it hasn’t moved that turn (cannot
capture normally) - after capturing it cannot move for a number of turns
equal to the number of pieces it captured

BARBARIAN - can move and capture 4 cardinal or diagonal spaces but
cannot act the turn after it moves or captures

SAPPER - move 1 cardinal and capture up to 2 cardinal; if the sapper
captures another piece you may select any adjacent piece to be captured,
but the sapper is also captured

SENTINEL - move/capture 1 cardinal, if an adjacent piece is captured the
sentinel can no longer move but for the remainder of the game
non-leader/non-deputy pieces cannot be captured whilst adjacent to it

DERVISH piece - can move or capture 1 space cardinally or diagonally,
and can continue to capture in the same direction until it has no more
valid captures

JUMPER piece - can move over any piece to any cardinal adjacent
position, or move over their own unit and move that unit with them
(placing it adjacent to their final position)

ROGUE piece - can capture up to 3 spaces in any direction but cannot
move without capturing

DANCER piece - on first turn may move and capture cardinally up to 3
spaces, on second turn may move and capture diagonally up to 3 spaces,
then repeats

(20)

DUELIST piece - can move diagonally/capture up to 1 space and if another
piece attempts to capture it it may move to another diagonally adjacent
space, if valid (if it can’t it is captured) - if it does so it cannot
move on its next turn. A leader/deputy variant can only do this once.

VIGILANTE piece - moves up to two spaces diagonally or one space
cardinally, and automatically captures any piece that captures the
vigilante piece (though is still captured).

HUNTER piece - can move and capture any distance diagonally but after a
valid movement or capture must reposition self to 1 adjacent cardinal
space (if valid)

GAOLER piece - cannot be captured (unless leader/deputy which resists
one capture) and cannot move. Units that may normally ignore enemy
pieces to move through them may not move through a gaoler piece.

PIPER piece - moves and captures 1 space cardinally, but whenever it
moves it may choose any piece in the same column or same row to move in
the same direction (if it is a valid movement).

SHERIFF piece - can move any number of spaces cardinally and
automatically captures adjacent units that remain adjacent for more than
one turn (without moving), cannot capture otherwise

WARDEN piece - can move cardinal up to any distance if the ending spot
is on the outside edge of the board, else maximum 1. Capture is the same
as movement.

COPYCAT piece - any time an adjacent piece moves you may duplicate the
move from the mirror piece’s own position, if it would be a valid
movement. If the movement intersects with a foe’s piece you may stop at
that position and capture the piece.

THUG piece - automatically captures any piece that moves adjacent to it,
even friendly units. Can move up to 2 spaces forward or 1 space in any
other cardinal direction.

ASSASSIN piece - can capture any piece in the same column as it,
ignoring units that would normally block it. Can only move 1 space
cardinally. Cannot capture leader/deputy units.

(40)

FOOL piece - copies the movement of the foe’s last piece moved beginning
in the same space, though originating from its own position, if it is a
valid movement. If the movement intersects with a foe’s piece you may
stop at that position and capture the piece.

TRICKSTER piece - copies the movement of the foes last piece moved
beginning in the same space, though originating from its own position,
if it is a valid movement. The foe’s last piece is returned to its
position before its last move, if that position is still valid.

(42)

The board is 8x8 as normal chess, but there are no pawns.

You draft 9 different piece types before the match begins.

You choose 4 pieces which are placed on the front row, from the edge
inward, mirrored on both sides.

You choose 3 pieces which are placed on the back row from the edge
inward, mirrored on both sides.

This leaves the two inner spaces on your row for which you choose 2
pieces. These are ‘elected’ as leader and deputy; each gains access to
their piece type’s enhanced capabilities.

All chosen piece types must be different but you gain two of each
(excluding leader and deputy).

Capturing the other player’s leader ends the game.

In lieu of a move on your turn you may promote your deputy to leader,
but this turns your leader into a non-enhanced piece.

Add some kind of colour damage/captures, so only red pieces can capture
red pieces etc, and each player has a complement of colour pieces plus
pieces that can change colours

```
