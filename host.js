// TV / host screen. The TV runs the game: it owns the room, the timers and the scoring.
import { showRules } from './rules.js?v=20261231c';
import { connect } from './net.js?v=20261231c';
import { $, $$, esc, clean, obj, arr, loadContent, loadDeck, DECKS, DECK_TOTAL, DECK_CREDIT, avatar, animateStrokes, PCOLORS } from './common.js?v=20261231c';
import { ART as PICS } from './cardart.js?v=20261231c';
import { GAMES, ORDER, rankTV, TROPHY, champLine, BOT_NAMES, BOT_MIN, botMove } from './games.js?v=20261231c';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const ROOMKEY = 'gn-tv-room', KEEP = 30 * 60e3;
// A new room code every time Game Night is opened. Only a refresh of this same tab (within half an hour) keeps its room, so a bump mid-game doesn't kick everyone out.
const myRoom = { get() { try { const r = JSON.parse(sessionStorage.getItem(ROOMKEY) || '{}'); return Date.now() - r.seen < KEEP ? r.code : ''; } catch (e) { return ''; } }, save() { try { sessionStorage.setItem(ROOMKEY, JSON.stringify({ code, seen: Date.now() })); } catch (e) {} }, drop() { code = ''; try { sessionStorage.removeItem(ROOMKEY); } catch (e) {} } };
let net, code, S, P = {}, C = null, INPUTS = {}, ART = {}, inUnsub = null, artUnsub = null, artKey = '', advancing = '', armed = '';

