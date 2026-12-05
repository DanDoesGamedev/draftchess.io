// Run: npm test  (node --test, no dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as E from '../engine.js';

const defs = E.indexDefs(JSON.parse(readFileSync(new URL('../data/pieces.json', import.meta.url))));
const variant = JSON.parse(readFileSync(new URL('../data/variants.json', import.meta.url)))[0];

// Empty 8x8 board; place pieces with put(). Each side needs a leader or the game is over.
function empty() {
  const s = E.newGame(variant, [0, 1].map(() => E.defaultArmy(variant, variant.pool.slice(0, 9))));
  s.board.fill(null);
  return s;
}
let n = 0;
function put(s, x, y, type, owner, role = null) {
  s.board[y * s.size + x] = { uid: `t${n++}`, type, owner, role, enhanced: role !== null, immuneUntil: -1 };
  return s.board[y * s.size + x];
}
function withLeaders(s) { put(s, 0, 7, 'lancer', 0, 'leader'); put(s, 7, 0, 'lancer', 1, 'leader'); return s; }
const targets = (s, x, y, kind) => E.pieceActions(s, defs, x, y).filter(a => !kind || a.kind === kind).map(a => a.to.join(',')).sort();
const act = (s, x, y, kind, tx, ty) => E.pieceActions(s, defs, x, y).find(a => a.kind === kind && a.to[0] === tx && a.to[1] === ty);

test('pieces.json: every piece has the fields the engine needs', () => {
  for (const d of Object.values(defs)) {
    for (const k of ['id', 'name', 'glyph', 'text', 'move', 'capture', 'ability', 'enhanced']) assert.ok(k in d, `${d.id}.${k}`);
    if (d.ability) assert.ok(E.ABILITIES[d.ability], `${d.id}: hook ${d.ability} exists`);
  }
  assert.equal(variant.pool.length, 10);
});

test('setup: 16 pieces each, mirrored, leader + deputy in the middle back squares', () => {
  const picks = variant.pool.slice(0, 9);
  const s = E.newGame(variant, [E.defaultArmy(variant, picks), E.defaultArmy(variant, picks)]);
  assert.equal(s.board.filter(p => p?.owner === 0).length, 16);
  assert.equal(E.at(s, 3, 7).role, 'leader');
  assert.equal(E.at(s, 4, 7).role, 'deputy');
  assert.equal(E.at(s, 0, 6).type, E.at(s, 7, 6).type);
  assert.equal(E.at(s, 3, 0).role, 'leader');
});

test('draft: snake order gives 9 each, starts A B B A', () => {
  const o = E.draftOrder(9, 'snake');
  assert.deepEqual(o.slice(0, 4), [0, 1, 1, 0]);
  assert.equal(o.filter(p => p === 0).length, 9);
  assert.equal(o.filter(p => p === 1).length, 9);
});

test('draft: shared pool lets both pick the same type, never twice for one player', () => {
  const picks = [['mage'], []];
  assert.equal(E.canPick(variant, picks, 1, 'mage'), true);
  assert.equal(E.canPick(variant, picks, 0, 'mage'), false);
});

test('Lancer: moves up to 3, captures up to 2 with a clear line', () => {
  const s = withLeaders(empty());
  put(s, 3, 4, 'lancer', 0);
  put(s, 3, 2, 'mage', 1);   // 2 away: capturable
  put(s, 5, 4, 'mage', 1);   // 2 away
  put(s, 4, 4, 'mage', 0);   // blocks the line to (5,4)
  assert.deepEqual(targets(s, 3, 4, 'capture'), ['3,2']);
  assert.ok(targets(s, 3, 4, 'move').includes('3,5'));
});

test('Archer: shoots exactly 2 away over pieces and stays put', () => {
  let s = withLeaders(empty());
  put(s, 3, 4, 'archer', 0);
  put(s, 3, 3, 'mage', 0);
  put(s, 3, 2, 'mage', 1);
  put(s, 4, 3, 'mage', 1); // adjacent: not a target
  assert.deepEqual(targets(s, 3, 4, 'capture'), ['3,2']);
  s = E.apply(s, defs, act(s, 3, 4, 'capture', 3, 2));
  assert.equal(E.at(s, 3, 4).type, 'archer');
  assert.equal(E.at(s, 3, 2), null);
});

test('Mage: swaps with an ally', () => {
  let s = withLeaders(empty());
  put(s, 2, 5, 'mage', 0);
  put(s, 5, 5, 'brute', 0);
  s = E.apply(s, defs, act(s, 2, 5, 'swap', 5, 5));
  assert.equal(E.at(s, 2, 5).type, 'brute');
  assert.equal(E.at(s, 5, 5).type, 'mage');
});

test('Brute: charges and pushes the first enemy back 1; no push if blocked', () => {
  let s = withLeaders(empty());
  put(s, 2, 6, 'brute', 0);
  put(s, 2, 3, 'mage', 1);
  put(s, 5, 6, 'mage', 1);
  put(s, 6, 6, 'mage', 1); // blocks the push to the right
  assert.deepEqual(targets(s, 2, 6, 'push'), ['2,3']);
  assert.deepEqual(targets(s, 2, 6, 'capture'), []);
  s = E.apply(s, defs, act(s, 2, 6, 'push', 2, 3));
  assert.equal(E.at(s, 2, 3).type, 'brute');
  assert.equal(E.at(s, 2, 2).type, 'mage');
});

