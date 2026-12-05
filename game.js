// Draft Chess UI. Rules live in engine.js, content in data/*.json.
import * as E from './engine.js';

const load = f => fetch(f).then(r => r.json());
const [pieceList, variants, T] = await Promise.all([load('data/pieces.json'), load('data/variants.json'), load('data/tunables.json')]);
const defs = E.indexDefs(pieceList);
const variant = variants.find(v => v.id === T.variant);

// Tunables → CSS so colours are tuned in one place.
const css = document.documentElement.style;
css.setProperty('--bg', T.background);
css.setProperty('--p0', T.player_colours[0]);
css.setProperty('--p1', T.player_colours[1]);
css.setProperty('--sq-light', T.square_light);
css.setProperty('--sq-dark', T.square_dark);
css.setProperty('--hl-move', T.highlight_move);
css.setProperty('--hl-capture', T.highlight_capture);
css.setProperty('--hl-special', T.highlight_special);
css.setProperty('--board-max', T.board_max_px + 'px');

const app = document.getElementById('app');
const NAMES = T.player_names;
const FILES = 'abcdefghijklmnop';
const sqName = (s, [x, y]) => FILES[x] + (s.size - y);

const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k.nodeType ? k : String(k));
  return el;
};
const who = p => h('span', { class: `who p${p}` }, NAMES[p]);

let ui;
function reset() {
  ui = { screen: 'title', picks: [[], []], order: E.draftOrder(variant.draft_size, variant.draft_order), armies: [], placing: 0, slotSel: null, game: null, sel: null, hover: null };
}

document.getElementById('rules-btn').onclick = () => document.getElementById('rules').showModal();

function render() {
  app.replaceChildren(({ title: titleScreen, draft: draftScreen, place: placeScreen, game: gameScreen })[ui.screen]());
}

// ---------- title ----------
function titleScreen() {
  return h('section', { class: 'title' },
    h('p', {}, 'Chess with no pawns. Draft 9 oddball piece types, elect a leader and a deputy, and capture the enemy leader.'),
    h('p', { class: 'muted' }, `Two players, one screen. ${variant.pool.length} pieces in the pool.`),
    h('button', { class: 'btn primary', onclick: () => { ui.screen = 'draft'; render(); } }, 'Start draft'));
}

// ---------- draft ----------
function draftScreen() {
  const i = ui.picks[0].length + ui.picks[1].length;
  const p = ui.order[i];
  const pick = id => {
    ui.picks[p].push(id);
    if (ui.picks[0].length + ui.picks[1].length === ui.order.length) {
      ui.armies = ui.picks.map(pk => E.defaultArmy(variant, pk));
      ui.screen = 'place'; ui.placing = 0;
    }
    render();
  };
  const twice = i > 0 && ui.order[i - 1] === p ? ' (second pick in a row)' : '';
  return h('section', { class: `p${p}` },
    h('p', { class: 'turn' }, who(p), ` picks: ${ui.picks[p].length + 1} of ${variant.draft_size}${twice}`),
    h('p', { class: 'hint' }, 'Your first two picks start as leader and deputy. You can rearrange after the draft.'),
    h('div', { class: 'pool' }, variant.pool.map(id => {
      const d = defs[id];
      const takenBy = [0, 1].filter(q => ui.picks[q].includes(id)).map(q => NAMES[q]);
      return h('button', { class: 'card', disabled: !E.canPick(variant, ui.picks, p, id), onclick: () => pick(id), 'aria-label': `Pick ${d.name}` },
        chip(d.glyph, p), h('span', { class: 'name' }, d.name),
        h('span', { class: 'text' }, d.text),
        takenBy.length ? h('span', { class: 'taken' }, 'Picked by ' + takenBy.join(', ')) : null);
    })),
    h('div', { class: 'rosters' }, [0, 1].map(q => h('div', { class: `roster p${q}` },
      h('h3', {}, `${NAMES[q]} (${ui.picks[q].length}/${variant.draft_size})`),
      h('ol', {}, ui.picks[q].map(id => h('li', {}, defs[id].name)))))));
}

function chip(glyph, p, extra = '') {
  return h('span', { class: `piece p${p} ${extra}`, style: 'width:36px;font-size:13px' }, glyph);
}