const joinURL = () => location.href.replace(/tv\.html.*$/, '').replace(/[?#].*$/, '');
const shortURL = () => joinURL().replace(/^https?:\/\//, '').replace(/\/$/, '');
const room = p => `rooms/${code}${p ? '/' + p : ''}`;

// TV-only card copy: a one-line tagline and a "what it needs" chip per game (the long blurb stays as the tooltip)
const ICON = {
  trivia: '<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-.9.5-1.5 1.1-1.5 2.1v.6"/><circle cx="12" cy="17.6" r=".6" fill="currentColor"/>',
  idea: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  doodle: '<path d="M4 20l1.2-4.6L16.4 4.2a2.2 2.2 0 0 1 3.1 0l.3.3a2.2 2.2 0 0 1 0 3.1L8.6 18.8z"/><path d="M14.5 6l3.5 3.5"/>',
  sketch: '<rect x="3" y="3.5" width="18" height="13" rx="2"/><path d="M7 13c2-4 4-4 5-1s3 2 5-3"/><path d="M10 20.5h4M12 16.5v4"/>',
  symbol: '<path d="M12 2.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 15.9l-5.2 2.7 1-5.8L3.5 8.7l5.9-.9z"/><path d="M12 19v2.5"/>',
  fibs: '<path d="M5 3.5h10l4 4V20.5H5z"/><path d="M8.5 11h7M8.5 15.5h2.5M13.5 15.5h2"/>',
  quip: '<path d="M3.5 5h11v7.5h-6l-3.5 3v-3H3.5z"/><path d="M17 8.5h3.5v7.5H19v3l-3.5-3h-5v-1.5"/>',
  eights: '<rect x="4" y="3" width="12" height="17" rx="2"/><path d="M8 20.5l9.5 1 1.5-15-3-.3"/><circle cx="10" cy="9" r="2"/><circle cx="10" cy="14" r="2.4"/>',
  fish: '<path d="M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>',
  dots: '<circle cx="5" cy="5" r="1.4" fill="currentColor"/><circle cx="12" cy="5" r="1.4" fill="currentColor"/><circle cx="19" cy="5" r="1.4" fill="currentColor"/><circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/><circle cx="5" cy="19" r="1.4" fill="currentColor"/><circle cx="12" cy="19" r="1.4" fill="currentColor"/><circle cx="19" cy="19" r="1.4" fill="currentColor"/><path d="M5 5h7v7H5zM12 12h7"/>',
  four: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.8"/><circle cx="16" cy="9" r="1.8"/><circle cx="8" cy="15" r="1.8"/><circle cx="12" cy="15" r="1.8"/><circle cx="16" cy="15" r="1.8"/>',
  handfoot: '<path d="M7 13V6.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V5.5a1.5 1.5 0 0 1 3 0V13V9a1.5 1.5 0 0 1 3 0v6a6 6 0 0 1-6 6h-1c-3 0-4.5-1.5-6-4l-2.5-4.2a1.5 1.5 0 0 1 2.6-1.5z"/>',
  spades: '<path d="M12 3C9.5 7.5 4 10 4 14.2a4 4 0 0 0 7 2.6L9.8 21h4.400L13 16.8a4 4 0 0 0 7-2.6C20 10 14.5 7.5 12 3z" fill="currentColor"/>',
  golf: '<path d="M8 20.5V3l10 4-10 4"/><path d="M4 20.5h12"/><circle cx="19" cy="19" r="1.8"/>',
  war: '<path d="M4 4l11 11M20 4 9 15M13 17l4-4M7 13l4 4M16.5 16.5 20 20M7.5 16.5 4 20"/>',
  lineup: '<circle cx="4.5" cy="19.5" r="2"/><circle cx="9.5" cy="14.5" r="2"/><circle cx="14.5" cy="9.5" r="2"/><circle cx="19.5" cy="4.5" r="2"/>',
  speed: '<path d="M13.5 2.5 5 13.5h6l-1.5 8L18.5 10h-6z"/>',
  survey: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 3.5h6v2.5H9zM8.5 10.5l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M15 11h.1M15 16.5h.1"/>',
  mash: '<path d="M4 9v6h3l4 4V5L7 9H4z"/><path d="M15 9.5a3.5 3.5 0 010 5M17.5 7a7 7 0 010 10"/>',
  truths: '<path d="M4 6.5l2 2 3.5-3.5M4 13.5l2 2 3.5-3.5M4.5 18.5l4 4M8.5 18.5l-4 4M12.5 7h8M12.5 14h8M12.5 20.5h8"/>',
  hang: '<path d="M4 21h9M7 21V3h8v3"/><circle cx="15" cy="8.5" r="2.5"/><path d="M15 11v5M15 13l-2.5 2M15 13l2.5 2"/>',
  heaps: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M2 9h20M12 9v12M12 9c-3-5-7-4-6-1s6 1 6 1c3-5 7-4 6-1s-6 1-6 1"/>',
  match: '<rect x="2.5" y="4" width="8.5" height="12" rx="1.5"/><rect x="13" y="8" width="8.5" height="12" rx="1.5"/><path d="M5 10h3.5M15.5 14h3.5"/>',
  piles: '<rect x="3" y="3" width="7.5" height="10" rx="1.4"/><rect x="13.5" y="3" width="7.5" height="10" rx="1.4"/><rect x="3" y="15" width="7.5" height="6" rx="1.4"/><rect x="13.5" y="15" width="7.5" height="6" rx="1.4"/><path d="M6.8 6.5v3M17.2 6.5v3"/>'
};
const CARD = {
  trivia: { tag: 'Movies, Marvel, Star Wars, science, kids and more', need: 'All play' },
  idea: { tag: 'Ideas from the PsychToons books', need: 'All play' },
  fibs: { tag: 'Fill the blank with a fake word, then find the real one', need: '2+ players' },
  quip: { tag: 'Funniest answer wins', need: '3+ players' },
  doodle: { tag: 'Draw it, then fib about it', need: '3+ players' },
  sketch: { tag: 'One draws, everyone guesses', need: '2+ players' },
  symbol: { tag: 'Flags, signs, music marks and more', need: 'All play' },
  piles: { tag: 'Take over the castle', need: 'Take turns' },
  match: { tag: 'Find the pairs, pick a picture style', need: 'Take turns' },
  heaps: { tag: 'A race, no turns. Pick a picture style', need: 'All at once' },
  eights: { tag: 'Match the suit or number. 8s are wild', need: 'Take turns' },
  fish: { tag: 'Got any 7s? Collect books of four', need: 'Take turns' },
  dots: { tag: 'Red team vs Blue team. Close the boxes', need: '2 teams' },
  four: { tag: 'Red team vs Blue team. Four in a row', need: '2 teams' },
  hang: { tag: 'Everyone guesses letters at once', need: 'All play' },
  survey: { tag: 'Quiz each other on a quick survey', need: '2+ players' },
  truths: { tag: 'Spot everyone’s lie', need: '3+ players' },
  mash: { tag: 'Pick two silly sounds that fit', need: '3+ players' },
  handfoot: { tag: 'Build books of seven with a partner', need: '1–6 players' },
  spades: { tag: 'Bid your tricks, then win them', need: '1–4 players' },
  golf: { tag: 'Swap and match. Lowest score wins', need: '1–8 players' },
  war: { tag: 'Everyone flips. High card takes all', need: '1–10 players' },
  lineup: { tag: 'Five chips in a row, in teams', need: '1–12 players' },
  speed: { tag: 'No turns. One higher or one lower', need: 'All at once' }
};
const SHORTLABEL = { 'Drawings to judge': 'Drawings', Difficulty: 'Level', Questions: 'How many' };
const svgIcon = id => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICON[id] || ''}</svg>`;
const PHONE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>';
const SCREEN = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="2.5" y="4.5" width="19" height="13" rx="2"/><path d="M9 21h6"/></svg>';

// keep the join address on one line: shrink it until it fits its box (never break mid-word)
function fitURL() {
  const el = $('.joinpanel .url'); if (!el) return;
  el.style.fontSize = ''; el.classList.remove('wrap'); el.querySelectorAll('wbr').forEach(w => w.remove()); // (Chrome breaks at <wbr> even with nowrap)
  const max = parseFloat(getComputedStyle(el).fontSize), min = 13;
  let fs = max;
  for (let i = 0; i < 4 && el.scrollWidth > el.clientWidth + 1; i++) { fs = Math.max(min, Math.floor(fs * el.clientWidth / el.scrollWidth * 10) / 10 - .2); el.style.fontSize = fs + 'px'; }
  if (el.scrollWidth > el.clientWidth + 1) { // a phone-sized window: allow a break only after a slash
    el.classList.add('wrap'); el.querySelectorAll('span').forEach((s, i) => { if (i) s.before(document.createElement('wbr')); });
  }
  const bc = $('.joinpanel .bigcode'); // wide letters (W, M) in the room code: shrink to fit beside the QR
  if (bc) { bc.style.fontSize = ''; if (bc.scrollWidth > bc.clientWidth + 1) bc.style.fontSize = Math.floor(parseFloat(getComputedStyle(bc).fontSize) * bc.clientWidth / bc.scrollWidth) - 1 + 'px'; }
}
// a big crowd on a small screen: tighten the player tiles only if they would not fit
function fitPlayers() {
  const box = $('#lplayers'), t = $('#lplayers .ptiles'); if (!box || !t) return;
  const over = () => t.offsetTop + t.offsetHeight > box.clientHeight + 1; // layout boxes, so the join "pop" animation doesn't skew it
  t.classList.remove('dense', 'denser');
  if (over()) t.classList.add('dense');
  if (over()) t.classList.add('denser');
}
const seenTiles = new Set();
let fitT = 0;
addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { fitURL(); fitPlayers(); }, 60); });
document.fonts?.ready?.then(() => { fitURL(); fitPlayers(); });

async function boot() {
  $('#stage').innerHTML = `<div class="center"><h2 class="qbig">Setting up the room…</h2></div>`;
  try { net = await connect(); } catch (e) { $('#stage').innerHTML = `<div class="center"><h2 class="qbig">Couldn't connect</h2><p class="sub">Check the internet connection, then reload this page.</p></div>`; return; }
  // resume this TV's room if it still exists
  try { localStorage.removeItem('gn-host-room'); } catch (e) {} // older versions kept one code for good
  const saved = myRoom.get();
  if (saved) { const meta = await net.get(`rooms/${saved}/meta`); if (meta && meta.host === net.uid) { code = saved; S = await net.get(`rooms/${saved}/state`); } }
  if (!code || !S) {
    for (let tries = 0; tries < 20; tries++) { const c = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); if (!(await net.get(`rooms/${c}/meta`))) { code = c; break; } }
    await net.set(room(), { meta: { host: net.uid, created: net.now(), v: 1 } });
    S = { v: 1, game: 'lobby', phase: 'lobby', key: 'lobby', n: 0, cup: {}, view: {}, seq: 0 };
    await net.set(room('state'), S);
  }
  myRoom.save(); setInterval(() => { if (code) myRoom.save(); }, 15e3);
  S.cup = obj(S.cup);
  net.on(room('players'), v => { P = obj(v); onPlayers(); });
  loadQuestions();
  watchInputs(); render();
  setInterval(tick, 250);
  try { await navigator.wakeLock?.request('screen'); } catch (e) {}
  document.addEventListener('visibilitychange', async () => { if (document.visibilityState === 'visible') try { await navigator.wakeLock?.request('screen'); } catch (e) {} });
}

