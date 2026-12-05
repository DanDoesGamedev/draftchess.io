// Draft Chess rules engine. Pure: no DOM, no fetch. Used by game.js (browser) and test/ (node).
// Pieces are data (data/pieces.json). Only pieces with an `ability` need code, in ABILITIES below.
// Board: (x, y), y = 0 is the top. Player 0 starts at the bottom, player 1 at the top.

const VEC = {
  cardinal: [[0, -1], [1, 0], [0, 1], [-1, 0]],
  diagonal: [[1, -1], [1, 1], [-1, 1], [-1, -1]],
};
VEC.omni = [...VEC.cardinal, ...VEC.diagonal];

const patterns = p => (p == null ? [] : Array.isArray(p) ? p : [p]);
const sign = n => Math.sign(n);

// ---------- data helpers ----------

export function indexDefs(list) {
  return Object.fromEntries(list.map(d => [d.id, d]));
}

// Effective rules for a piece: base row, with `enhanced` merged on top for leader/deputy.
export function pieceDef(defs, piece) {
  const base = defs[piece.type];
  if (!piece.enhanced || !base.enhanced) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(base.enhanced)) {
    if (k === 'text') continue;
    const a = base[k];
    const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
    out[k] = isObj(a) && isObj(v) ? { ...a, ...v } : v;
  }
  return out;
}

// ---------- draft ----------

// Player index for each pick. Snake: A B B A A B B A ...
export function draftOrder(picksEach, mode = 'snake') {
  const seq = [];
  for (let i = 0; seq.length < picksEach * 2; i++) {
    if (mode === 'snake') seq.push(i === 0 ? 0 : Math.floor((i + 1) / 2) % 2);
    else seq.push(i % 2);
  }
  return seq;
}

export function canPick(variant, picks, player, type) {
  if (!variant.pool.includes(type)) return false;
  if (picks[player].includes(type)) return false; // own picks must all differ
  if (!variant.shared_pool && picks[1 - player].includes(type)) return false;
  return picks[player].length < variant.draft_size;
}

// Default army from pick order: 1st leader, 2nd deputy, then front row, then back row.
export function defaultArmy(variant, picks) {
  return {
    leader: picks[0],
    deputy: picks[1],
    front: picks.slice(2, 2 + variant.front),
    back: picks.slice(2 + variant.front, 2 + variant.front + variant.back),
  };
}

// ---------- setup ----------

export function newGame(variant, armies) {
  const size = variant.board;
  if (variant.front * 2 !== size || variant.back * 2 + 2 !== size) {
    throw new Error('variant: front/back counts do not fill the board');
  }
  const board = Array(size * size).fill(null);
  let n = 0;
  const put = (x, y, type, owner, role = null) => {
    board[y * size + x] = { uid: `p${owner}-${n++}`, type, owner, role, enhanced: role !== null, immuneUntil: -1 };
  };
  armies.forEach((a, owner) => {
    const backY = owner === 0 ? size - 1 : 0;
    const frontY = owner === 0 ? size - 2 : 1;
    a.front.forEach((t, i) => { put(i, frontY, t, owner); put(size - 1 - i, frontY, t, owner); });
    a.back.forEach((t, i) => { put(i, backY, t, owner); put(size - 1 - i, backY, t, owner); });
    put(size / 2 - 1, backY, a.leader, owner, 'leader');
    put(size / 2, backY, a.deputy, owner, 'deputy');
  });
  return { size, board, turn: 0, ply: 0, lastDir: null, jams: [], pending: null, winner: null, captured: [[], []], history: [] };
}

// ---------- queries ----------

export const at = (s, x, y) => s.board[y * s.size + x];
const inb = (s, x, y) => x >= 0 && y >= 0 && x < s.size && y < s.size;

export function find(s, uid) {
  for (let i = 0; i < s.board.length; i++) {
    const p = s.board[i];
    if (p && p.uid === uid) return { piece: p, x: i % s.size, y: Math.floor(i / s.size) };
  }
  return null;
}

export function capturable(s, piece) {
  return !(piece.role === null && piece.immuneUntil >= s.ply); // Drunk immunity
}

// Is the piece at (x, y) next to an enemy piece whose ability pins (Trapper)?
export function pinned(s, defs, x, y) {
  const me = at(s, x, y);
  for (const [dx, dy] of VEC.omni) {
    const nx = x + dx, ny = y + dy;
    if (!inb(s, nx, ny)) continue;
    const o = at(s, nx, ny);
    if (o && o.owner !== me.owner && ABILITIES[pieceDef(defs, o).ability]?.pins) return true;
  }
  return false;
}