// ---------- placement ----------
function placeScreen() {
  const p = ui.placing;
  const a = ui.armies[p];
  const slots = [['leader', 0, 'Leader'], ['deputy', 0, 'Deputy'],
    ...a.front.map((_, i) => ['front', i, i === 0 ? 'Edge' : `${i + 1}`]),
    ...a.back.map((_, i) => ['back', i, i === 0 ? 'Edge' : `${i + 1}`])];
  const get = ([k, i]) => (k === 'leader' || k === 'deputy') ? a[k] : a[k][i];
  const set = ([k, i], v) => { if (k === 'leader' || k === 'deputy') a[k] = v; else a[k][i] = v; };
  const same = (x, y) => x && y && x[0] === y[0] && x[1] === y[1];
  const tap = slot => {
    if (!ui.slotSel) ui.slotSel = slot;
    else if (same(ui.slotSel, slot)) ui.slotSel = null;
    else { const t = get(ui.slotSel); set(ui.slotSel, get(slot)); set(slot, t); ui.slotSel = null; }
    render();
  };
  const slotBtn = s => h('button', { class: 'slot' + (same(ui.slotSel, s) ? ' sel' : ''), onclick: () => tap(s), 'aria-label': `${s[2]}: ${defs[get(s)].name}` },
    chip(defs[get(s)].glyph, p, s[0] === 'leader' || s[0] === 'deputy' ? 'enh' : ''), defs[get(s)].name);
  const row = (label, list) => h('div', { class: 'slotrow' }, h('span', {}, label), h('div', { class: 'group' }, list.map(slotBtn)));
  return h('section', { class: `p${p}` },
    h('p', { class: 'turn' }, who(p), ': set up your army'),
    h('p', { class: 'hint' }, 'Tap two pieces to swap their places. Front and back pieces come in pairs, mirrored from the edge inward. Leader and deputy are single and enhanced.'),
    h('div', { class: 'slots' },
      row('Leader', [slots[0]]), row('Deputy', [slots[1]]),
      row('Front', slots.filter(s => s[0] === 'front')), row('Back', slots.filter(s => s[0] === 'back'))),
    h('button', { class: 'btn primary', onclick: () => {
      ui.slotSel = null;
      if (p === 0) ui.placing = 1;
      else { ui.game = E.newGame(variant, ui.armies); ui.screen = 'game'; }
      render();
    } }, p === 0 ? `Done, pass to ${NAMES[1]}` : 'Start game'));
}

// ---------- game ----------
function selectedActions(g) {
  if (g.pending) return E.legalActions(g, defs).filter(a => a.kind === 'pull'); // skip is a button
  if (!ui.sel) return [];
  return E.legalActions(g, defs).filter(a => a.from && a.from[0] === ui.sel[0] && a.from[1] === ui.sel[1]);
}
// Which square you tap to do an action. Pulls are tapped on the enemy being pulled.
const targetOf = a => (a.kind === 'pull' ? a.from : a.to);
const markOf = a => (a.kind === 'move' ? 'move' : a.kind === 'capture' ? 'capture' : 'special');

function doAction(a) {
  ui.game = E.apply(ui.game, defs, a);
  ui.sel = null;
  render();
}

function onSquare(x, y) {
  const g = ui.game;
  if (g.winner !== null) return;
  const hit = selectedActions(g).find(a => { const [tx, ty] = targetOf(a); return tx === x && ty === y; });
  if (hit) return doAction(hit);
  if (g.pending) return;
  const p = E.at(g, x, y);
  ui.sel = p && p.owner === g.turn && !(ui.sel && ui.sel[0] === x && ui.sel[1] === y) ? [x, y] : null;
  ui.hover = p ? [x, y] : ui.hover;
  render();
}