async function loadQuestions() {
  C = null; renderLobbyParts();
  try { C = await loadContent(); } catch (e) { C = { error: true, trivia: [], categories: [], people: [], guess: [], truths: [], fibs: [], quips: [], doodles: [], babies: [] }; }
  renderLobbyParts();
}

// ---------- host API for the games ----------
const online = () => Object.entries(P).filter(([, p]) => p && p.online !== false && p.name).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0));
const H = {
  get S() { return S; }, get C() { return C; }, get P() { return P; }, get inputs() { return INPUTS; },
  online, now: () => net.now(),
  phase(name, { dur = 0, auto = 0, expect = null, view = {} } = {}) {
    S.n = (S.n || 0) + 1; S.phase = name; S.key = `${S.game}-${S.n}`; S.view = clean(view);
    S.expect = expect ? Object.fromEntries(expect.filter(Boolean).map(u => [u, true])) : null;
    S.dur = dur; S.deadline = dur ? net.now() + dur * 1000 : auto ? net.now() + auto * 1000 : null;
  },
  finish() {
    const g = S.g; if (!g.cupAdded) { for (const [u, v] of Object.entries(obj(g.scores))) S.cup[u] = (S.cup[u] || 0) + v; g.cupAdded = true; }
    H.phase('final', { view: { scores: obj(g.scores) } });
  }
};

function commit() { S.seq = (S.seq || 0) + 1; net.set(room('state'), clean(S)); watchInputs(); render(); runBots(); }
function watchInputs() {
  if (inUnsub && inUnsub.key === S.key) return;
  if (inUnsub) inUnsub(); INPUTS = {};
  const k = S.key; const un = net.on(room('inputs/' + k), v => { if (S.key !== k) return; INPUTS = obj(v); onInputs(); }); inUnsub = un; inUnsub.key = k;
  const dk = S.g && S.g.drawKey;
  if (dk && dk !== artKey) { if (artUnsub) artUnsub(); artKey = dk; artUnsub = net.on(room('inputs/' + dk), v => { ART = Object.fromEntries(Object.entries(obj(v)).map(([u, x]) => [u, obj(x).s])); drawArt(); }); }
}
let starting = false;
async function startGame(id, opts) {
  const ps = online(); if (!ps.length || !C || starting) return;
  const need = GAMES[id].decks ? GAMES[id].decks(opts) : [];
  if (need.length) {
    const card = $(`.gcard[data-g="${id}"]`), btn = card && $('[data-play]', card), why = card && $('.why', card);
    starting = true; if (btn) { btn.disabled = true; btn.textContent = 'Loading questions…'; }
    try { C.deck = C.deck || {}; for (const d of need) if (!C.deck[d]) C.deck[d] = await loadDeck(d); }
    catch (e) { starting = false; if (btn) { btn.disabled = false; btn.textContent = 'Play'; } if (why) why.textContent = 'Couldn’t load those questions. Tap Play to try again.'; return; }
    starting = false; if (btn) { btn.disabled = false; btn.textContent = 'Play'; }
    if (!online().length || S.game !== 'lobby') return;
  }
  addBots(id);
  S.game = id; S.g = {}; S.view = {}; GAMES[id].start(H, opts); commit();
}
// ---------- robot players (when there are too few people for a game) ----------
const BOT_COLORS = ['#8a94a6', '#6c7a91', '#9aa5b8'];
function botsNeeded(id, humans) { return humans ? Math.max(0, (BOT_MIN[id] || 0) - humans) : 0; }
function addBots(id) {
  const humans = online().filter(p => !p.bot).length, n = botsNeeded(id, humans);
  for (let k = 0; k < n; k++) {
    const uid = 'bot-' + (k + 1), p = { name: BOT_NAMES[k], color: BOT_COLORS[k], bot: 1, joined: net.now() + 1000 + k, online: true };
    P[uid] = { ...obj(P[uid]), ...p }; net.update(room('players/' + uid), p);
  }
}
function dropBots() { for (const [u, p] of Object.entries(P)) if (p && p.bot && p.online !== false) { P[u] = { ...p, online: false }; net.update(room('players/' + u), { online: false }); } }
let botKey = '';
function runBots() {
  if (S.game === 'lobby' || S.phase === 'final' || botKey === S.key) return;
  botKey = S.key; const k = S.key;
  for (const p of online().filter(p => p.bot)) {
    let r = null; try { r = botMove(H, p.uid); } catch (e) { r = null; }
    if (!r || !r.v) continue;
    setTimeout(() => { if (S.key === k && !INPUTS[p.uid]) net.set(room(`inputs/${k}/${p.uid}`), r.v); }, r.wait * 1000);
  }
}
// real-time games: each robot makes a move every few seconds
setInterval(() => {
  const gm = GAMES[S && S.game]; if (!gm || !gm.botLive || S.phase !== gm.livePhase) return;
  let changed = false;
  for (const p of online().filter(p => p.bot)) { if (Math.random() < .3) continue; const v = gm.botLive(H, p.uid); if (v && gm.onInput(H, p.uid, v)) changed = true; if (S.phase !== gm.livePhase) break; }
  if (changed) commit();
}, 3200);
function toLobby() {
  dropBots();
  S.game = 'lobby'; S.phase = 'lobby'; S.n = (S.n || 0) + 1; S.key = 'lobby-' + S.n; S.g = null; S.view = {}; S.expect = null; S.deadline = null;
  net.remove(room('inputs')); ART = {}; artKey = ''; if (artUnsub) { artUnsub(); artUnsub = null; }
  commit();
}
function advance() {
  if (S.game === 'lobby' || S.phase === 'final' || advancing === S.key) return;
  advancing = S.key; GAMES[S.game].next(H);
  if (S.game === 'vote' && S.g && S.g.launch) { afterVote(); return; }
  commit();
}