// Is the piece at (x, y) jammed by an enemy Saboteur that moved last turn?
export function jammed(s, x, y) {
  const me = at(s, x, y);
  return s.jams.some(j => {
    if (j.ply !== s.ply) return false;
    const f = find(s, j.uid);
    return f && f.piece.owner !== me.owner && (f.x === x || f.y === y);
  });
}

// ---------- move generation ----------

function standardActions(s, def, x, y, me) {
  const out = [];
  for (const pat of patterns(def.move)) {
    const range = pat.range ?? s.size, min = pat.min ?? 1;
    for (const [dx, dy] of VEC[pat.dirs]) {
      for (let d = 1; d <= range; d++) {
        const tx = x + dx * d, ty = y + dy * d;
        if (!inb(s, tx, ty) || at(s, tx, ty)) break;
        if (d >= min) out.push({ kind: 'move', from: [x, y], to: [tx, ty] });
      }
    }
  }
  const seen = new Set();
  for (const pat of patterns(def.capture)) {
    const range = pat.range ?? s.size, min = pat.min ?? 1;
    for (const [dx, dy] of VEC[pat.dirs]) {
      for (let d = 1; d <= range; d++) {
        const tx = x + dx * d, ty = y + dy * d;
        if (!inb(s, tx, ty)) break;
        const o = at(s, tx, ty);
        if (!o) continue;
        const key = tx + ',' + ty;
        if (o.owner !== me.owner && d >= min && capturable(s, o) && !seen.has(key)) {
          seen.add(key);
          out.push({ kind: 'capture', from: [x, y], to: [tx, ty], stay: !!pat.stay });
        }
        if (!pat.jump) break;
      }
    }
  }
  return out;
}

const relocates = a => a.kind !== 'promote' && !(a.kind === 'capture' && a.stay);

export function pieceActions(s, defs, x, y) {
  const me = at(s, x, y);
  const def = pieceDef(defs, me);
  const hook = ABILITIES[def.ability];
  let acts = standardActions(s, def, x, y, me);
  if (hook?.actions) acts = acts.concat(hook.actions(s, def, x, y, me));
  if (pinned(s, defs, x, y)) acts = acts.filter(a => !relocates(a));
  return acts;
}

export function legalActions(s, defs) {
  if (s.winner !== null) return [];
  if (s.pending) return [...s.pending.options, { kind: 'skip' }];
  let acts = [];
  for (let y = 0; y < s.size; y++) {
    for (let x = 0; x < s.size; x++) {
      const p = at(s, x, y);
      if (p && p.owner === s.turn) acts = acts.concat(pieceActions(s, defs, x, y));
    }
  }
  if (hasRole(s, s.turn, 'deputy') && hasRole(s, s.turn, 'leader')) acts.push({ kind: 'promote' });
  // Saboteur: jammed pieces may act only if nothing else can.
  const free = acts.filter(a => !a.from || !jammed(s, a.from[0], a.from[1]));
  return free.length ? free : acts;
}

function hasRole(s, owner, role) {
  return s.board.some(p => p && p.owner === owner && p.role === role);
}

// ---------- applying actions ----------

function move(s, [fx, fy], [tx, ty]) {
  s.board[ty * s.size + tx] = at(s, fx, fy);
  s.board[fy * s.size + fx] = null;
}

function setLastDir(s, [fx, fy], [tx, ty]) {
  const dx = tx - fx, dy = ty - fy;
  if (dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy)) s.lastDir = [sign(dx), sign(dy)];
}

function take(s, [x, y], by) {
  const p = at(s, x, y);
  s.captured[by].push(p);
  s.board[y * s.size + x] = null;
}