function gameScreen() {
  const g = ui.game;
  const acts = selectedActions(g);
  const marks = new Map(acts.map(a => [targetOf(a).join(','), markOf(a)]));
  const last = g.history.at(-1)?.action;
  const lastSq = new Set(last?.from ? [last.from.join(','), (last.to || []).join(',')] : []);
  const legal = E.legalActions(g, defs);
  const movable = new Set(legal.filter(a => a.from).map(a => a.from.join(',')));

  const board = h('div', { class: 'board', role: 'grid', 'aria-label': 'Board' });
  for (let y = 0; y < g.size; y++) {
    for (let x = 0; x < g.size; x++) {
      const p = E.at(g, x, y);
      const key = x + ',' + y;
      const cls = ['sq', (x + y) % 2 ? '' : 'light', lastSq.has(key) ? 'last' : '', movable.has(key) ? 'can-act' : '', ui.sel && ui.sel.join(',') === key ? `sel p${g.turn}` : ''].join(' ');
      const kids = [];
      if (x === 0) kids.push(h('span', { class: 'coord' }, g.size - y));
      if (p) {
        const st = [p.enhanced ? 'enh' : '',
          p.owner === g.turn && !movable.has(key) && g.winner === null && (E.jammed(g, x, y) || E.pinned(g, defs, x, y)) ? (E.jammed(g, x, y) ? 'jam' : 'pin') : '',
          !E.capturable(g, p) ? 'immune' : ''].join(' ');
        kids.push(h('span', { class: `piece p${p.owner} ${st}` }, defs[p.type].glyph,
          p.role ? h('span', { class: 'role' }, p.role === 'leader' ? 'L' : 'D') : null));
      }
      if (marks.has(key)) kids.push(h('span', { class: `mark ${marks.get(key)}` }));
      const label = (p ? `${NAMES[p.owner]} ${defs[p.type].name}${p.role ? ' ' + p.role : ''}` : 'empty') + ' ' + sqName(g, [x, y]);
      board.append(h('button', {
        class: cls, 'aria-label': label,
        onclick: () => onSquare(x, y),
        onmouseenter: () => { if (p) { ui.hover = [x, y]; renderInfo(); } },
      }, kids));
    }
  }

  const panel = h('div', { class: 'panel' });
  if (g.winner !== null) {
    panel.append(h('div', { class: `result p${g.winner}` },
      h('h2', {}, `${NAMES[g.winner]} wins`),
      h('p', { class: 'muted' }, lastReason(g)),
      h('button', { class: 'btn primary', onclick: () => { reset(); ui.screen = 'draft'; render(); } }, 'Draft again')));
  } else {
    panel.append(h('p', { class: `turn p${g.turn}` }, who(g.turn), g.pending ? ': pull an enemy next to your grappler, or skip' : ' to move'));
    const promote = legal.find(a => a.kind === 'promote');
    const skip = legal.find(a => a.kind === 'skip');
    panel.append(h('div', { class: 'actions' },
      skip ? h('button', { class: 'btn', onclick: () => doAction(skip) }, 'Skip pull') : null,
      promote ? h('button', { class: 'btn', onclick: () => doAction(promote), title: 'Uses your turn' }, 'Promote deputy') : null));
    const jams = g.jams.some(j => j.ply === g.ply);
    if (jams) panel.append(h('p', { class: 'muted' }, 'Dashed pieces are jammed by a saboteur this turn.'));
  }
  panel.append(h('div', { class: 'info', id: 'info' }));
  panel.append(h('div', { class: 'captured' }, [0, 1].map(q => h('div', {}, h('b', {}, `${NAMES[q]} took: `),
    g.captured[q].map(p => defs[p.type].glyph).join(' ') || '—'))));
  panel.append(h('button', { class: 'ghost', onclick: () => { if (confirm('Abandon this game and draft again?')) { reset(); ui.screen = 'draft'; render(); } } }, 'New game'));

  queueMicrotask(renderInfo);
  return h('section', { class: 'game' }, board, panel);
}

function lastReason(g) {
  const last = g.history.at(-1);
  const leaderAlive = q => g.board.some(p => p && p.owner === q && p.role === 'leader');
  return leaderAlive(1 - g.winner) ? `${NAMES[1 - g.winner]} has no legal moves.` : `${NAMES[1 - g.winner]}'s leader was captured${last ? ' on ' + sqName(g, last.action.to || last.action.from) : ''}.`;
}

function renderInfo() {
  const box = document.getElementById('info');
  if (!box) return;
  const g = ui.game;
  const pos = ui.sel || ui.hover;
  const p = pos && E.at(g, ...pos);
  if (!p) { box.replaceChildren(h('p', { class: 'muted' }, 'Tap a piece to see what it does.')); return; }
  const d = defs[p.type];
  const status = [];
  if (E.pinned(g, defs, ...pos)) status.push('Trapped: next to an enemy trapper, cannot move away.');
  if (E.jammed(g, ...pos)) status.push('Jammed by a saboteur this turn.');
  if (!E.capturable(g, p)) status.push('Drunk: cannot be captured this turn.');
  box.className = `info p${p.owner}`;
  box.replaceChildren(
    h('h3', {}, `${d.name}${p.role ? ' · ' + p.role : ''}`),
    h('p', { class: 'muted' }, `${NAMES[p.owner]} · ${sqName(g, pos)}`),
    h('p', {}, d.text),
    d.enhanced?.text ? h('p', { class: p.enhanced ? 'enhtext' : 'muted' }, (p.enhanced ? 'Enhanced. ' : '') + d.enhanced.text) : null,
    ...status.map(t => h('p', { class: 'muted' }, t)));
}

reset();
render();