// ---------- timing ----------
function expectedOnline() { return Object.keys(obj(S.expect)).filter(u => P[u] && P[u].online !== false); }
const LIVESEEN = {};
function onInputs() {
  renderProgress();
  // real-time games (everyone plays at once): handle each new action as it arrives, then share the new state
  const gm = GAMES[S.game];
  if (gm && gm.live && gm.onInput && S.phase === gm.livePhase) {
    let changed = false;
    for (const [u, v] of Object.entries(INPUTS)) { const q = obj(v).q; if (q && LIVESEEN[S.key + u] !== q) { LIVESEEN[S.key + u] = q; if (gm.onInput(H, u, obj(v))) changed = true; if (S.phase !== gm.livePhase) break; } }
    if (changed) commit();
    return;
  }
  if (S.expect) { const ex = expectedOnline(); if (ex.length && ex.every(u => INPUTS[u])) { const k = S.key; setTimeout(() => { if (S.key === k) advance(); }, gm && gm.quick ? 60 : 800); } }
}
function onPlayers() {
  if (S.game === 'lobby') renderLobbyParts(); else renderProgress();
  const gm = GAMES[S.game]; if (gm && gm.onPlayers && S.phase !== 'final' && gm.onPlayers(H)) { commit(); return; }
  if (S.expect) onInputs();
}
function tick() {
  const t = $('#timer');
  if (S.deadline && S.dur) { const ms = Math.max(0, S.deadline - net.now()), s = Math.ceil(ms / 1000); t.textContent = s; t.hidden = false; t.classList.toggle('low', s <= 5); t.style.setProperty('--p', Math.min(1, ms / (S.dur * 1000)).toFixed(3)); }
  else t.hidden = true;
  if (S.deadline && net.now() >= S.deadline) advance();
  const gm = GAMES[S.game]; if (gm && gm.onTick && gm.onTick(H)) commit();
}

// ---------- rendering ----------
let shownKey = '';
function render() {
  const game = GAMES[S.game];
  $('#gname').textContent = game ? game.name : '';
  $('#joinbar').innerHTML = `<span>Join at</span> <b>${esc(shortURL())}</b> <span>code</span> <b class="code">${esc(code)}</b>`;
  $('#joinbar').hidden = S.game === 'lobby';
  $('#ctrl').hidden = S.game === 'lobby';
  $('#next').hidden = S.phase === 'final'; $('#end').hidden = S.phase === 'final';
  document.body.dataset.game = S.game;
  document.body.dataset.phase = S.phase || '';
  if (game) document.body.style.setProperty('--gc', game.color); else document.body.style.removeProperty('--gc');
  if (shownKey === S.key + ':' + S.phase && S.game !== 'lobby' && !(game && game.live && S.phase !== 'final')) { renderProgress(); return; }
  const again = shownKey === S.key + ':' + S.phase;
  shownKey = S.key + ':' + S.phase;
  if (S.game === 'lobby') { renderLobby(); return; }
  if (S.phase === 'final') {
    const g = GAMES[S.game], scores = obj(S.view && S.view.scores), won = Object.values(scores).some(v => v > 0);
    const confetti = won ? `<div class="confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--d:${(i % 7) * .22}s;--r:${(i * 53) % 360}deg;--c:${['#ffd23f', '#45c6bf', '#ff7aa8', '#ffffff', '#ffa94d', '#b9a3ff'][i % 6]}"></i>`).join('')}</div>` : '';
    $('#stage').innerHTML = `<div class="finalwrap">${confetti}<div class="champ">${TROPHY}<div><p class="kick${S.view && S.view.kick ? ' won' : ''}">${esc((S.view && S.view.kick) || g.name)}</p><h2>${esc((S.view && S.view.champ) || champLine(scores, P))}</h2></div></div><div class="finalmain">${rankTV(scores, P, 'Final scores', 10)}</div><div class="finalside">${rankTV(S.cup, P, 'Game Night Cup · all games tonight', 8)}${pickMode === 'vote' ? '<button class="go big" id="votenext">🗳️ Vote on the next game</button>' : ''}<button class="go big${pickMode === 'vote' ? ' ghost' : ''}" id="tolobby">Back to the game menu</button><a class="go big ghost" id="toshelf" href="play/" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center">🗄️ Game Night Closet</a></div></div>`;
    $('#tolobby').onclick = toLobby; if ($('#votenext')) $('#votenext').onclick = () => { toLobby(); startVote(); }; renderProgress(); if (g.onFinal) g.onFinal(S); return;
  }
  $('#stage').innerHTML = `<div class="anim${again ? ' still' : ''}" data-phase="${esc(S.phase)}" style="--gc:${game.color}">${game.tv(S, P) || ''}</div>`;
  after(); renderProgress();
}
function after() {
  drawArt();
  const w = $('.wheel svg[data-to]');
  if (w) { const to = +w.dataset.to; requestAnimationFrame(() => requestAnimationFrame(() => { w.style.transition = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'transform 3s cubic-bezier(.15,.75,.2,1)'; w.style.transform = `rotate(${to}deg)`; })); }
}
function drawArt() { for (const cv of $$('canvas[data-art]')) { const u = cv.dataset.art; if (ART[u] && cv.dataset.drawn !== '1') { cv.dataset.drawn = '1'; animateStrokes(cv, ART[u], S.phase === 'title' ? 2600 : 1); } } }
function renderProgress() {
  const el = $('#progress'); if (!el) return;
  if (!S.expect || S.game === 'lobby') { el.innerHTML = ''; return; }
  const ex = Object.keys(obj(S.expect)).filter(u => P[u]); const done = ex.filter(u => INPUTS[u]).length;
  el.innerHTML = `<span class="pcount">${done} of ${ex.length} in</span>${ex.map(u => `<span class="pdot${INPUTS[u] ? ' on' : ''}${P[u].online === false ? ' gone' : ''}" title="${esc(P[u].name)}">${avatar(P[u], 'sm')}</span>`).join('')}`;
}