export function apply(state, defs, action) {
  const s = structuredClone(state);
  const me = s.turn;
  const actor = action.from ? at(s, ...action.from) : null;
  switch (action.kind) {
    case 'move':
      move(s, action.from, action.to);
      setLastDir(s, action.from, action.to);
      break;
    case 'capture':
      take(s, action.to, me);
      if (!action.stay) { move(s, action.from, action.to); setLastDir(s, action.from, action.to); }
      break;
    case 'swap': { // Mage
      const [fx, fy] = action.from, [tx, ty] = action.to;
      const other = at(s, tx, ty);
      s.board[ty * s.size + tx] = actor;
      s.board[fy * s.size + fx] = other;
      break;
    }
    case 'spy': {
      const [fx, fy] = action.from, [tx, ty] = action.to;
      const foe = at(s, tx, ty);
      s.board[fy * s.size + fx] = foe;
      if (pieceDef(defs, actor).spy_survives) s.board[ty * s.size + tx] = actor;
      else { s.board[ty * s.size + tx] = null; s.captured[1 - me].push(actor); }
      break;
    }
    case 'push': { // Brute
      const [tx, ty] = action.to, [dx, dy] = action.dir;
      move(s, action.to, [tx + dx, ty + dy]);
      move(s, action.from, action.to);
      setLastDir(s, action.from, action.to);
      break;
    }
    case 'promote':
      for (const p of s.board) {
        if (!p || p.owner !== me) continue;
        if (p.role === 'leader') { p.role = null; p.enhanced = false; }
        else if (p.role === 'deputy') p.role = 'leader';
      }
      break;
    case 'pull': // Grappler follow-up
      move(s, action.from, action.to);
      s.pending = null;
      break;
    case 'skip':
      s.pending = null;
      break;
    default:
      throw new Error('unknown action ' + action.kind);
  }
  s.history.push({ ply: s.ply, player: me, action });

  if (actor) {
    const f = find(s, actor.uid);
    const hook = f && ABILITIES[pieceDef(defs, f.piece).ability];
    if (hook?.after) hook.after(s, defs, action, f);
  }

  for (const p of [1 - me, me]) {
    if (!hasRole(s, p, 'leader')) { s.winner = 1 - p; s.pending = null; return s; }
  }
  if (s.pending) return s; // same player finishes their turn
  s.ply++;
  s.turn = 1 - me;
  s.jams = s.jams.filter(j => j.ply >= s.ply);
  if (legalActions(s, defs).length === 0) s.winner = me; // no legal action = loss
  return s;
}

// ---------- abilities (the only per-piece code) ----------

export const ABILITIES = {
  mage_swap: {
    actions(s, def, x, y, me) {
      const out = [];
      s.board.forEach((p, i) => {
        if (p && p.owner === me.owner && p !== me) out.push({ kind: 'swap', from: [x, y], to: [i % s.size, Math.floor(i / s.size)] });
      });
      return out;
    },
  },

  spy_swap: {
    actions(s, def, x, y, me) {
      const out = [];
      s.board.forEach((p, i) => {
        if (p && p.owner !== me.owner) out.push({ kind: 'spy', from: [x, y], to: [i % s.size, Math.floor(i / s.size)] });
      });
      return out;
    },
  },

  brute_push: {
    actions(s, def, x, y, me) {
      const out = [];
      for (const pat of patterns(def.move)) {
        const range = pat.range ?? s.size;
        for (const [dx, dy] of VEC[pat.dirs]) {
          for (let d = 1; d <= range; d++) {
            const tx = x + dx * d, ty = y + dy * d;
            if (!inb(s, tx, ty)) break;
            const o = at(s, tx, ty);
            if (!o) continue;
            const bx = tx + dx, by = ty + dy;
            if (o.owner !== me.owner && inb(s, bx, by) && !at(s, bx, by)) {
              out.push({ kind: 'push', from: [x, y], to: [tx, ty], dir: [dx, dy] });
            }
            break;
          }
        }
      }
      return out;
    },
  },

  drunk: {
    actions(s, def, x, y, me) {
      if (!s.lastDir) return [];
      const dirs = [s.lastDir];
      if (def.drunk_reverse) dirs.push([-s.lastDir[0], -s.lastDir[1]]);
      const out = [];
      for (const [dx, dy] of dirs) {
        const tx = x + dx, ty = y + dy;
        if (!inb(s, tx, ty)) continue;
        const o = at(s, tx, ty);
        if (!o) out.push({ kind: 'move', from: [x, y], to: [tx, ty] });
        else if (o.owner !== me.owner && capturable(s, o)) out.push({ kind: 'capture', from: [x, y], to: [tx, ty], stay: false });
      }
      return out;
    },
    after(s, defs, action, { piece }) {
      if ((action.kind === 'move' || action.kind === 'capture') && piece.role === null) piece.immuneUntil = s.ply + 1;
    },
  },

  saboteur_jam: {
    after(s, defs, action, { piece }) {
      if (action.kind === 'move' || action.kind === 'capture') s.jams.push({ uid: piece.uid, ply: s.ply + 1 });
    },
  },

  grappler_pull: {
    after(s, defs, action, { piece, x, y }) {
      if (action.kind !== 'move' && action.kind !== 'capture') return;
      const options = [];
      for (const [dx, dy] of VEC.cardinal) {
        const mx = x + dx, my = y + dy, fx = x + 2 * dx, fy = y + 2 * dy;
        if (!inb(s, fx, fy) || at(s, mx, my)) continue;
        const o = at(s, fx, fy);
        if (o && o.owner !== piece.owner) options.push({ kind: 'pull', from: [fx, fy], to: [mx, my] });
      }
      if (options.length) s.pending = { uid: piece.uid, options };
    },
  },

  trapper_pin: { pins: true },
};
