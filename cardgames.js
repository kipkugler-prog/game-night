// Card games for game night: the table is on the TV, each player's hand is on their phone.
// Hand and Foot, Spades, Golf, War, Line 'Em Up (take turns) and Speed (everyone at once).
// The TV is the referee. Each game keeps its whole table in one JSON string (S.g.b), because the database drops empty lists.
// A game is a small rule book: deal(), actors(), act(), cpu(), rest(), over(), standings(), tv(), phone(), tap().
// act() returns true, or a sentence that says why the move isn't allowed. Phones run the same act() to check a move before sending it.
import { esc, shuffle, obj, avatar } from './common.js?v=20261223b';

// ---------- cards: 0-51 = suit * 13 + (rank - 1), 52-53 = jokers, + 54 for each extra deck ----------
const RK = ['★', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RN = ['Joker', 'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];
const RP = ['Jokers', 'Aces', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens', 'Jacks', 'Queens', 'Kings'];
const SY = ['♠\uFE0E', '♥\uFE0E', '♦\uFE0E', '♣\uFE0E'], SN = ['spades', 'hearts', 'diamonds', 'clubs'];
const base = c => c % 54;
const rk = c => base(c) > 51 ? 0 : base(c) % 13 + 1;
const su = c => base(c) > 51 ? 4 : Math.floor(base(c) / 13);
const red = c => su(c) === 1 || su(c) === 2;
const hi = c => rk(c) === 1 ? 14 : rk(c); // ace high
const cn = c => rk(c) ? `${RN[rk(c)]} of ${SN[su(c)]}` : 'Joker';
const deck = (n = 1, jokers = false) => { const d = []; for (let k = 0; k < n; k++) for (let i = 0; i < (jokers ? 54 : 52); i++) d.push(k * 54 + i); return shuffle(d); };
const card = (c, cls = '') => c == null ? `<span class="pcd back ${cls}" aria-hidden="true"></span>`
  : `<span class="pcd${red(c) ? ' r' : ''}${rk(c) ? '' : ' jk'} ${cls}" role="img" aria-label="${esc(cn(c))}"><b>${RK[rk(c)]}</b><i>${rk(c) ? SY[su(c)] : 'WILD'}</i></span>`;
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const clone = o => JSON.parse(JSON.stringify(o));
const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} & ${a[a.length - 1]}`;

// ---------- players ----------
const CPU = ['Pinecone Pete', 'Mossy Rose', 'Acorn Andy', 'Willow', 'Birch Bob', 'Fern'];
const isCpu = u => /^cpu\d$/.test(u);
const nm = (t, P, i) => isCpu(t.seats[i]) ? CPU[+t.seats[i][3]] : (P[t.seats[i]] && P[t.seats[i]].name) || 'Someone';
const face = (t, P, i, sz = 'sm') => isCpu(t.seats[i]) ? `<span class="av ${sz} cpu" aria-hidden="true">🌲</span>` : avatar(P[t.seats[i]], sz);
const isAway = (H, u) => !isCpu(u) && !(H.P[u] && H.P[u].online !== false);
// whoever has sat out the most plays first, so everyone gets a turn at the 4-player games
function pickSeats(H, max) {
  const sat = H.S.cardsPlayed = obj(H.S.cardsPlayed);
  const all = H.online().filter(p => !p.bot).map((p, i) => ({ u: p.uid, k: sat[p.uid] || 0, i })).sort((a, b) => a.k - b.k || a.i - b.i);
  const inn = all.slice(0, max).sort((a, b) => a.i - b.i).map(x => x.u);
  inn.forEach(u => { sat[u] = (sat[u] || 0) + 1; });
  return { seats: inn, bench: all.slice(max).map(x => x.u) };
}
const fill = (seats, n) => { const s = seats.slice(); for (let k = 0; s.length < n; k++) s.push('cpu' + k); return s; };
const seatRows = (t, P, on, info) => t.seats.map((_, i) => `<li class="${on.includes(i) ? 'on' : ''}">${face(t, P, i)}<span class="nm">${esc(nm(t, P, i))}</span><span class="pc">${info(i)}</span></li>`).join('');
const side = (kick, body, rule = '') => `<aside class="pside"><p class="kick">${esc(kick)}</p>${body}${rule ? `<p class="prule">${esc(rule)}</p>` : ''}</aside>`;
const soloSide = (t, P, on, kick, info, rule) => side(kick, `<div class="pteam"><ul>${seatRows(t, P, on, info)}</ul></div>`, rule);
const turnHead = (t, P, i, text = '') => `<div class="pturn">${face(t, P, i, 'lg')}<h2>${esc(text || `${nm(t, P, i)}’s turn`)}</h2></div>`;
const msgP = t => `<p class="pmsg">${esc(t.msg || '')}</p>`;
// a row of tappable cards for the phone
const handHTML = (cs, o = {}) => `<div class="phand">${cs.map(c => `<button type="button" class="pcb${o.can && o.can(c) ? ' can' : ''}${o.sel && o.sel(c) ? ' sel' : ''}" data-c="${c}"${o.off ? ' disabled' : ''} aria-label="${esc(cn(c))}">${card(c)}</button>`).join('') || '<p class="phint">No cards left.</p>'}</div>`;
const btn = (a, label, cls = '', off = false) => `<button type="button" class="cgb ${cls}" data-a="${a}"${off ? ' disabled' : ''}>${label}</button>`;

// ---------- the engine: turns a rule book into a Pinewood Party game ----------
const PRIZE = [3000, 1500, 1000, 500];
const read = S => { try { return JSON.parse(S.g.b); } catch (e) { return null; } };
const write = (H, t) => { H.S.g.b = JSON.stringify(t); };
let ui = { gid: '' };

function make(d) {
  const G = {
    id: d.id, name: d.name, color: d.color, blurb: d.blurb, settings: d.settings, quick: true, live: !!d.live, livePhase: 'live', check: () => '',
    start(H, o) {
      const { seats, bench } = pickSeats(H, d.max);
      const t = d.deal(seats, o); t.o = o; t.bench = bench; t.gid = Math.random().toString(36).slice(2, 9); t.miss = {};
      H.S.g = { b: '', scores: {} };
      if (d.live) { write(H, t); H.phase('ready', { auto: 5, view: { q: 0 } }); return; }
      this.go(H, t);
    },
    go(H, t) {
      if (t.done) return this.finish(H, t);
      write(H, t);
      if (t.hold) { H.phase('show', { auto: t.hold }); return; }
      const act = d.actors(t).map(i => t.seats[i]), hum = act.filter(u => !isCpu(u) && !((t.miss[u] || 0) > 1 && isAway(H, u))), clock = d.clock || +t.o.clock || 0;
      if (!hum.length) { H.phase('turn', { auto: d.pace || 1.5 }); return; }
      H.phase('turn', { dur: clock, expect: hum });
      this.away(H, clock);
    },
    // someone's phone went dark: give them 15 seconds to come back, then the computer plays for them
    away(H, clock = 0) {
      const S = H.S, ex = Object.keys(obj(S.expect)); if (S.phase !== 'turn' || !ex.length || clock) return false;
      const gone = ex.every(u => isAway(H, u));
      if (gone && !S.deadline) { S.deadline = H.now() + 15000; return true; }
      if (!gone && S.deadline && !S.dur) { S.deadline = null; return true; }
      return false;
    },
    onPlayers(H) { if (d.live) return false; const t = read(H.S); return !!t && this.away(H, d.clock || +t.o.clock || 0); },
    next(H) {
      const S = H.S; let t = read(S); if (!t) return;
      if (d.live) {
        if (S.phase === 'ready') { S.phase = 'live'; S.g.t0 = H.now(); H.phase('live', { view: { q: 1 } }); }
        else if (d.nudge) { d.nudge(t); write(H, t); S.view.q++; }
        return;
      }
      t.err = '';
      if (S.phase === 'show') { t.hold = 0; d.rest(t, H.P); return this.go(H, t); }
      for (const i of d.actors(t)) {
        const u = t.seats[i], x = obj(H.inputs[u]); let ok = false;
        if (x.j) {
          const t2 = clone(t); let r = 'That move didn’t work. Try again.';
          try { r = d.act(t2, i, JSON.parse(x.j), H.P); } catch (e) {}
          if (r === true) { t = t2; t.miss[u] = 0; ok = true; } else { t.err = r; return this.go(H, t); }
        }
        if (!ok) { if (!isCpu(u)) t.miss[u] = (t.miss[u] || 0) + 1; d.cpu(t, i, H.P); }
      }
      if (d.after) d.after(t, H.P);
      this.go(H, t);
    },
    finish(H, t) {
      write(H, t);
      const st = d.standings(t), g = H.S.g, uniq = [...new Set(st)].sort((a, b) => b - a);
      g.scores = {};
      if (uniq.length > 1) t.seats.forEach((u, i) => { if (!isCpu(u)) g.scores[u] = PRIZE[Math.min(3, uniq.indexOf(st[i]))]; });
      H.finish();
      const win = t.seats.map((_, i) => i).filter(i => st[i] === uniq[0]);
      H.S.view.champ = uniq.length < 2 ? 'It’s a tie!' : `${list(win.map(i => nm(t, H.P, i)))} ${win.length > 1 ? 'win' : 'wins'}${d.line ? `, ${d.line(t, uniq)}` : ''}!`;
    },
    end(H) { const t = read(H.S); if (t) this.finish(H, t); else H.finish(); },
    // ---- everyone-at-once games ----
    onInput(H) { return this.onLive(H); },
    onLive(H) {
      const S = H.S; if (S.phase !== 'live') return false;
      const t = read(S); let ch = false; t.seen = t.seen || {};
      const q = [];
      for (const [u, x] of Object.entries(H.inputs)) { const i = t.seats.indexOf(u); if (i < 0 || !obj(x).j) continue; try { for (const m of JSON.parse(x.j)) if (m.n > (t.seen[u] || 0)) q.push([m.n, i, u, m.a]); } catch (e) {} }
      q.sort((a, b) => a[0] - b[0]);
      for (const [n, i, u, a] of q) { t.seen[u] = Math.max(t.seen[u] || 0, n); if (!t.done && d.act(t, i, a, H.P) === true) ch = true; }
      if (q.length) write(H, t);
      if (t.done) { this.finish(H, t); return true; }
      if (ch) S.view.q++;
      return ch;
    },
    onTick(H) {
      const S = H.S; if (!d.live || S.phase !== 'live') return false;
      const t = read(S), was = JSON.stringify(t); d.tick(t, H.now(), H.P);
      if (JSON.stringify(t) === was) return false;
      write(H, t); if (t.done) this.finish(H, t); else S.view.q++;
      return true;
    },
    tv(S, P) {
      const t = read(S); if (!t) return '';
      const bench = t.bench.length ? `<p class="cgbench">Up next game: ${esc(list(t.bench.map(u => (P[u] && P[u].name) || 'Someone')))}</p>` : '';
      if (S.phase === 'ready') return `<div class="center"><h2 class="qbig">${esc(d.name)}</h2><p class="sub">${esc(d.ready)}</p><p class="sub">Get your phones ready…</p></div>`;
      return `<div class="pwrap cg cg-${d.id}">${d.tv(t, P, d.live || S.phase === 'show' ? [] : d.actors(t), S.phase)}</div>${bench}`;
    },
    phone(S, me, mine, P = {}) {
      const t = read(S); if (!t) return '';
      const i = t.seats.indexOf(me);
      if (i < 0) return `<div class="wait w-tv"><h2>${t.bench.includes(me) ? 'You’re up next game!' : 'Watching this one'}</h2><p>This table is full. Cheer them on from the couch.</p></div>`;
      if (S.phase === 'ready') return `<div class="wait w-tv"><h2>Get ready…</h2><p>${esc(d.ready)}</p></div>`;
      if (ui.gid !== t.gid) ui = { gid: t.gid, sel: [], n: 0, q: [] };
      return `<div class="cgp cgp-${d.id}${mine && !d.live ? ' busy' : ''}" data-cg="${i}">${this.view(S, t, i, P, !!mine)}</div>`;
    },
    view(S, t, i, P, busy) {
      const my = d.live ? S.phase === 'live' : S.phase === 'turn' && !busy && d.actors(t).includes(i);
      const err = ui.err || (my && t.err) || '';
      return d.phone(t, i, P, my, ui, S.phase) + (err ? `<p class="cgerr" role="alert">${esc(err)}</p>` : '');
    },
    bindPhone({ root, submit, send: push, S, me, P, mine }) {
      const box = root.querySelector('[data-cg]'); if (!box) return;
      const t = read(S), i = +box.dataset.cg, my = S.phase === 'turn' && !mine && !d.live && d.actors(t).includes(i);
      if (my && ui.buzz !== t.gid + (t.turnNo || 0)) { ui.buzz = t.gid + (t.turnNo || 0); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} }
      const redraw = () => { box.innerHTML = this.view(S, t, i, P, !!mine); };
      const send = a => {
        if (d.live) { ui.n = Math.max(ui.n + 1, Date.now()); ui.q = ui.q.concat({ n: ui.n, a }).slice(-6); push({ j: JSON.stringify(ui.q) }); return; }
        let r; try { r = d.act(clone(t), i, a, P); } catch (e) { r = 'That move didn’t work.'; }
        if (r !== true) { ui.err = r; redraw(); return; }
        ui.sel = []; ui.err = ''; submit({ j: JSON.stringify(a), t: Date.now() });
      };
      box.addEventListener(d.live ? 'pointerdown' : 'click', e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (d.live) e.preventDefault();
        ui.err = ''; d.tap({ t, i, P, my: d.live || my, ui, send, redraw, b, a: b.dataset.a, c: b.dataset.c == null ? null : +b.dataset.c, k: b.dataset.k == null ? null : +b.dataset.k });
      });
    }
  };
  return G;
}
const CLOCK = { k: 'clock', label: 'Turn timer', opts: [[0, 'Off'], [30, '30 sec'], [60, '60 sec']], def: 0 };
const MIX = { k: 'mix', label: 'Partners', opts: [['join', 'Join order'], ['mix', 'Mix us up']], def: 'join' };

// ==================== Golf (lowest score wins) ====================
const gv = c => rk(c) === 2 ? -2 : rk(c) === 13 ? 0 : rk(c) > 10 ? 10 : rk(c);
const gMate = i => i < 3 ? i + 3 : i - 3;
function gScore(h, all) { let s = 0; for (let c = 0; c < 3; c++) { const a = h[c], b = h[c + 3], ua = all || a[1], ub = all || b[1]; if (ua && ub && rk(a[0]) === rk(b[0])) continue; if (ua) s += gv(a[0]); if (ub) s += gv(b[0]); } return s; }
function gDeal(t) {
  const n = t.seats.length, d = deck(n > 4 ? 2 : 1);
  t.hands = t.seats.map(() => { const h = d.splice(0, 6).map(c => [c, 0]); shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2).forEach(k => { h[k][1] = 1; }); return h; });
  t.disc = [d.pop()]; t.deck = d; t.turn = t.hole % n; t.held = null; t.last = -1;
  t.msg = `Hole ${t.hole + 1}. Two cards are flipped for everyone. Low score wins!`;
}
const gGrid = (h, o = {}) => `<div class="cggolf">${h.map(([c, up], k) => { const pair = up && h[gMate(k)][1] && rk(c) === rk(h[gMate(k)][0]); const inner = card(up || o.all ? c : null, pair ? 'pair' : ''); return o.tap ? `<button type="button" class="pcb${o.can(k) ? ' can' : ''}" data-a="spot" data-k="${k}"${o.can(k) ? '' : ' disabled'} aria-label="Card ${k + 1}${up ? ', ' + esc(cn(c)) : ', face down'}">${inner}</button>` : inner; }).join('')}</div>`;
const golf = make({
  id: 'golf', name: 'Golf', color: '#2f6c27', max: 8,
  blurb: 'Six cards, mostly face down. Swap in low cards and match pairs in a column. Lowest score wins.',
  settings: [{ k: 'holes', label: 'Holes', opts: [[1, '1'], [3, '3'], [5, '5'], [9, '9']], def: 3 }, CLOCK],
  deal(hum, o) { const seats = fill(hum, 2), t = { seats, holes: +o.holes || 3, hole: 0, tot: seats.map(() => 0), turnNo: 0 }; gDeal(t); return t; },
  actors: t => [t.turn],
  act(t, i, a, P) {
    const h = t.hands[i], who = nm(t, P, i);
    if (a.a === 'deck') { if (t.held != null) return 'You already have a card.'; if (!t.deck.length) { const top = t.disc.pop(); t.deck = shuffle(t.disc); t.disc = [top]; } t.held = t.deck.pop(); t.from = 'deck'; t.msg = `${who} drew the ${cn(t.held)}.`; return true; }
    if (a.a === 'disc') { if (t.held != null || !t.disc.length) return 'You already have a card.'; t.held = t.disc.pop(); t.from = 'disc'; t.msg = `${who} took the ${cn(t.held)}.`; return true; }
    if (t.held == null || !h[a.k]) return 'Take a card first.';
    if (a.a === 'swap') { const old = h[a.k][0]; h[a.k] = [t.held, 1]; t.disc.push(old); t.msg = `${who} swapped in the ${cn(t.held)} and threw away the ${cn(old)}.`; }
    else if (a.a === 'flip') { if (t.from !== 'deck') return 'You have to use a card from the discard pile.'; if (h[a.k][1]) return 'Flip a face-down card.'; t.disc.push(t.held); h[a.k][1] = 1; t.msg = `${who} threw away the ${cn(t.held)} and flipped a card.`; }
    else return 'Try again.';
    t.held = null; t.turnNo++;
    if (t.last < 0 && h.every(x => x[1])) { t.last = i; t.msg += ` That’s all ${who}’s cards! Everyone else gets one last turn.`; }
    t.turn = (i + 1) % t.seats.length;
    if (t.turn === t.last) {
      const s = t.hands.map(x => gScore(x, true)); s.forEach((v, k) => { t.tot[k] += v; }); t.hands.forEach(x => x.forEach(y => { y[1] = 1; }));
      t.hole++; t.sum = s; t.hold = 9; const b = Math.min(...s); t.msg = `Hole ${t.hole} is done. ${list(s.map((v, k) => v === b ? nm(t, P, k) : '').filter(Boolean))} had the best hole with ${b}!`;
    }
    return true;
  },
  rest(t) { t.sum = null; if (t.hole >= t.holes) t.done = true; else gDeal(t); },
  cpu(t, i, P) {
    const h = t.hands[i];
    const gain = (c, k) => { const m = h[gMate(k)], old = h[k][1] ? (m[1] && rk(m[0]) === rk(h[k][0]) ? -gv(m[0]) : gv(h[k][0])) : 5.5; return old - (m[1] && rk(m[0]) === rk(c) ? -gv(m[0]) : gv(c)); };
    const best = c => h.map((_, k) => [gain(c, k), k]).sort((a, b) => b[0] - a[0])[0];
    if (t.held == null) return void this.act(t, i, { a: t.disc.length && best(t.disc[t.disc.length - 1])[0] >= 3 ? 'disc' : 'deck' }, P);
    const [g, k] = best(t.held), down = h.map((x, j) => x[1] ? -1 : j).filter(j => j >= 0);
    if (g > 0 || t.from === 'disc' || !down.length) this.act(t, i, { a: 'swap', k }, P); else this.act(t, i, { a: 'flip', k: shuffle(down)[0] }, P);
  },
  standings: t => t.tot.map(v => -v),
  line: (t, u) => `with a low score of ${-u[0]}`,
  tv(t, P, on) {
    return soloSide(t, P, on, t.holes > 1 ? `Golf · hole ${Math.min(t.hole + (t.sum ? 0 : 1), t.holes)} of ${t.holes}` : 'Golf', i => `<b class="gold">${t.tot[i]}</b>`, 'King 0 · 2 is −2 · Ace 1 · Jack and Queen 10 · a matching column is 0')
      + `<div class="pmid">${t.sum ? '<div class="pturn"><h2>Here are the cards!</h2></div>' : turnHead(t, P, t.turn)}<div class="cgmid tight"><div class="cgpile">${card(null)}<small>Deck</small></div><div class="cgpile">${t.disc.length ? card(t.disc[t.disc.length - 1]) : '<span class="pcd none"></span>'}<small>Discard</small></div>${t.held != null ? `<div class="cgpile">${card(t.held, 'pop')}<small>Drawn</small></div>` : ''}</div>
      <div class="cgboards n${t.seats.length}">${t.hands.map((h, i) => `<div class="cgbd${on.includes(i) ? ' on' : ''}"><p>${face(t, P, i)} ${esc(nm(t, P, i))} <b class="gold">${t.sum ? t.sum[i] : gScore(h)}</b></p>${gGrid(h)}</div>`).join('')}</div>${msgP(t)}</div>`;
  },
  phone(t, i, P, my, ui) {
    const h = t.hands[i], held = my && t.held != null, tossing = held && ui.toss === t.turnNo, top = t.disc[t.disc.length - 1];
    return `<h2>${t.sum ? `You got ${t.sum[i]} on that hole` : my ? 'Your turn!' : `${esc(nm(t, P, t.turn))}’s turn`}</h2>
      <p class="phint">${!my ? esc(t.msg) : !held ? 'Take a card: tap the deck or the discard pile.' : tossing ? 'Now tap a face-down card to flip it.' : 'Tap one of your cards to swap it out.'}</p>
      <div class="cgmid sm">${held ? `<div class="cgpile">${card(t.held)}<small>${tossing ? 'Throwing away' : 'Your new card'}</small></div>` : `<div class="cgpile"><button type="button" class="pcb${my ? ' can' : ''}" data-a="deck"${my ? '' : ' disabled'} aria-label="Draw from the deck">${card(null)}</button><small>Deck</small></div><div class="cgpile">${top == null ? '' : `<button type="button" class="pcb${my ? ' can' : ''}" data-a="disc"${my ? '' : ' disabled'} aria-label="Take the ${esc(cn(top))}">${card(top)}</button>`}<small>Discard</small></div>`}</div>
      ${gGrid(h, { tap: 1, can: k => held && (!tossing || !h[k][1]) })}<p class="psmall">Showing ${gScore(h)} on this hole · total ${t.tot[i]}</p>
      ${held && t.from === 'deck' && h.some(x => !x[1]) ? btn('toss', tossing ? 'Keep it after all' : 'Don’t want it: throw it away') : ''}`;
  },
  tap({ ui, send, redraw, a, k, t }) {
    if (a === 'deck' || a === 'disc') return send({ a });
    if (a === 'toss') { ui.toss = ui.toss === t.turnNo ? -1 : t.turnNo; return redraw(); }
    if (a === 'spot') send({ a: ui.toss === t.turnNo ? 'flip' : 'swap', k });
  }
});

// ==================== War (everyone flips at once) ====================
const war = make({
  id: 'war', name: 'War', color: '#8e2a24', max: 10, clock: 15,
  blurb: 'Everyone flips a card at the same time and the highest takes them all. A tie for highest means WAR!',
  settings: [{ k: 'n', label: 'Battles', opts: [[10, '10'], [20, '20'], [40, '40']], def: 20 }],
  deal(hum, o) {
    const seats = fill(hum, 2), n = seats.length, d = deck(n > 4 ? 2 : 1), k = Math.floor(d.length / n);
    return { seats, decks: seats.map(() => d.splice(0, k)), up: seats.map(() => null), down: seats.map(() => 0), pot: [], inn: seats.map((_, i) => i), war: false, n: 0, max: +o.n || 20, msg: 'Everybody tap Flip!', turnNo: 0 };
  },
  actors: t => t.inn.filter(i => t.decks[i].length),
  act(t, i) { t.flip = true; return true; },
  cpu(t) { t.flip = true; },
  after(t, P) {
    const go = t.inn.filter(i => t.decks[i].length); t.up = t.seats.map(() => null); t.down = t.seats.map(() => 0);
    for (const i of go) {
      if (t.war) { const k = Math.min(3, t.decks[i].length - 1); t.pot.push(...t.decks[i].splice(0, k)); t.down[i] = k; }
      const c = t.decks[i].shift(); t.up[i] = c; t.pot.push(c);
    }
    const top = Math.max(...go.map(i => hi(t.up[i]))), best = go.filter(i => hi(t.up[i]) === top), can = best.filter(i => t.decks[i].length);
    t.turnNo++; t.hold = 3;
    if (best.length > 1 && can.length > 1) { t.war = true; t.inn = can; t.win = -1; t.msg = `WAR! ${list(can.map(i => nm(t, P, i)))} tied with ${RP[top === 14 ? 1 : top]}.`; return; }
    const w = best.length === 1 ? best[0] : can.length ? can[0] : shuffle(best)[0];
    t.win = w; t.msg = `${nm(t, P, w)} takes ${t.pot.length} cards${t.war ? ' and wins the war' : ''}!`;
    t.decks[w].push(...shuffle(t.pot)); t.pot = []; t.war = false; t.n++;
  },
  rest(t) {
    if (!t.war) { t.inn = t.seats.map((_, i) => i).filter(i => t.decks[i].length); t.up = t.seats.map(() => null); t.down = t.seats.map(() => 0); t.win = -1; }
    if (t.inn.length < 2 || (!t.war && t.n >= t.max)) t.done = true;
  },
  standings: t => t.decks.map(d => d.length),
  line: (t, u) => `with ${u[0]} cards`,
  tv(t, P) {
    return soloSide(t, P, t.win >= 0 ? [t.win] : [], `Battle ${Math.min(t.n + 1, t.max)} of ${t.max}`, i => pl(t.decks[i].length, 'card'), 'Aces are high. Most cards at the end wins.')
      + `<div class="pmid"><div class="pturn"><h2>${t.war ? 'WAR! Three down, one up' : t.up.some(c => c != null) ? 'High card wins' : 'Everybody flip!'}</h2></div><div class="cgwar n${t.seats.length}">${t.seats.map((_, i) => `<div class="${i === t.win ? 'win' : ''}${t.decks[i].length || t.up[i] != null ? '' : ' out'}">${t.up[i] != null ? card(t.up[i], 'pop') : t.decks[i].length ? card(null) : '<span class="pcd none"></span>'}<p>${esc(nm(t, P, i))}</p>${t.down[i] ? `<small>+${t.down[i]} face down</small>` : ''}</div>`).join('')}</div>${msgP(t)}</div>`;
  },
  phone(t, i, P, my, ui, phase) {
    const n = t.decks[i].length;
    return `<h2>${phase === 'show' ? (t.win === i ? 'You win this one!' : t.war ? 'WAR!' : `${esc(nm(t, P, Math.max(0, t.win)))} takes them`) : my ? (t.war ? 'WAR! Flip!' : 'Flip your card!') : !n ? 'You’re out of cards' : t.war && !t.inn.includes(i) ? 'Watch the war!' : 'Waiting for everyone…'}</h2>
      <div class="cgmid sm big">${t.up[i] != null ? card(t.up[i]) : n ? card(null) : ''}</div>${my ? btn('flip', 'Flip!', 'go huge') : `<p class="phint">${phase === 'show' ? esc(t.msg) : ''}</p>`}<p class="psmall">You have ${pl(n, 'card')}</p>`;
  },
  tap({ send, a }) { if (a === 'flip') send({ f: 1 }); }
});

// ==================== Line 'Em Up (five in a row, in teams) ====================
const BOARD = Array(100).fill(null), CORNER = [0, 9, 90, 99], LCOL = ['#1f6fe0', '#e0452f', '#17a04a'], LNAME = ['Blue', 'Red', 'Green'];
(function () { // the same board as the Game Closet version: every card but the jacks shows up twice
  const R = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13];
  for (const [c0, a, b] of [[0, 0, 1], [5, 2, 3]]) {
    const ev = [], od = [];
    for (let r = 0; r < 5; r++) for (let c = c0; c < c0 + 5; c++) { const i = r * 10 + c; if (!CORNER.includes(i)) ((r + c) % 2 ? od : ev).push(i); }
    ev.forEach((i, k) => { BOARD[i] = a * 13 + R[k] - 1; }); od.forEach((i, k) => { BOARD[i] = b * 13 + R[k] - 1; });
  }
  for (let i = 0; i < 50; i++) if (BOARD[i] != null) BOARD[99 - i] = BOARD[i];
})();
const LW = [], LAT = Array.from({ length: 100 }, () => []);
for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
  if (r + dr * 4 > 9 || c + dc * 4 < 0 || c + dc * 4 > 9) continue;
  const w = [0, 1, 2, 3, 4].map(k => (r + dr * k) * 10 + c + dc * k); w.forEach(i => LAT[i].push(LW.length)); LW.push(w);
}
const isCor = i => CORNER.includes(i), lWild = c => rk(c) === 11 && su(c) > 1, lZap = c => rk(c) === 11 && su(c) < 2;
const lSpots = c => BOARD.map((b, i) => b === base(c) ? i : -1).filter(i => i >= 0);
const lDead = (t, c) => rk(c) !== 11 && lSpots(c).every(i => t.own[i] >= 0);
function lTargets(t, i, c) {
  const me = i % t.teams, all = BOARD.map((_, k) => k).filter(k => !isCor(k));
  return lZap(c) ? all.filter(k => t.own[k] >= 0 && t.own[k] !== me && !t.lock.includes(k)) : lWild(c) ? all.filter(k => t.own[k] < 0) : lSpots(c).filter(k => t.own[k] < 0);
}
function lDraw(t, i) { if (!t.deck.length && t.disc.length > 1) { t.deck = shuffle(t.disc.splice(0, t.disc.length - 1)); } if (t.deck.length) t.hands[i].push(t.deck.pop()); }
function lCell(t, me, i) {
  let s = 0;
  for (const w of LAT[i].map(k => LW[k])) {
    let a = 0, b = 0, k = 0, who = -1, mix = false;
    for (const j of w) { if (j === i) continue; if (isCor(j)) k++; else if (t.own[j] === me) a++; else if (t.own[j] >= 0) { b++; if (who >= 0 && who !== t.own[j]) mix = true; who = t.own[j]; } }
    if (!b) s += [0, 1, 6, 40, 400, 1e5][a + k + 1]; if (!a && b && !mix) s += [0, 1, 5, 30, 3000, 3000][b + k];
  }
  return s + Math.random() * 2;
}
const lBoard = (t, tg = null) => `<div class="cgline${tg ? ' tap' : ''}">${BOARD.map((b, i) => {
  const o = t.own[i], cls = `${isCor(i) ? 'cor' : ''}${b != null && red(b) ? ' r' : ''}${i === t.lastAt ? ' last' : ''}${t.lock.includes(i) ? ' lock' : ''}${tg && tg.includes(i) ? ' ok' : ''}`;
  const inner = isCor(i) ? '★' : `<b>${RK[rk(b)]}</b><i>${SY[su(b)]}</i>${o >= 0 ? `<em style="--cc:${LCOL[o]}"></em>` : ''}`;
  return tg && tg.includes(i) ? `<button type="button" class="${cls}" data-a="spot" data-k="${i}" aria-label="${esc(cn(b))}, row ${Math.floor(i / 10) + 1}">${inner}</button>` : `<span class="${cls}">${inner}</span>`;
}).join('')}</div>`;
const lineup = make({
  id: 'lineup', name: 'Line ’Em Up', color: '#2c4f9e', max: 12,
  blurb: 'Play a card, put a chip on its space, and get five in a row with your team. Wild jacks and take-away jacks!',
  settings: [{ k: 'need', label: 'Rows to win', opts: [[1, '1 row'], [2, '2 rows']], def: 1 }, CLOCK],
  deal(hum, o) {
    const n0 = Math.max(2, hum.length), seats = fill(hum, n0 % 2 && n0 !== 3 ? n0 + 1 : n0), n = seats.length, d = deck(2);
    const k = n === 2 ? 7 : n <= 4 ? 6 : n <= 6 ? 5 : n <= 8 ? 4 : 3;
    return { seats, teams: n === 3 ? 3 : 2, need: n === 3 ? 1 : +o.need || 1, hands: seats.map(() => d.splice(0, k)), deck: d, disc: [], own: Array(100).fill(-1), lock: [], rows: [[], [], []], turn: Math.floor(Math.random() * n), swapped: false, pass: 0, lastAt: -1, msg: 'Get five chips in a row. The corners are free!', turnNo: 0 };
  },
  actors: t => [t.turn],
  act(t, i, a, P) {
    const h = t.hands[i], who = nm(t, P, i), me = i % t.teams;
    const nextUp = () => { t.turn = (i + 1) % t.seats.length; t.swapped = false; t.turnNo++; };
    if (a.pass) { if (h.some(c => lTargets(t, i, c).length)) return 'You still have a card you can play.'; t.msg = `${who} can’t play and passes.`; if (++t.pass >= t.seats.length) t.done = true; nextUp(); return true; }
    if (!h.includes(a.c)) return 'Pick a card from your hand.';
    if (a.swap) { if (t.swapped) return 'You can only swap one stuck card each turn.'; if (!lDead(t, a.c)) return 'That card still has an open space.'; h.splice(h.indexOf(a.c), 1); t.disc.push(a.c); lDraw(t, i); t.swapped = true; t.msg = `${who} swapped a stuck card.`; return true; }
    if (!lTargets(t, i, a.c).includes(a.k)) return 'You can’t play that card there.';
    h.splice(h.indexOf(a.c), 1); t.disc.push(a.c); t.pass = 0; t.lastAt = a.k;
    if (lZap(a.c)) { t.own[a.k] = -1; t.msg = `${who} used a jack to take a chip away!`; }
    else {
      t.own[a.k] = me; t.msg = lWild(a.c) ? `${who} played a wild jack.` : `${who} played the ${cn(a.c)}.`;
      for (const w of LAT[a.k].map(k => LW[k])) if (w.every(j => isCor(j) || t.own[j] === me) && !t.rows[me].some(r => r.filter(j => w.includes(j)).length > 1)) { t.rows[me].push(w); t.lock.push(...w.filter(j => !isCor(j))); t.msg = `Five in a row for ${LNAME[me]}!`; }
    }
    lDraw(t, i); if (t.rows[me].length >= t.need) { t.hold = 5; t.won = 1; return true; }
    nextUp(); return true;
  },
  rest(t) { t.done = true; },
  cpu(t, i, P) {
    const h = t.hands[i], me = i % t.teams, dead = h.find(c => lDead(t, c));
    if (dead != null && !t.swapped) return void this.act(t, i, { swap: 1, c: dead }, P);
    let best = null;
    for (const c of h) for (const k of lTargets(t, i, c)) { let s = lZap(c) ? 0 : lCell(t, me, k); if (lZap(c)) { for (const w of LAT[k].map(x => LW[x])) { const b = w.filter(j => isCor(j) || t.own[j] === t.own[k]).length; if (b >= 4) s = 2500; } s = Math.max(s, .1); } else if (lWild(c)) s = s >= 2900 ? s - 50 : s * .2; if (!best || s > best.s) best = { s, c, k }; }
    this.act(t, i, best ? { c: best.c, k: best.k } : { pass: 1 }, P);
  },
  standings: t => t.seats.map((_, i) => t.rows[i % t.teams].length),
  tv(t, P, on) {
    const team = k => `<div class="pteam" style="border-color:${LCOL[k]}"><header><h3><i class="cgdot" style="--cc:${LCOL[k]}"></i>${LNAME[k]}</h3><b>${t.rows[k].length}/${t.need}</b></header><ul>${t.seats.map((_, i) => i % t.teams !== k ? '' : `<li class="${on.includes(i) ? 'on' : ''}">${face(t, P, i)}<span class="nm">${esc(nm(t, P, i))}</span></li>`).join('')}</ul></div>`;
    return side(`Line ’Em Up · ${t.teams} teams`, Array.from({ length: t.teams }, (_, k) => team(k)).join(''), 'J♦ J♣ are wild. J♠ J♥ take a chip away.') + `<div class="pmid">${t.won ? '' : turnHead(t, P, t.turn)}${lBoard(t)}${msgP(t)}</div>`;
  },
  phone(t, i, P, my, ui) {
    const h = t.hands[i], c = my && h.includes(ui.sel[0]) ? ui.sel[0] : null, any = h.some(x => lTargets(t, i, x).length), dead = c != null && lDead(t, c), me = i % t.teams;
    return `<h2>${my ? 'Your turn!' : `${esc(nm(t, P, t.turn))}’s turn`} <i class="cgdot" style="--cc:${LCOL[me]}"></i></h2>
      <p class="phint">${!my ? esc(t.msg) : c == null ? (any ? 'Tap a card, then a green space.' : 'None of your cards can be played.') : dead ? 'Both spaces are taken, so this card is stuck.' : lZap(c) ? 'Take away a chip: tap a green space.' : lWild(c) ? 'Wild! Tap any green space.' : 'Tap a green space.'}</p>
      ${handHTML(h, { can: x => my && lTargets(t, i, x).length, sel: x => x === c, off: !my })}
      ${dead ? btn('swap', t.swapped ? 'Already swapped this turn' : 'Swap it for a new card', 'go', t.swapped) : ''}${my && !any && !(h.some(x => lDead(t, x)) && !t.swapped) ? btn('pass', 'Pass', 'go') : ''}
      ${lBoard(t, c == null ? null : lTargets(t, i, c))}<p class="psmall">You’re on ${LNAME[me]}. J♦ J♣ are wild, J♠ J♥ take a chip away.</p>`;
  },
  tap({ ui, send, redraw, a, c, k }) {
    if (a === 'spot') return send({ c: ui.sel[0], k }); if (a === 'swap') return send({ swap: 1, c: ui.sel[0] }); if (a === 'pass') return send({ pass: 1 });
    if (c != null) { ui.sel = ui.sel[0] === c ? [] : [c]; redraw(); }
  }
});

// ==================== Spades ====================
const sSort = h => h.sort((a, b) => [0, 1, 3, 2].indexOf(su(a)) - [0, 1, 3, 2].indexOf(su(b)) || hi(b) - hi(a));
const sBeats = (c, d) => (su(c) === su(d) && hi(c) > hi(d)) || (su(c) === 0 && su(d) !== 0);
const sWin = tr => tr.reduce((b, x) => sBeats(x[1], b[1]) ? x : b);
function sLegal(t, i, c) { const h = t.hands[i]; if (!t.trick.length) return !(su(c) === 0 && !t.broken && h.some(x => su(x))); const L = su(t.trick[0][1]); return !h.some(x => su(x) === L) || su(c) === L; }
function sGuess(h) {
  let s = 0; const sp = h.filter(c => su(c) === 0), has = (cs, v) => cs.some(c => hi(c) === v);
  for (const k of [1, 2, 3]) { const cs = h.filter(c => su(c) === k), n = cs.length; if (has(cs, 14)) s += n <= 6 ? 1 : .7; if (has(cs, 13) && n >= 2) s += has(cs, 14) ? .9 : .6; if (sp.length >= 3) s += n === 0 ? .8 : n === 1 ? .4 : 0; }
  if (has(sp, 14)) s++; if (has(sp, 13)) s += sp.length > 1 ? 1 : .4; if (has(sp, 12)) s += sp.length > 2 ? .8 : .3;
  return s + Math.max(0, sp.length - 4) * .85;
}
const sTip = h => Math.max(1, Math.min(13, Math.round(sGuess(h))));
const sSeats = (t, k) => [k, k + 2].filter(s => t.bids[s]), sGoal = (t, k) => sSeats(t, k).reduce((a, s) => a + t.bids[s], 0), sGot = (t, k) => sSeats(t, k).reduce((a, s) => a + t.won[s], 0);
function sDeal(t) { const d = deck(); t.hands = [0, 1, 2, 3].map(() => sSort(d.splice(0, 13))); t.dealer = (t.dealer + 1) % 4; t.turn = (t.dealer + 1) % 4; t.bids = [null, null, null, null]; t.won = [0, 0, 0, 0]; t.trick = []; t.broken = false; t.ph = 'bid'; t.sum = null; t.hand++; t.msg = `Hand ${t.hand}. How many tricks will you take?`; }
const spades = make({
  id: 'spades', name: 'Spades', color: '#34507e', max: 4,
  blurb: 'Two against two. Bid how many tricks you’ll take, follow suit, and remember: spades beat everything.',
  settings: [{ k: 'to', label: 'Play to', opts: [[150, '150'], [250, '250'], [500, '500']], def: 250 }, MIX],
  deal(hum, o) {
    const s = o.mix === 'mix' ? shuffle(hum) : hum;
    // two people sit across from each other as partners
    const seats = s.length === 2 ? [s[0], 'cpu0', s[1], 'cpu1'] : fill(s, 4);
    const t = { seats, to: +o.to || 250, score: [0, 0], bags: [0, 0], dealer: Math.floor(Math.random() * 4), hand: 0, turnNo: 0 }; sDeal(t); return t;
  },
  actors: t => [t.turn],
  act(t, i, a, P) {
    const who = nm(t, P, i);
    if (t.ph === 'bid') {
      if (!Number.isInteger(a.b) || a.b < 0 || a.b > 13) return 'Pick a number to bid.';
      t.bids[i] = a.b; t.msg = `${who} bids ${a.b || 'Nil'}.`; t.turn = (i + 1) % 4; t.turnNo++;
      if (t.bids.every(b => b !== null)) { t.ph = 'play'; t.msg = `${nm(t, P, t.turn)} leads the first card.`; }
      return true;
    }
    const h = t.hands[i]; if (!h.includes(a.c)) return 'Pick a card from your hand.';
    if (!sLegal(t, i, a.c)) return t.trick.length ? `You have to play a ${SN[su(t.trick[0][1])].slice(0, -1)}.` : 'You can’t lead spades until someone has played one.';
    h.splice(h.indexOf(a.c), 1); t.msg = `${who} played the ${cn(a.c)}.`; t.turnNo++;
    if (su(a.c) === 0 && !t.broken) { t.broken = true; t.msg += ' Spades are broken!'; }
    t.trick.push([i, a.c]); t.turn = (i + 1) % 4;
    if (t.trick.length === 4) { const w = sWin(t.trick)[0]; t.win = w; t.won[w]++; t.turn = w; t.msg = `${nm(t, P, w)} takes the trick.`; t.hold = 2.2; }
    return true;
  },
  rest(t, P) {
    if (t.sum) { const [a, b] = t.score; if ((Math.max(a, b) >= t.to || Math.min(a, b) <= -200) && a !== b) t.done = true; else sDeal(t); return; }
    t.trick = []; t.win = -1; if (t.hands[0].length) return;
    t.sum = [0, 1].map(k => {
      const goal = sGoal(t, k), got = sGot(t, k), note = []; let p = 0, bag = 0;
      if (goal) { if (got >= goal) { p = goal * 10 + got - goal; bag = got - goal; note.push(`made their ${goal}${bag ? ` plus ${pl(bag, 'bag')}` : ''}`); } else { p = -goal * 10; note.push(`bid ${goal} but only took ${got}`); } }
      for (const s of [k, k + 2]) if (t.bids[s] === 0) { if (t.won[s]) { p -= 100; bag += t.won[s]; note.push(`${nm(t, P, s)}’s Nil failed (−100)`); } else { p += 100; note.push(`${nm(t, P, s)} made Nil (+100)`); } }
      t.bags[k] += bag; if (t.bags[k] >= 10) { t.bags[k] -= 10; p -= 100; note.push('10 bags (−100)'); }
      t.score[k] += p; return { p, note: note.join(', ') };
    });
    t.msg = ''; t.hold = 12;
  },
  cpu(t, i, P) {
    const h = t.hands[i];
    if (t.ph === 'bid') { const g = sGuess(h), nil = g < .9 && t.bids[(i + 2) % 4] !== 0 && !h.some(c => hi(c) >= 13 || (su(c) === 0 && hi(c) >= 10)); return void this.act(t, i, { b: nil ? 0 : sTip(h) }, P); }
    const ok = h.filter(c => sLegal(t, i, c)), lo = a => a.slice().sort((x, y) => (su(x) === 0) - (su(y) === 0) || hi(x) - hi(y))[0], top = a => a.slice().sort((x, y) => hi(y) - hi(x))[0];
    const k = i % 2, nil = t.bids[i] === 0, need = sGot(t, k) < sGoal(t, k); let c;
    if (!t.trick.length) { const aces = ok.filter(x => hi(x) === 14 && su(x)); c = !nil && need && aces.length ? aces[0] : lo(ok); }
    else {
      const cur = sWin(t.trick), win = ok.filter(x => sBeats(x, cur[1])), lose = ok.filter(x => !sBeats(x, cur[1])), pal = cur[0] === (i + 2) % 4 && t.bids[cur[0]] !== 0 && (t.trick.length === 3 || hi(cur[1]) >= 13);
      if (nil) c = lose.length ? top(lose) : top(ok); else if (pal || !need || !win.length) c = lo(lose.length ? lose : ok);
      else { const f = win.filter(x => su(x) === su(t.trick[0][1])); c = f.length ? (t.trick.length === 3 ? lo(f) : top(f)) : lo(win); }
    }
    this.act(t, i, { c }, P);
  },
  standings: t => [t.score[0], t.score[1], t.score[0], t.score[1]],
  line: (t, u) => `${u[0]} to ${u[1]}`,
  pair: (t, P, k) => `${nm(t, P, k)} & ${nm(t, P, k + 2)}`,
  tv(t, P, on) {
    const team = k => `<div class="pteam ${k ? 'red' : 'blk'}"><header><h3>${esc(this.pair(t, P, k))}</h3><b>${t.score[k]}</b></header><p class="cgsm">${t.bids.every(b => b !== null) ? `Need ${sGoal(t, k)} · took ${sGot(t, k)}` : 'Bidding…'} · ${pl(t.bags[k], 'bag')}</p></div>`;
    const seat = i => { const c = t.trick.find(x => x[0] === i); return `<div class="cgseat s${i}${on.includes(i) ? ' on' : ''}"><p>${face(t, P, i)} <span>${esc(nm(t, P, i))}</span></p><small>${t.bids[i] === null ? (on.includes(i) ? 'Bidding…' : 'No bid yet') : `Bid ${t.bids[i] || 'Nil'} · won ${t.won[i]}`}</small></div><div class="cgtr t${i}">${c ? card(c[1], `pop${t.win === i ? ' win' : ''}`) : ''}</div>`; };
    const sum = t.sum ? `<div class="cgsum"><h2>Hand ${t.hand} is done</h2>${[0, 1].map(k => `<p><b>${esc(this.pair(t, P, k))}</b> ${esc(t.sum[k].note)}. <b class="gold">${t.sum[k].p > 0 ? '+' : ''}${t.sum[k].p}</b></p>`).join('')}</div>` : '';
    return side(`Spades · first to ${t.to}`, team(0) + team(1), t.broken ? 'Spades are broken.' : 'Spades aren’t broken yet.') + `<div class="pmid">${sum || `<div class="cgtable">${[0, 1, 2, 3].map(seat).join('')}</div>`}${msgP(t)}</div>`;
  },
  phone(t, i, P, my, ui) {
    const pal = (i + 2) % 4, k = i % 2, h = t.hands[i], tip = my && t.ph === 'bid' ? sTip(h) : 0;
    const head = t.sum ? `Your team: ${t.sum[k].p > 0 ? '+' : ''}${t.sum[k].p}` : my ? (t.ph === 'bid' ? 'Your bid' : t.trick.length ? 'Your turn!' : 'You lead!') : t.trick.length === 4 ? (t.win === i ? 'You took it!' : `${esc(nm(t, P, t.win))} took it`) : `${esc(nm(t, P, t.turn))}’s turn`;
    return `<h2>${head}</h2><p class="pline">With ${esc(nm(t, P, pal))}${t.bids[pal] !== null ? ` (bid ${t.bids[pal] || 'Nil'})` : ''} · ${t.score[k]} to ${t.score[1 - k]}</p>
      ${t.sum ? `<p class="phint">Your team ${esc(t.sum[k].note)}.</p>` : t.ph === 'bid' ? (my ? `<p class="phint">How many tricks will you take? Our guess: ${tip}.</p><div class="cgbids">${Array.from({ length: 14 }, (_, b) => `<button type="button" data-a="bid" data-k="${b}" class="${b === tip ? 'tip' : ''}">${b || 'Nil'}</button>`).join('')}</div>` : `<p class="phint">${esc(t.msg)}</p>`)
      : `<p class="pline">Your team needs ${sGoal(t, k)}, has ${sGot(t, k)}. You bid ${t.bids[i] || 'Nil'}, won ${t.won[i]}.</p><div class="cgmid sm">${t.trick.map(([s, c]) => `<div class="cgpile">${card(c, t.win === s && t.trick.length === 4 ? 'win' : '')}<small>${esc(nm(t, P, s))}</small></div>`).join('') || `<p class="phint">${my ? 'Play any green card to start.' : 'Waiting for the first card.'}</p>`}</div>`}
      ${t.sum ? '' : handHTML(h, { can: c => my && t.ph === 'play' && sLegal(t, i, c), sel: c => c === ui.sel[0], off: !(my && t.ph === 'play') })}${my && t.ph === 'play' ? `<p class="psmall">${ui.sel.length ? 'Tap it again to play it.' : 'Tap a card twice to play it.'}</p>` : ''}`;
  },
  tap({ ui, send, redraw, a, c, k, t, i }) {
    if (a === 'bid') return send({ b: k }); if (c == null) return;
    if (ui.sel[0] === c || !sLegal(t, i, c)) return send({ c });
    ui.sel = [c]; redraw();
  }
});

// ==================== Hand and Foot ====================
const HMIN = [50, 90, 120, 150];
const hW = c => rk(c) === 0 || rk(c) === 2;
const hPts = c => { const r = rk(c); return r === 0 ? 50 : r === 1 || r === 2 ? 20 : r >= 8 ? 10 : r >= 4 ? 5 : red(c) ? 100 : 5; };
const hSort = h => h.sort((a, b) => { const o = c => [16, 14, 15, 0][rk(c)] ?? rk(c); return o(a) - o(b) || su(a) - su(b); });
const hTeam = (t, i) => i % t.teams;
function hOK(cs, r) { if (cs.length < 3 || cs.length > 7 || r === 3) return false; const n = cs.filter(c => !hW(c)); return n.length >= 2 && n.every(c => rk(c) === r) && cs.length - n.length < n.length; }
const hBooks = (t, k) => { const b = [0, 0]; t.melds[k].forEach(m => { if (m.c.length === 7) b[m.c.some(hW) ? 1 : 0]++; }); return b; };
const hTotal = (t, k) => t.melds[k].reduce((s, m) => s + m.c.reduce((a, c) => a + hPts(c), 0), 0);
const hNeed = t => HMIN[Math.min(3, t.round)];
const hCanOut = (t, i) => { const [c, d] = hBooks(t, hTeam(t, i)); return !t.foot[i] && c > 0 && d > 0; };
const hCanPick = (t, i) => { const top = t.disc[t.disc.length - 1]; return top != null && t.down[hTeam(t, i)] && !hW(top) && rk(top) !== 3 && t.hands[i].filter(c => rk(c) === rk(top)).length > 1; };
function hDeal(t) {
  const n = t.seats.length, d = deck(n + 1, true);
  t.hands = t.seats.map(() => hSort(d.splice(0, 11))); t.foot = t.seats.map(() => d.splice(0, 11)); t.melds = Array.from({ length: t.teams }, () => []); t.down = Array(t.teams).fill(false);
  t.disc = [d.splice(d.findIndex(c => !hW(c) && rk(c) !== 3), 1)[0]]; t.deck = d; t.turn = t.round % n; t.ph = 'draw'; t.sum = null; t.fresh = [];
  t.msg = `Round ${t.round + 1}. You need ${hNeed(t)} points to lay down.`;
}
function hEnd(t, P, out) {
  t.sum = Array.from({ length: t.teams }, (_, k) => { const [c, d] = hBooks(t, k), left = t.seats.reduce((s, _, i) => hTeam(t, i) === k ? s + t.hands[i].concat(t.foot[i] || []).reduce((a, x) => a + hPts(x), 0) : s, 0); return { c, d, tbl: hTotal(t, k), left, v: c * 500 + d * 300 + hTotal(t, k) - left + (out >= 0 && hTeam(t, out) === k ? 100 : 0) }; });
  t.sum.forEach((s, k) => { t.score[k] += s.v; }); t.round++; t.hold = 20; t.msg = out < 0 ? 'The deck ran out, so the round is over.' : `${nm(t, P, out)} went out!`;
}
// after cards leave the hand: check they may, pick up the foot, or go out
function hSettle(t, i, P, discard) {
  const k = hTeam(t, i), h = t.hands[i], who = nm(t, P, i);
  if (!t.down[k] && hTotal(t, k) >= hNeed(t)) { t.down[k] = true; t.msg = `${who} laid down ${hTotal(t, k)} points!`; }
  if (!h.length && !t.down[k]) return `You need ${hNeed(t)} points on the table before you can play your whole hand.`;
  if (!h.length && t.foot[i]) { t.hands[i] = hSort(t.foot[i]); t.foot[i] = null; t.msg = `${who} picked up their foot!`; return true; }
  if (!h.length) { if (!hCanOut(t, i)) return 'You need a clean book and a dirty book before you can go out.'; hEnd(t, P, i); return true; }
  if (!discard && !t.foot[i] && h.length < 2 && !hCanOut(t, i)) return 'Keep a card to discard. To go out, your team needs a clean book and a dirty book.';
  if (discard && !t.foot[i] && !h.length) return 'You can’t go out yet.';
  return true;
}
const hTake = (t, i, ids) => { t.hands[i] = t.hands[i].filter(c => !ids.includes(c)); };
const hPile = (m, cls = '') => { const n = m.c.length, d = m.c.some(hW), wild = m.c.filter(hW).length; return `<span class="cgmeld${n === 7 ? (d ? ' dirty' : ' clean') : ''} ${cls}"><b>${RK[m.r]}</b><small>${n === 7 ? (d ? 'Dirty' : 'Clean') : `${n} of 7`}</small>${wild ? `<i>${wild}★</i>` : ''}</span>`; };
const handfoot = make({
  id: 'handfoot', name: 'Hand and Foot', color: '#7a4aa8', max: 6,
  blurb: 'Play your hand, then your foot! Lay down piles with your partner, build books of seven, and use wild 2s and Jokers.',
  settings: [{ k: 'rounds', label: 'Rounds', opts: [[1, '1'], [2, '2'], [4, '4']], def: 1 }, { k: 'team', label: 'Teams', opts: [['join', 'Partners'], ['mix', 'Mix partners'], ['solo', 'On your own']], def: 'join' }],
  deal(hum, o) {
    const s = o.team === 'mix' ? shuffle(hum) : hum, solo = o.team === 'solo';
    const seats = solo ? fill(s, 2) : s.length === 2 ? [s[0], 'cpu0', s[1], 'cpu1'] : fill(s, s.length > 4 ? 6 : 4);
    const t = { seats, teams: solo ? seats.length : seats.length / 2, rounds: +o.rounds || 1, round: 0, turnNo: 0 }; t.score = Array(t.teams).fill(0); hDeal(t); return t;
  },
  actors: t => [t.turn],
  act(t, i, a, P) {
    const k = hTeam(t, i), h = t.hands[i], who = nm(t, P, i), ids = a.ids || [];
    if (t.ph === 'draw') {
      if (a.a === 'draw') { if (t.deck.length < 2) { hEnd(t, P, -1); return true; } t.fresh = [t.deck.pop(), t.deck.pop()]; h.push(...t.fresh); hSort(h); t.ph = 'play'; t.msg = `${who} drew 2 cards.`; return true; }
      if (a.a === 'pick') {
        if (!t.down[k]) return 'You can take the pile once your team has laid down.'; if (!hCanPick(t, i)) return 'You need two real cards that match the top card.';
        const top = t.disc.pop(), two = h.filter(c => rk(c) === rk(top)).slice(0, 2), more = t.disc.splice(Math.max(0, t.disc.length - 6));
        hTake(t, i, two); t.melds[k].push({ r: rk(top), c: [top, ...two] }); t.hands[i].push(...more); hSort(t.hands[i]); t.fresh = more; t.ph = 'play'; t.msg = `${who} took the pile!`;
        return t.hands[i].length ? true : hSettle(t, i, P);
      }
      return 'Draw first.';
    }
    if (a.a === 'back') { if (t.down[k] || !t.melds[k].length) return 'Nothing to take back.'; t.hands[i] = hSort(h.concat(...t.melds[k].map(m => m.c))); t.melds[k] = []; return true; }
    if (!ids.length || !ids.every(c => h.includes(c))) return 'Pick cards from your hand.';
    if (a.a === 'new') {
      const nat = ids.find(c => !hW(c)); if (nat == null || !hOK(ids, rk(nat))) return ids.some(c => rk(c) === 3) ? '3s can’t go in piles.' : 'A pile is 3 to 7 cards of the same number, with more real cards than wild ones.';
      hTake(t, i, ids); t.melds[k].push({ r: rk(nat), c: ids }); t.msg = `${who} started a pile of ${RP[rk(nat)]}.`; return hSettle(t, i, P);
    }
    if (a.a === 'add') {
      const m = t.melds[k][a.k]; if (!m || !hOK(m.c.concat(ids), m.r)) return 'Those cards can’t go on that pile.';
      hTake(t, i, ids); m.c = m.c.concat(ids); t.msg = m.c.length === 7 ? `${who} finished a ${m.c.some(hW) ? 'dirty' : 'clean'} book of ${RP[m.r]}!` : `${who} added to the ${RP[m.r]}.`; return hSettle(t, i, P);
    }
    if (a.a === 'disc') {
      if (ids.length !== 1) return 'Pick just 1 card to discard.';
      if (!t.down[k] && t.melds[k].length) return `Your piles are worth ${hTotal(t, k)}. You need ${hNeed(t)} to lay down. Add more or take them back.`;
      hTake(t, i, ids); t.disc.push(ids[0]); t.msg = `${who} discarded the ${cn(ids[0])}.`; const r = hSettle(t, i, P, true); if (r !== true) return r;
      if (!t.sum) { t.turn = (i + 1) % t.seats.length; t.ph = 'draw'; t.fresh = []; t.mel = 0; t.turnNo++; }
      return true;
    }
    return 'Try again.';
  },
  rest(t) { if (t.round >= t.rounds) t.done = true; else hDeal(t); },
  cpu(t, i, P) {
    const k = hTeam(t, i), self = this;
    const tr = a => { const c = clone(t); if (self.act(c, i, a, P) !== true) return false; Object.assign(t, c); return true; };
    const by = () => { const g = {}; t.hands[i].forEach(c => { if (!hW(c) && rk(c) !== 3) (g[rk(c)] = g[rk(c)] || []).push(c); }); return Object.values(g); };
    if (t.ph === 'draw') { if (!(hCanPick(t, i) && tr({ a: 'pick' }))) tr({ a: 'draw' }); return; }
    if (!t.mel) {
      t.mel = 1; const keep = clone(t);
      if (!t.down[k]) {
        if (t.melds[k].length) tr({ a: 'back' });
        for (const g of by().filter(g => g.length > 2).sort((a, b) => hPts(b[0]) - hPts(a[0]))) tr({ a: 'new', ids: g.slice(0, 7) });
        for (const g of by().filter(g => g.length === 2).sort((a, b) => hPts(b[0]) - hPts(a[0]))) { if (t.down[k]) break; const w = t.hands[i].find(hW); if (w == null) break; tr({ a: 'new', ids: [...g, w] }); }
        if (!t.down[k]) { if (t.melds[k].length) tr({ a: 'back' }); if (t.melds[k].length) Object.assign(t, keep); t.msg = `${nm(t, P, i)} is thinking…`; return; }
      }
      for (let guard = 0, did = true; did && guard < 40 && !t.sum; guard++) {
        did = false;
        for (let m = 0; m < t.melds[k].length && !did; m++) { const M = t.melds[k][m], nat = t.hands[i].filter(c => rk(c) === M.r).slice(0, 7 - M.c.length); if (nat.length) did = tr({ a: 'add', k: m, ids: nat }); }
        if (!did) for (const g of by()) if (g.length > 2 && !did) did = tr({ a: 'new', ids: g.slice(0, 7) });
        const w = t.hands[i].filter(hW), [, dirty] = hBooks(t, k);
        if (!did && w.length) for (let m = 0; m < t.melds[k].length && !did; m++) { const M = t.melds[k][m], room = 7 - M.c.length; if (!room || room > w.length || (dirty && !M.c.some(hW))) continue; did = tr({ a: 'add', k: m, ids: w.slice(0, room) }); }
      }
      return;
    }
    const open = new Set(t.melds[k].map(m => m.r)), g = {}; t.hands[i].forEach(c => { g[rk(c)] = (g[rk(c)] || 0) + 1; });
    const val = c => rk(c) === 3 ? (red(c) ? -200 : -150) : hW(c) ? 1000 : g[rk(c)] * 40 + (open.has(rk(c)) ? 80 : 0) + hPts(c);
    for (const c of t.hands[i].slice().sort((a, b) => val(a) - val(b))) if (tr({ a: 'disc', ids: [c] })) return;
    // stuck with cards that can't be thrown away: hand the turn on
    t.turn = (i + 1) % t.seats.length; t.ph = 'draw'; t.mel = 0; t.turnNo++;
  },
  standings: t => t.seats.map((_, i) => t.score[hTeam(t, i)]),
  line: (t, u) => u.length > 2 ? `with ${u[0].toLocaleString()} points` : `${u[0].toLocaleString()} to ${u[1].toLocaleString()}`,
  tv(t, P, on) {
    const names = k => list(t.seats.map((_, i) => hTeam(t, i) === k ? nm(t, P, i) : '').filter(Boolean)), top = t.disc[t.disc.length - 1];
    const L = soloSide(t, P, on, `Hand and Foot${t.rounds > 1 ? ` · round ${Math.min(t.round + (t.sum ? 0 : 1), t.rounds)} of ${t.rounds}` : ''}`, i => `${t.hands[i].length} ${t.foot[i] ? '✋ + foot' : '🦶'}`, 'Clean book 500 · dirty book 300. You need one of each to go out.');
    if (t.sum) return L + `<div class="pmid"><div class="cgsum wide"><h2>${esc(t.msg)}</h2><table><tr><th></th><th>Books</th><th>Piles</th><th>Left in hand</th><th>Round</th><th>Total</th></tr>${t.sum.map((s, k) => `<tr><td>${esc(names(k))}</td><td>${s.c} clean, ${s.d} dirty</td><td>${s.tbl}</td><td>−${s.left}</td><td>${s.v}</td><td class="gold">${t.score[k]}</td></tr>`).join('')}</table></div></div>`;
    return L + `<div class="pmid hfmid"><div class="hftop"><div class="cgpile">${card(null)}<small>${t.deck.length} left</small></div><div class="cgpile">${top == null ? '<span class="pcd none"></span>' : card(top)}<small>Discard · ${t.disc.length}</small></div>${turnHead(t, P, t.turn)}</div>
      <div class="hfteams n${t.teams}">${t.melds.map((ms, k) => { const [c, d] = hBooks(t, k); return `<section class="${on.some(i => hTeam(t, i) === k) ? 'on' : ''}"><header><h3>${esc(names(k))}</h3><span>${c} clean · ${d} dirty${t.rounds > 1 ? ` · ${t.score[k]} pts` : ''}</span></header><div class="cgmelds">${ms.map(m => hPile(m)).join('') || `<p>${t.teams === t.seats.length ? 'Needs' : 'They need'} ${hNeed(t)} points to lay down</p>`}</div></section>`; }).join('')}</div>${msgP(t)}</div>`;
  },
  phone(t, i, P, my, ui) {
    const k = hTeam(t, i), h = t.hands[i], ms = t.melds[k], top = t.disc[t.disc.length - 1], [bc, bd] = hBooks(t, k);
    ui.sel = ui.sel.filter(c => h.includes(c)); const sel = ui.sel, play = my && t.ph === 'play', dr = my && t.ph === 'draw', nat = sel.find(c => !hW(c));
    if (t.sum) return `<h2>${esc(t.msg)}</h2><p class="pline">Your team scored ${t.sum[k].v}. Total: ${t.score[k]}.</p><p class="phint">${t.sum[k].c} clean, ${t.sum[k].d} dirty, ${t.sum[k].left} points left in hands.</p>`;
    const mate = t.seats.map((_, j) => j).filter(j => j !== i && hTeam(t, j) === k);
    return `<h2>${dr ? 'Your turn: draw!' : play ? 'Your turn!' : `${esc(nm(t, P, t.turn))}’s turn`}</h2>
      <p class="phint">${dr ? (hCanPick(t, i) ? 'Draw 2, or take the pile.' : 'Draw 2 cards.') : play ? (t.down[k] ? 'Lay down what you can, then discard 1.' : ms.length ? `Piles so far: ${hTotal(t, k)} of ${hNeed(t)} points.` : `You need ${hNeed(t)} points to lay down. Or just discard 1.`) : esc(t.msg)}</p>
      ${dr ? `<div class="cgrow">${btn('draw', 'Draw 2 cards', 'go')}${btn('pick', `Take the pile ${top == null ? '' : card(top, 'xs')}`, '', !hCanPick(t, i))}</div>` : ''}
      ${handHTML(h, { sel: c => sel.includes(c), can: c => play && t.fresh.includes(c) })}
      ${play ? `<div class="cgrow">${btn('new', 'New pile', 'go', !(nat != null && hOK(sel, rk(nat))))}${btn('disc', 'Discard', '', sel.length !== 1)}${!t.down[k] && ms.length ? btn('back', 'Take back') : ''}</div>` : ''}
      <p class="psmall">${t.foot[i] ? `Playing your hand. Your foot (${t.foot[i].length} cards) is waiting.` : 'You’re playing your foot!'}</p>
      <div class="hfmine"><p class="pline">${mate.length ? `Piles with ${esc(list(mate.map(j => nm(t, P, j))))}` : 'Your piles'} · ${bc} clean, ${bd} dirty</p><div class="cgmelds">${ms.map((m, x) => { const ok = play && sel.length && hOK(m.c.concat(sel), m.r); return `<button type="button" data-a="add" data-k="${x}"${play ? '' : ' disabled'} aria-label="Pile of ${RP[m.r]}, ${m.c.length} cards">${hPile(m, ok ? 'ok' : '')}</button>`; }).join('') || '<p class="psmall">No piles yet.</p>'}</div></div>`;
  },
  tap({ ui, send, redraw, a, c, k }) {
    if (c != null) { ui.sel = ui.sel.includes(c) ? ui.sel.filter(x => x !== c) : ui.sel.concat(c); return redraw(); }
    if (a === 'add') { if (!ui.sel.length) { ui.err = 'Pick cards from your hand first, then tap a pile.'; return redraw(); } return send({ a, k, ids: ui.sel }); }
    if (a) send({ a, ids: ui.sel });
  }
});

// ==================== Speed (everyone at once) ====================
const vFit = (c, d) => { const x = Math.abs(rk(c) - rk(d)); return x === 1 || x === 12; };
const vTop = p => p[p.length - 1];
const vCan = t => t.hand.some(h => h.some(c => t.mid.some(p => vFit(c, vTop(p)))));
function vFlip(t) {
  if (t.side.some(s => !s.length)) { const all = shuffle([...t.mid.flatMap(p => p.slice(0, -1)), ...t.side.flat()]); const n = t.mid.length; t.mid = t.mid.map(p => [vTop(p)]); t.side = t.mid.map((_, k) => all.filter((_, j) => j % n === k)); }
  t.mid.forEach((p, k) => { if (t.side[k].length) p.push(t.side[k].pop()); }); t.msg = 'Nobody could play. New cards!';
}
const cpuAt = {};
const speed = make({
  id: 'speed', name: 'Speed', color: '#1e8a4c', max: 6, live: true,
  ready: 'Play cards one higher or one lower onto any pile. No turns, just go!',
  blurb: 'A race with no turns! Everyone plays at once, one higher or one lower onto the middle piles.',
  settings: [{ k: 'n', label: 'Cards each', opts: [[10, '10'], [20, '20']], def: 20 }],
  deal(hum, o) {
    const seats = fill(hum, 2), n = seats.length, d = deck(Math.ceil(n / 2) + (n > 2 ? 1 : 0)), k = +o.n || 20, m = Math.max(2, Math.min(4, n));
    return { seats, hand: seats.map(() => d.splice(0, 5)), draw: seats.map(() => d.splice(0, k - 5)), mid: Array.from({ length: m }, () => [d.pop()]), side: Array.from({ length: m }, () => d.splice(0, 5)), msg: 'Go!', stuck: 0 };
  },
  act(t, i, a, P) {
    const h = t.hand[i], x = h.indexOf(a.c); if (x < 0) return false;
    const k = t.mid.findIndex(p => vFit(a.c, vTop(p))); if (k < 0) return false;
    t.mid[k].push(a.c); if (t.draw[i].length) h[x] = t.draw[i].pop(); else h.splice(x, 1); t.msg = `${nm(t, P, i)}!`; t.lastK = k;
    if (!h.length) t.done = true; return true;
  },
  nudge: vFlip,
  tick(t, now, P) {
    t.seats.forEach((u, i) => { if (!isCpu(u) || t.done) return; const key = t.gid + i; if (!cpuAt[key]) cpuAt[key] = now + 2500; if (now < cpuAt[key]) return; cpuAt[key] = now + 1500 + Math.random() * 1500; const c = t.hand[i].find(c => t.mid.some(p => vFit(c, vTop(p)))); if (c != null) this.act(t, i, { c }, P); });
    if (t.done) return;
    if (vCan(t)) t.stuck = 0; else if (!t.stuck) t.stuck = now; else if (now - t.stuck > 1500) { vFlip(t); t.stuck = 0; }
  },
  standings: t => t.seats.map((_, i) => -(t.hand[i].length + t.draw[i].length)),
  tv(t, P) {
    return soloSide(t, P, [], 'Speed', i => `${t.hand[i].length + t.draw[i].length} left`, 'Ace and King are neighbors. First to run out wins!')
      + `<div class="pmid"><div class="pturn"><h2>No turns. Go, go, go!</h2></div><div class="cgmid">${t.mid.map((p, k) => `<div class="cgpile">${card(vTop(p), k === t.lastK ? 'pop' : '')}</div>`).join('')}</div>${msgP(t)}</div>`;
  },
  phone(t, i) {
    const h = t.hand[i];
    return `<h2>${h.length + t.draw[i].length} cards to go</h2><div class="cgmid sm">${t.mid.map(p => `<div class="cgpile">${card(vTop(p))}</div>`).join('')}</div><p class="phint">${h.some(c => t.mid.some(p => vFit(c, vTop(p)))) ? 'Tap a card one higher or one lower.' : 'Nothing fits yet. Hang on!'}</p>
      <div class="vhand">${handHTML(h, { can: c => t.mid.some(p => vFit(c, vTop(p))) })}</div>`;
  },
  tap({ send, c }) { if (c != null) send({ c }); }
});

export const CARD_GAMES = { handfoot, spades, golf, war, lineup, speed };