// ---------- lobby ----------
function renderLobby() {
  $('#stage').innerHTML = `
  <div class="lobby">
    <section class="joinpanel" aria-label="How to join">
      <h1>Game Night</h1>
      <div class="joinbox">
        <p class="how"><i>1</i>On your phone, go to</p>
        <p class="url">${shortURL().split('/').map(s => `<span>${esc(s)}</span>`).join('/')}</p>
        <div class="codeblock">
          <p class="how"><i>2</i>Enter the room code</p>
          <p class="bigcode">${esc(code)}</p>
        </div>
        <div id="qr" class="qr" aria-label="QR code to join"></div>
      </div>
      <div id="lplayers" class="lplayers"></div>
      <div id="cupbox"></div>
      <div class="votebar" id="votebar"><div class="pickmode" id="pickmode" role="group" aria-label="Who picks the game?"><span>Who picks the game?</span><button type="button" data-mode="tv">📺 The TV picks</button><button type="button" data-mode="vote">🗳️ Everyone votes</button></div><p id="votehint"></p><button type="button" class="go" id="startvote">🗳️ Start the vote</button></div>
      <div class="tonight" id="tonight" role="button" tabindex="0" aria-label="Tonight’s topics: open to see and pick topics"><h3>Tonight’s topics <small class="tonpick">Tap to see or pick</small></h3><p><span style="--c:#c2185b">Movies</span><span style="--c:#3b6fd8">Disney</span><span style="--c:#d32f2f">Marvel</span><span style="--c:#222b45">Star Wars</span><span style="--c:#f28c28">Kids Corner</span><span style="--c:#2e7d32">Science</span><span style="--c:#a0522d">Stick of Joseph</span><span style="--c:#1d8a86">Cards</span></p></div>
    </section>
    <section class="menu" aria-label="Games">
      <div class="menutop"><h2 class="menuhead">Pick a game</h2><div class="mtabs" id="mtabs" role="tablist">${MENU.map((m, i) => `<button type="button" role="tab" class="mtab" data-pg="${i}" style="--mc:${m.c}">${esc(m.name)}<small>${m.ids.length}</small></button>`).join('')}</div><button type="button" class="topbtn" id="topbtn">📚 All topics</button><div class="pager"><button type="button" class="pgbtn" data-step="-1" aria-label="Previous games">‹</button><button type="button" class="pgbtn" data-step="1" aria-label="More games">›</button></div></div>
      <div id="cards" class="cards"></div>
    </section>
    <footer class="lobbyfoot"><div id="cstatus" class="cstatus"></div></footer>
  </div>`;
  try { if (window.QRCode) new QRCode($('#qr'), { text: joinURL() + '?c=' + code, width: 220, height: 220, colorDark: '#1d2a24', colorLight: '#ffffff' }); else $('#qr').hidden = true; } catch (e) { $('#qr').hidden = true; }
  $('#cards').innerHTML = ORDER.map(id => {
    const g = GAMES[id], c = CARD[id] || { tag: '', need: '' }, pg = Math.max(0, MENU.findIndex(m => m.ids.includes(id)));
    return `<article class="gcard" data-g="${id}" data-page="${pg}" style="--gc:${g.color}" title="${esc(g.blurb)}"><header><span class="gico">${svgIcon(id)}</span><h3>${esc(g.name)}</h3><span class="gwm" aria-hidden="true">${svgIcon(id)}</span></header><p class="tag">${esc(c.tag || g.blurb)}</p><p class="need">${PHONE}${esc(c.need)}</p><div class="sets">${g.settings.map(s => `<label${s.text || s.multi ? ' class="wide"' : ''}><span>${esc(SHORTLABEL[s.label] || s.label)}</span>${s.multi ? multiField(id, s) : s.text ? `<input data-k="${s.k}" id="s-${id}-${s.k}" maxlength="${s.max || 30}" placeholder="${esc(s.text)}" autocomplete="off" spellcheck="true">` : `<select data-k="${s.k}" id="s-${id}-${s.k}">${s.opts.map(([v, t]) => `<option value="${v}"${v === s.def ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`}</label>`).join('')}</div><p class="why"></p><div class="prow"><button type="button" class="howbtn" data-howto="${id}">How to play</button><button class="go" data-play="${id}">Play</button></div></article>`;
  }).join('');
  $('#topbtn').onclick = showTopics;
  $('#tonight').onclick = showTopics; $('#tonight').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showTopics(); } };
  $('#cards').onclick = e => {
    const mb = e.target.closest('[data-multi]'); if (mb) { const [gid, k] = mb.dataset.multi.split(':'); pickMulti(gid, k); return; }
    const h = e.target.closest('[data-howto]'); if (h) { showRules(GAMES, h.dataset.howto); return; }
    const b = e.target.closest('[data-play]'); if (!b || b.disabled) return;
    const id = b.dataset.play, card = b.closest('.gcard');
    if (pickMode === 'vote') { voteSet.has(id) ? voteSet.delete(id) : voteSet.add(id); markVote(); return; }
    play(id, cardOpts(card));
  };
  $('#pickmode').onclick = e => { const x = e.target.closest('[data-mode]'); if (!x) return; pickMode = x.dataset.mode; try { localStorage.setItem('gn-pick-mode', pickMode); } catch (e2) {} markVote(); };
  $('#startvote').onclick = startVote;
  markVote();
  // a link like tv.html?game=memory (from the Game Closet) points at one game
  const want = new URLSearchParams(location.search).get('game');
  if (want && /^[a-z]+$/.test(want)) { const c = $(`.gcard[data-g="${want}"]`); if (c) { c.classList.add('want'); menuPage = +c.dataset.page; } }
  $('#mtabs').onclick = e => { const b = e.target.closest('[data-pg]'); if (b) showPage(+b.dataset.pg); };
  for (const b of $$('.pgbtn')) b.onclick = () => showPage(menuPage + +b.dataset.step);
  showPage(menuPage);
  renderLobbyParts();
  fitURL();
}
// the game menu is split into pages (tabs + arrows), so every card fits on the TV without scrolling
const MENU = [
  { name: 'Trivia & party', c: '#e2465d', ids: ['trivia', 'survey', 'truths', 'mash', 'fibs', 'quip', 'doodle', 'sketch'] },
  { name: 'Card games', c: '#7a4aa8', ids: ['handfoot', 'spades', 'eights', 'fish', 'golf', 'war', 'lineup', 'speed'] },
  { name: 'More games', c: '#1d8a86', ids: ['symbol', 'hang', 'match', 'heaps', 'idea', 'dots', 'four'] }
];
let menuPage = 0;
function showPage(i) {
  menuPage = (i + MENU.length) % MENU.length;
  let k = 0;
  for (const c of $$('.gcard[data-page]')) {
    c.hidden = +c.dataset.page !== menuPage;
    c.classList.remove('enter');
    if (!c.hidden) { c.style.setProperty('--i', k++); void c.offsetWidth; c.classList.add('enter'); }
  }
  for (const b of $$('.mtab')) { const on = +b.dataset.pg === menuPage; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }
}
document.addEventListener('keydown', e => {
  if (S && S.game === 'lobby' && !/INPUT|SELECT|TEXTAREA/.test((e.target || {}).tagName || '') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) showPage(menuPage + (e.key === 'ArrowRight' ? 1 : -1));
});
function renderLobbyParts() {
  if (S.game !== 'lobby' || !$('#lplayers')) return;
  const ps = online();
  $('#lplayers').innerHTML = ps.length ? `<h3><b>${ps.length}</b> player${ps.length === 1 ? '' : 's'} in<span class="kickhint">Tap a name twice to remove it</span></h3><div class="ptiles${ps.length > 12 ? ' many' : ''}">${ps.map(p => `<button class="ptile${armed === p.uid ? ' armed' : ''}${seenTiles.has(p.uid) ? '' : ' new'}" data-kick="${p.uid}" title="Tap twice to remove">${avatar(p)}<span>${esc(p.name)}</span><small>${armed === p.uid ? 'Tap again to remove' : ''}</small></button>`).join('')}</div>` : `<h3 class="waiting"><span class="dots"><i></i><i></i><i></i></span>Waiting for players to join</h3><p class="waitsub">The games unlock as soon as someone joins.</p>`;
  ps.forEach(p => seenTiles.add(p.uid));
  $('#lplayers').onclick = e => {
    const b = e.target.closest('[data-kick]'); if (!b) return; const u = b.dataset.kick;
    if (armed === u) { armed = ''; net.update(room('players/' + u), { online: false, kicked: true }); } else { armed = u; setTimeout(() => { if (armed === u) { armed = ''; renderLobbyParts(); } }, 3000); }
    renderLobbyParts();
  };
  const cs = $('#cstatus');
  cs.classList.toggle('err', !!(C && C.error));
  if (!C) cs.innerHTML = `<span class="dots"><i></i><i></i><i></i></span>Loading questions…`;
  else if (C.error) cs.innerHTML = `Couldn't load the questions. <button class="link" id="reload">Try again</button>`;
  else cs.innerHTML = `<span class="src">Ready:</span> ${(C.trivia.length + DECK_TOTAL).toLocaleString()} trivia questions in ${DECKS.length + 5} topics · ${arr(C.ideas).length} study-book ideas · ${["weird", "animals", "food", "history", "money"].reduce((t, k) => t + arr(obj(C.fibs)[k]).length, 0)} fake-out rounds · ${C.quips.length} quips · ${C.doodles.length} doodles<small class="credit">${esc(DECK_CREDIT)}</small>`;
  const rl = $('#reload'); if (rl) rl.onclick = loadQuestions;
  // one shared reason (loading / nobody here yet) is shown once by the join panel; the cards only show their own reasons
  $('#cards').dataset.state = !C ? 'loading' : !ps.length ? 'waiting' : 'ready';
  for (const card of $$('.gcard[data-g]')) {
    const g = GAMES[card.dataset.g], bots = C ? botsNeeded(card.dataset.g, ps.length) : 0;
    const own = C && ps.length ? g.check(C, ps.concat(Array.from({ length: bots }, (_, k) => ({ uid: 'bot-' + (k + 1), bot: 1 })))) : '', why = !C ? 'Loading…' : !ps.length ? 'Waiting for players to join' : own;
    $('.why', card).textContent = why || (bots ? `🤖 ${bots === 1 ? 'A robot will play too' : bots + ' robots will play too'}` : ''); $('[data-play]', card).disabled = !!why; card.classList.toggle('blocked', !!own); card.classList.toggle('withbot', !why && !!bots);
  }
  const hasCup = Object.keys(S.cup).length;
  $('#cupbox').innerHTML = hasCup ? `${rankTV(S.cup, P, 'Game Night Cup', 6)}<button class="link" id="resetcup">${armed === 'cup' ? 'Tap again to reset the Game Night Cup' : 'Reset the Game Night Cup'}</button>` : '';
  $('.lobby').classList.toggle('hascup', !!hasCup);
  const rc = $('#resetcup'); if (rc) rc.onclick = () => { if (armed === 'cup') { armed = ''; S.cup = {}; commit(); } else { armed = 'cup'; renderLobbyParts(); setTimeout(() => { if (armed === 'cup') { armed = ''; renderLobbyParts(); } }, 3000); } };
  fitPlayers();
}

// ---------- read the question out loud on the TV ----------
const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
$('#stage').addEventListener('click', e => {
  if (!e.target.closest('[data-say]') || !canSpeak) return;
  const v = S.view || {}, gone = Array.isArray(v.gone) ? v.gone : [];
  const opts = (v.opts || []).map((o, i) => gone.includes(i) ? '' : `${'ABCDEFGHIJ'[i]}: ${o}.`).filter(Boolean).join(' ');
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(`${v.q || ''} ${opts}`); u.rate = .92; speechSynthesis.speak(u); } catch (x) {}
});

// ---------- host controls ----------
$('#next').onclick = () => { if (S.game !== 'lobby') { advancing = ''; advance(); } };
$('#end').onclick = e => {
  const b = e.currentTarget;
  if (b.dataset.arm && S.game === 'vote') { delete b.dataset.arm; b.textContent = 'End game'; toLobby(); return; }
  if (b.dataset.arm) { delete b.dataset.arm; b.textContent = 'End game'; if (GAMES[S.game].end) GAMES[S.game].end(H); else if (S.g && S.g.scores) H.finish(); else S.phase = 'final'; commit(); }
  else { b.dataset.arm = '1'; b.textContent = 'Tap again to end'; setTimeout(() => { delete b.dataset.arm; b.textContent = 'End game'; }, 3000); }
};
$('#howgame').onclick = () => showRules(GAMES, S.game);
$('#newroom').onclick = e => {
  const b = e.currentTarget;
  if (b.dataset.arm) { myRoom.drop(); location.reload(); }
  else { b.dataset.arm = '1'; b.textContent = 'Tap again for a new room code'; setTimeout(() => { delete b.dataset.arm; b.textContent = 'New room'; }, 3000); }
};
boot();

// a popup with every trivia topic and picture style (the lobby has no room to list them all)
// ---------- who picks the game: the TV (tap Play) or everyone (a phone vote) ----------
let pickMode = (() => { try { return localStorage.getItem('gn-pick-mode') === 'vote' ? 'vote' : 'tv'; } catch (e) { return 'tv'; } })();
const voteSet = new Set();
function cardOpts(card) {
  const opts = {};
  $$('select', card).forEach(s => { opts[s.dataset.k] = isNaN(+s.value) ? s.value : +s.value; });
  $$('input[data-k]', card).forEach(s => { opts[s.dataset.k] = s.value.trim(); });
  return opts;
}
const playable = card => { const b = $('[data-play]', card); return b && !b.disabled; };
function voteCands() {
  const mine = [...voteSet].map(id => $(`.gcard[data-g="${id}"]`)).filter(c => c && playable(c));
  return (mine.length >= 2 ? mine : $$('.gcard[data-page]').filter(c => +c.dataset.page === menuPage && playable(c))).slice(0, 8);
}
function markVote() {
  if (!$('#cards')) return;
  for (const x of $$('#pickmode [data-mode]')) x.setAttribute('aria-pressed', x.dataset.mode === pickMode);
  $('#votehint').hidden = $('#startvote').hidden = pickMode !== 'vote'; $('#votebar').classList.toggle('on', pickMode === 'vote');
  document.body.classList.toggle('votemode', pickMode === 'vote');
  for (const card of $$('.gcard[data-g]')) {
    const b = $('[data-play]', card), on = voteSet.has(card.dataset.g);
    card.classList.toggle('invote', pickMode === 'vote' && on);
    b.textContent = pickMode === 'vote' ? (on ? '✓ Voting' : '＋ Vote') : 'Play';
  }
  const n = [...voteSet].filter(id => { const c = $(`.gcard[data-g="${id}"]`); return c && playable(c); }).length;
  $('#votehint').textContent = n >= 2 ? `${n} games in the vote. Everyone picks one on their phone.` : n === 1 ? 'Add one more game with ＋ Vote, or start now to vote on every game on this page.' : 'Tap ＋ Vote on the games you want, or start now to vote on every game on this page.';
}
function startVote() {
  if (S.game !== 'lobby') return;
  const cards = voteCands();
  if (cards.length < 2) { if ($('#votehint')) $('#votehint').textContent = 'Not enough games can be played right now. Check that players have joined.'; return; }
  const optsById = Object.fromEntries(cards.map(c => [c.dataset.g, cardOpts(c)]));
  startGame('vote', { kind: 'game', title: 'Which game should we play next?', opts: cards.map(c => ({ id: c.dataset.g, name: GAMES[c.dataset.g].name })), then: { optsById } });
}
const multiVoteOn = (gid, s) => { try { return localStorage.getItem(MULTIKEY + 'vote-' + gid + '-' + s.k) === '1'; } catch (e) { return false; } };
// a game with "vote on one more topic" turned on starts with a topic vote first
function topicVote(id, opts) {
  const g = GAMES[id], s = g && g.settings.find(x => x.multi); if (!s || opts._voted || !multiVoteOn(id, s)) return false;
  const on = multiGet(id, s), rest = s.multi().filter(o => !on.includes(o[0])); if (!rest.length) return false;
  startGame('vote', { kind: 'topic', title: 'Vote for one more topic!', sub: `Tonight’s topics so far: ${s.multi().filter(o => on.includes(o[0])).map(o => o[1]).join(', ')}`, opts: rest.slice(0, 8).map(([v, name, em]) => ({ id: v, name, em })), then: { id, k: s.k, opts } });
  return true;
}
function play(id, opts) { if (!topicVote(id, opts)) return startGame(id, opts); }
async function afterVote() {
  const g = S.g, w = g.opts[g.launch.win], then = obj(g.then);
  if (!w) { toLobby(); return; }
  if (g.kind === 'topic') {
    const s = GAMES[then.id].settings.find(x => x.k === then.k), on = multiGet(then.id, s).concat(w.id);
    try { localStorage.setItem(MULTIKEY + then.id + '-' + then.k, JSON.stringify(on)); } catch (e) {}
    S.game = 'lobby';
    await startGame(then.id, { ...obj(then.opts), [then.k]: on.length >= s.multi().length ? 'mix' : on.join(','), _voted: 1 });
  } else {
    S.game = 'lobby';
    const opts = obj(obj(then.optsById)[w.id]);
    if (topicVote(w.id, opts)) return;
    await startGame(w.id, opts);
  }
  if (S.game === 'lobby') toLobby();
}

// a setting with several picks at once (e.g. tonight's topics in Guess the Symbol): a button on the card + a pop-up of tiles
const MULTIKEY = 'gn-multi-';
function multiGet(gid, s) {
  const all = s.multi().map(o => o[0]);
  let v = []; try { v = JSON.parse(localStorage.getItem(MULTIKEY + gid + '-' + s.k) || '[]'); } catch (e) {}
  v = Array.isArray(v) ? v.filter(x => all.includes(x)) : [];
  return v.length ? v : all;
}
function multiText(gid, s) { const v = multiGet(gid, s), all = s.multi(); return (v.length >= all.length ? 'All ' + all.length : v.length === 1 ? all.find(o => o[0] === v[0])[1] : v.length + ' picked') + (multiVoteOn(gid, s) && v.length < all.length ? ' + vote' : ''); }
function multiField(gid, s) {
  const v = multiGet(gid, s);
  return `<button type="button" class="multibtn" data-multi="${gid}:${s.k}" id="m-${gid}-${s.k}">${esc(multiText(gid, s))} ▸</button><input type="hidden" data-k="${s.k}" id="s-${gid}-${s.k}" value="${v.length >= s.multi().length ? 'mix' : v.join(',')}">`;
}
function pickMulti(gid, k, onDone) {
  if ($('#topics')) $('#topics').remove();
  const g = GAMES[gid], s = g.settings.find(x => x.k === k), opts = s.multi();
  let on = new Set(multiGet(gid, s));
  const box = document.createElement('div');
  box.id = 'topics'; box.className = 'topics'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', s.title || s.label);
  const draw = () => {
    box.innerHTML = `<div class="topicsbox"><button type="button" class="topx" aria-label="Close">✕</button><h2>${esc(s.title || s.label)}</h2><p class="mpsub">${esc(g.name)}: tap the topics you want tonight. The game only uses the ones that are lit up.</p>
      <div class="mpgrid">${opts.map(([v, name, em, n]) => `<button type="button" class="mptile" data-v="${v}" aria-pressed="${on.has(v)}"><span class="mpem">${em || ''}</span><span class="mpnm">${esc(name)}${n ? `<small>${n} symbols</small>` : ''}</span></button>`).join('')}</div>
      <button type="button" class="mpvote" aria-pressed="${multiVoteOn(gid, s)}">🗳️ Before the game starts, everyone votes on their phone to add one more topic</button>
      <div class="mprow"><button type="button" class="mpall">${on.size >= opts.length ? 'Clear all' : 'Pick all'}</button><span class="mpcount">${on.size ? on.size + ' of ' + opts.length + ' topics' : 'Pick at least one'}</span><button type="button" class="mpdone"${on.size ? '' : ' disabled'}>Done</button></div></div>`;
  };
  draw();
  document.body.appendChild(box);
  const save = () => {
    try { localStorage.setItem(MULTIKEY + gid + '-' + k, JSON.stringify([...on])); } catch (e) {}
    const b = $(`#m-${gid}-${k}`), i = $(`#s-${gid}-${k}`);
    if (b) b.textContent = multiText(gid, s) + ' ▸';
    if (i) i.value = on.size >= opts.length ? 'mix' : [...on].join(',');
  };
  const close = () => { box.remove(); document.removeEventListener('keydown', key); if (onDone) onDone(); };
  const key = e => { if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); close(); } };
  box.onclick = e => {
    if (e.target === box || e.target.closest('.topx')) { close(); return; }
    const t = e.target.closest('.mptile');
    if (t) { const v = t.dataset.v; on.has(v) ? on.delete(v) : on.add(v); draw(); if (on.size) save(); box.querySelector(`.mptile[data-v="${v}"]`).focus(); return; }
    if (e.target.closest('.mpvote')) { const v = !multiVoteOn(gid, s); try { localStorage.setItem(MULTIKEY + 'vote-' + gid + '-' + k, v ? '1' : '0'); } catch (x) {} draw(); save(); box.querySelector('.mpvote').focus(); return; }
    if (e.target.closest('.mpall')) { on = on.size >= opts.length ? new Set() : new Set(opts.map(o => o[0])); draw(); if (on.size) save(); box.querySelector('.mpall').focus(); return; }
    if (e.target.closest('.mpdone') && on.size) { save(); close(); }
  };
  document.addEventListener('keydown', key);
  (box.querySelector('.mptile') || box.querySelector('.topx')).focus();
}
function showTopics() {
  if ($('#topics')) return;
  const chip = (name, color, n) => `<span style="--c:${color}">${esc(name)}${n ? `<small>${Number(n).toLocaleString()}</small>` : ''}</span>`;
  const cats = arr(C && C.categories).map(c => { const d = DECKS.find(x => x.id === c.id); const n = d ? d.n : arr(C.trivia).filter(t => t.cat === c.id).length; return chip(c.name, c.color, n); }).join('');
  const styles = Object.values(PICS).map(a => chip(a.name + ' ' + a.items[0][1], a.felt[1])).join('');
  const fibs = [['Weird but true', '#7b1fa2'], ['Animals', '#2e7d32'], ['Food', '#ef6c00'], ['History', '#8d6e63'], ['Money', '#1d8a86']].map(([n, c]) => chip(n, c)).join('');
  const symSet = GAMES.symbol && GAMES.symbol.settings.find(x => x.multi);
  const symOn = symSet ? multiGet('symbol', symSet) : [];
  const syms = symSet ? symSet.multi().filter(o => symOn.includes(o[0])).map(([v, name, em, n]) => chip(em + ' ' + name, '#2b8ad1', n)).join('') : '';
  const box = document.createElement('div');
  box.id = 'topics'; box.className = 'topics'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'All topics');
  box.innerHTML = `<div class="topicsbox"><button type="button" class="topx" aria-label="Close">✕</button><h2>Tonight’s topics</h2><h3>Trivia topics <small>(Trivia Showdown, Hangman)</small></h3><p class="tchips">${cats}</p><h3>Picture styles <small>(Memory Match, Holiday Heaps)</small></h3><p class="tchips">${styles}</p><h3>Fake Out packs</h3><p class="tchips">${fibs}</p>${syms ? `<h3>Guess the Symbol <small>(tonight: ${esc(multiText('symbol', symSet))})</small></h3><p class="tchips">${syms}</p><button type="button" class="mppick">Pick tonight’s symbol topics</button>` : ''}</div>`;
  document.body.appendChild(box);
  const close = () => { box.remove(); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); close(); } };
  box.onclick = e => { if (e.target === box || e.target.closest('.topx')) close(); else if (e.target.closest('.mppick')) { close(); pickMulti('symbol', symSet.k, showTopics); } };
  document.addEventListener('keydown', key);
  box.querySelector('.topx').focus();
}