test('Cleric: moves diagonally, captures 1 cardinal only', () => {
  const s = withLeaders(empty());
  put(s, 3, 4, 'cleric', 0);
  put(s, 3, 3, 'mage', 1);
  put(s, 4, 3, 'mage', 1);
  assert.deepEqual(targets(s, 3, 4, 'capture'), ['3,3']);
  assert.ok(targets(s, 3, 4, 'move').includes('1,2'));
  assert.ok(targets(s, 3, 4, 'move').includes('2,3'));
});

test('Spy: swaps with any enemy and is captured; enhanced spy survives', () => {
  let s = withLeaders(empty());
  put(s, 2, 6, 'spy', 0);
  put(s, 5, 1, 'brute', 1);
  s = E.apply(s, defs, act(s, 2, 6, 'spy', 5, 1));
  assert.equal(E.at(s, 2, 6).type, 'brute');
  assert.equal(E.at(s, 5, 1), null);
  assert.equal(s.captured[1].length, 1);

  let t = empty();
  put(t, 2, 6, 'spy', 0, 'leader');
  put(t, 7, 0, 'lancer', 1, 'leader');
  t = E.apply(t, defs, act(t, 2, 6, 'spy', 7, 0));
  assert.equal(E.at(t, 7, 0).type, 'spy');
  assert.equal(t.winner, null);
});

test('Grappler: after moving, pulls an enemy 2 away next to itself (or skips)', () => {
  let s = withLeaders(empty());
  put(s, 2, 6, 'grappler', 0);
  put(s, 4, 4, 'mage', 1);
  s = E.apply(s, defs, act(s, 2, 6, 'move', 2, 4));
  assert.ok(s.pending);
  assert.equal(s.turn, 0); // still Cyan's turn
  const pull = E.legalActions(s, defs).find(a => a.kind === 'pull');
  s = E.apply(s, defs, pull);
  assert.equal(E.at(s, 3, 4).type, 'mage');
  assert.equal(s.turn, 1);
});

test('Drunk: moves in the last straight direction; then immune for one enemy turn', () => {
  let s = withLeaders(empty());
  put(s, 4, 4, 'drunk', 0);
  put(s, 1, 6, 'saboteur', 0);
  put(s, 6, 1, 'saboteur', 1);
  put(s, 5, 2, 'lancer', 1);
  assert.deepEqual(targets(s, 4, 4), []); // nobody has moved yet
  s = E.apply(s, defs, act(s, 1, 6, 'move', 1, 5)); // Cyan up
  s = E.apply(s, defs, act(s, 6, 1, 'move', 6, 2)); // Amber down
  assert.deepEqual(targets(s, 4, 4), ['4,5']);
  s = E.apply(s, defs, act(s, 4, 4, 'move', 4, 5));
  // Amber lancer at (5,2) cannot capture the immune drunk even if lined up
  put(s, 4, 3, 'lancer', 1);
  assert.deepEqual(targets(s, 4, 3, 'capture'), []);
});

test('Saboteur: enemies in its row/column are jammed next turn unless nothing else can act', () => {
  let s = withLeaders(empty());
  put(s, 3, 5, 'saboteur', 0);
  put(s, 3, 1, 'lancer', 1); // same column after the saboteur moves to (3,4)
  s = E.apply(s, defs, act(s, 3, 5, 'move', 3, 4));
  const froms = E.legalActions(s, defs).filter(a => a.from).map(a => a.from.join(','));
  assert.ok(!froms.includes('3,1'));
  assert.ok(froms.includes('7,0'));
});

test('Trapper: adjacent enemies cannot move away', () => {
  const s = withLeaders(empty());
  put(s, 3, 4, 'trapper', 0);
  put(s, 4, 3, 'lancer', 1);
  assert.deepEqual(E.pieceActions(s, defs, 4, 3), []);
});

test('Promote deputy: deputy becomes leader, old leader loses enhancement', () => {
  let s = withLeaders(empty());
  put(s, 1, 7, 'cleric', 0, 'deputy');
  s = E.apply(s, defs, { kind: 'promote' });
  assert.equal(E.at(s, 1, 7).role, 'leader');
  assert.equal(E.at(s, 0, 7).role, null);
  assert.equal(E.at(s, 0, 7).enhanced, false);
});

test('Capturing the leader wins', () => {
  let s = withLeaders(empty());
  put(s, 7, 2, 'lancer', 0);
  s = E.apply(s, defs, act(s, 7, 2, 'capture', 7, 0));
  assert.equal(s.winner, 0);
});

test('Full game from a real setup: random legal play never throws and ends or runs 300 plies', () => {
  for (let g = 0; g < 20; g++) {
    const pick = () => [...variant.pool].sort(() => Math.random() - 0.5).slice(0, 9);
    let s = E.newGame(variant, [E.defaultArmy(variant, pick()), E.defaultArmy(variant, pick())]);
    for (let i = 0; i < 300 && s.winner === null; i++) {
      const acts = E.legalActions(s, defs);
      s = E.apply(s, defs, acts[Math.floor(Math.random() * acts.length)]);
    }
  }
});
