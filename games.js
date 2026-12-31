// Game Night's games. Each game has host logic (start/next, run only on the TV) and two views: tv() and phone().
// The TV is the referee: it writes the game state; phones only send their own answers.
import { CARD_GAMES } from './cardgames.js?v=20261231a';
import './sketch-art.js?v=20261231a';
import './doodle-art.js?v=20261231a';
import './guess-symbol-data.js?v=20261231a';
import { esc, shuffle, pick, norm, arr, obj, ANS, LEVELS, imgURL, calRing, MONTHS, avatar, DECKS, DECK_IDS, tidy, near, lev, INK, PEN, drawStrokes } from './common.js?v=20261231a';
import { ART, ART_OPTS, artOf, artVars } from './cardart.js?v=20261231a';
import { SOUNDS, soundName, soundEmoji, play, playPair, pairLen, load as loadSound, preloadAll } from './sounds.js?v=20261231a';

const T = { idea: 25, ask: 20, spinAsk: 30, draw: 90, title: 45, vote: 25, write: 50, quipWrite: 90, quipVote: 15, truths: 30, guess: 20, flip: 25, who: 15 };
const speedPts = (t, t0, dur) => 500 + Math.round(500 * Math.max(0, Math.min(1, 1 - ((t || 0) - t0) / (dur * 1000))));
const add = (g, uid, pts) => { if (!uid || !pts) return; g.scores[uid] = (g.scores[uid] || 0) + pts; };
const nameOf = (P, uid) => (P[uid] && P[uid].name) || 'Someone';
const others = (H, ...not) => H.online().map(p => p.uid).filter(u => !not.includes(u));
function matchPlayer(H, person) {
  const n = norm(person); if (!n) return null;
  const ps = H.online();
  const hit = ps.find(p => norm(p.name) === n) || ps.find(p => n.split(' ').includes(norm(p.name))) || ps.find(p => norm(p.name).split(' ').includes(n));
  return hit ? hit.uid : null;
}

// ---------- shared view pieces ----------
const big = (t, cls = '') => `<h2 class="qbig ${cls}${!cls && String(t).length > 140 ? ' long' : ''}">${esc(t)}</h2>`;
const kicker = t => `<p class="kick">${esc(t)}</p>`;
const SAY = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/></svg>';
const sayBtn = () => `<button class="ghost say" data-say>${SAY}Read it out loud</button>`;
function optsTV(opts, { right = -1, counts = null, pickers = null, P = {}, gone = [] } = {}) {
  return `<div class="tvopts n${opts.length}${right >= 0 ? ' revealed' : ''}">${opts.map((o, i) => {
    const st = right < 0 ? (arr(gone).includes(i) ? ' gone' : '') : (i === right ? ' right' : ' wrong');
    const ps = pickers ? arr(pickers[i]) : [];
    const who = ps.length ? `<span class="who">${ps.slice(0, 6).map(u => avatar(P[u], 'sm')).join('')}${ps.length > 6 ? `<span class="more">+${ps.length - 6}</span>` : ''}</span>` : '';
    return `<div class="tvopt${st}" style="--ac:${ANS[i].c}"><b>${ANS[i].k}</b><span class="t">${esc(o)}</span>${counts ? `<em>${counts[i] || 0}</em>` : ''}${who}</div>`;
  }).join('')}</div>`;
}
// story note + taped snapshot; `extra` (e.g. who scored) sits under the note so the photo can take the right side
function storyBox(story, src, img, cal, extra = '') {
  let pic = '';
  if (cal && img) pic = `<figure class="cal snap"><div class="calwrap"><img src="${esc(imgURL(img))}" alt="Grandma's 2027 calendar, ${MONTHS[cal[0] - 1]}"><i class="ring" style="${calRing(cal[0], cal[1])}"></i></div><figcaption>Grandma's calendar: ${MONTHS[cal[0] - 1]} ${cal[1]}</figcaption></figure>`;
  else if (img) pic = `<figure class="pic snap"><img src="${esc(imgURL(img))}" alt=""></figure>`;
  if (!story && !pic) return extra;
  const note = story ? `<div class="story"><b>Story time</b><p>${esc(story)}</p>${src ? `<span class="from">From ${esc(src)}</span>` : ''}</div>` : '';
  return `<div class="storyrow${pic ? ' haspic' : ''}"><div class="storycol">${note}${extra}</div>${pic}</div>`;
}
function gainsList(gains, P, max = 18) {
  const rows = Object.entries(obj(gains)).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, max);
  if (!rows.length) return `<p class="none">Nobody scored this time.</p>`;
  return `<ul class="gains">${rows.map(([u, v]) => `<li>${avatar(P[u], 'sm')}<span class="nm">${esc(nameOf(P, u))}</span><b>+${v}</b></li>`).join('')}</ul>`;
}
export const TROPHY = '<svg class="trophy" viewBox="0 0 120 112" aria-hidden="true"><path d="M30 26H15c0 18 8 28 19 30M90 26h15c0 18-8 28-19 30" fill="none" stroke="#1f9e97" stroke-width="7" stroke-linecap="round"/><path d="M28 14h64v26c0 21-14 37-32 37S28 61 28 40z" fill="#45c6bf"/><path d="M60 14h32v26c0 21-14 37-32 37z" fill="#2fb0a9"/><path d="M42 24v20" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-linecap="round"/><rect x="52" y="76" width="16" height="14" fill="#1f9e97"/><rect x="34" y="90" width="52" height="14" rx="5" fill="#8a5a2b"/></svg>';
export function champLine(scores, P) {
  const rows = Object.entries(obj(scores)).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return 'Game over!';
  const win = rows.filter(([, v]) => v === rows[0][1]).map(([u]) => nameOf(P, u));
  return win.length === 1 ? `${win[0]} wins!` : `It's a tie: ${win.join(' & ')}!`;
}
export function rankTV(scores, P, title = 'Scores', max = 10) {
  const rows = Object.entries(obj(scores)).sort((a, b) => b[1] - a[1]);
  const ps = Object.keys(P).filter(u => !(u in obj(scores))).map(u => [u, 0]);
  const all = rows.concat(ps).slice(0, max);
  return `<div class="rank n${all.length}"><h2>${esc(title)}</h2><ol>${all.map(([u, v], i) => `<li class="${i === 0 && v > 0 ? 'top' : i < 3 && v > 0 ? 'p' + (i + 1) : ''}"><span class="pl">${i + 1}</span>${avatar(P[u])}<span class="nm">${esc(nameOf(P, u))}</span><b>${v.toLocaleString()}</b></li>`).join('')}</ol></div>`;
}
// ---------- phone pieces (styled by phone.css) ----------
const PSVG = (d, o = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"${o}>${d}</svg>`;
const PI = {
  check: PSVG('<path d="M5 12.5l4.6 4.6L19 7.6"/>', ' stroke-width="3.2"'),
  x: PSVG('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>', ' stroke-width="3.2"'),
  tv: PSVG('<rect x="2.6" y="6" width="18.8" height="12.4" rx="2.6"/><path d="M8.5 2.6 12 6l3.5-3.4M8 21.4h8"/>', ' stroke-width="2.2"'),
  star: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z"/></svg>',
  pencil: PSVG('<path d="M4 20l1-4.2L16.3 4.5a2.1 2.1 0 0 1 3 0l.2.2a2.1 2.1 0 0 1 0 3L8.2 19z"/><path d="M14 7l3 3"/>', ' stroke-width="2.2"'),
  say: PSVG('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11"/>', ' stroke-width="2.2"'),
  half: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
  laugh: PSVG('<circle cx="12" cy="12" r="9.2"/><path d="M7.6 13.2a4.6 4.6 0 0 0 8.8 0z" fill="currentColor"/><path d="M8.6 9.6h.01M15.4 9.6h.01"/>', ' stroke-width="2.4"')
};
const pord = n => n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th'));
const dotsP = (c = '') => `<div class="dots${c}"><i></i><i></i><i></i></div>`;
// a waiting screen: icon (or bouncing dots), title, and a line under it
const wait = (t, sub = '', icon = '') => `<div class="wait${icon ? ' w-' + icon : ''}">${icon ? `<div class="wicon">${PI[icon]}</div>` : dotsP()}<h2>${esc(t)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}${icon === 'check' ? dotsP(' sm') : ''}</div>`;
// waiting on another player: show their avatar
const waitWho = (p, t, sub = '') => `<div class="wait w-who"><div class="wav">${avatar(p, 'lg')}</div><h2>${esc(t)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;
const lookTV = (t = 'Eyes on the TV!', sub = '') => `<div class="wait w-tv"><div class="wicon">${PI.tv}</div><h2>${esc(t)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;
// the question / prompt on a white card; long text gets a smaller size so the answers still fit
const blanksP = s => esc(s).replace(/_{2,}/g, '<span class="blank" aria-label="blank"></span>');
function qcard(q, { kick = '', html = '' } = {}) {
  const n = String(q || '').length;
  return `<div class="qcard${n > 95 ? ' long' : n > 58 ? ' mid' : ''}">${kick ? `<p class="qk">${esc(kick)}</p>` : ''}<p class="pq">${html || esc(q)}</p></div>`;
}
// answer buttons. 2-4 answers: big colored buttons that share the screen. 5+: a compact list (two columns when answers are short).
// off = removed by the 50/50 helper; own = your own fib/title (can't vote for it)
function choicesPhone(opts, { mine = null, off = [], own = [], q = '', qhtml = '', kick = '', tools = '' } = {}) {
  if (mine) {
    const k = ANS[mine.a] || ANS[0];
    return `<div class="wait w-check locked"><div class="wicon">${PI.check}</div><h2>Locked in!</h2><div class="lock${mine.a === 2 ? ' lt' : ''}" style="--ac:${k.c}"><b>${k.k}</b><span>${esc(opts[mine.a])}</span></div><p>Waiting for everyone else…</p>${dotsP(' sm')}</div>`;
  }
  const n = opts.length, many = n > 4, two = many && opts.every(o => String(o).length <= 15);
  const btn = (o, i) => {
    const gone = arr(off).includes(i), yours = arr(own).includes(i), L = String(o).length;
    return `<button class="popt${gone ? ' gone' : ''}${yours ? ' own' : ''}${i === 2 ? ' lt' : ''}${L > 44 ? ' xl' : L > 24 ? ' l' : ''}" data-choice="${i}" style="--ac:${ANS[i].c}"${gone || yours ? ' disabled' : ''}><b>${ANS[i].k}</b><span>${esc(o)}</span>${yours ? '<em>Yours</em>' : gone ? '<em>Gone</em>' : ''}</button>`;
  };
  return `<div class="ask${many ? ' many' : ''}">${q || qhtml ? qcard(q, { kick, html: qhtml }) : ''}${tools}<div class="popts n${n}${many ? ' many' : ''}${two ? ' two' : ''}">${opts.map(btn).join('')}</div></div>`;
}
function resultPhone(ok, pts, line, title = '') {
  return `<div class="res ${ok ? 'ok' : 'no'}"><div class="ricon">${ok ? PI.check : PI.x}</div><h2>${esc(title || (ok ? 'Correct!' : 'Not quite'))}</h2>${pts ? `<p class="pts">+${Number(pts).toLocaleString()}<small> pts</small></p>` : ''}${line ? `<p class="rline">${esc(line)}</p>` : ''}</div>`;
}
// text boxes for fibs, titles and quips. Only one button in the form: it sends.
function formPhone(kind, fields, send) {
  return `<form class="pform" data-form="${kind}">${fields.map((f, k) => `<div class="fcard">${f.kick ? `<p class="qk">${esc(f.kick)}</p>` : ''}<label for="${f.id}">${f.label}</label><input id="${f.id}" name="${f.name}" maxlength="${f.max}" autocomplete="off" autocapitalize="sentences" autocorrect="on" spellcheck="true" enterkeyhint="${k < fields.length - 1 ? 'next' : 'send'}" required placeholder="${esc(f.ph)}"></div>`).join('')}<p class="err" role="alert"></p><button class="go big">${esc(send)}</button></form>`;
}
// your place so far, for in-between screens
function standingP(scores, me) {
  const sc = obj(scores), my = sc[me] || 0;
  if (!my) return 'The leaderboard is on the TV.';
  return `You're in ${pord(1 + Object.values(sc).filter(v => v > my).length)} place with ${my.toLocaleString()} points.`;
}

// ---------- 1. Trivia Showdown ----------
const trivia = {
  id: 'trivia', name: 'Trivia Showdown', color: '#e2465d',
  blurb: 'Everyone answers at once on their phone. Faster right answers score more.',
  settings: [{ k: 'topic', label: 'Topic', opts: [['mix', 'Mix of everything'], ...DECKS.map(d => [d.id, d.name]), ['joseph1', 'Stick of Joseph 1'], ['joseph2', 'Stick of Joseph 2'], ['money', 'Money Smarts'], ['world1', 'Big World: Animals & Earth'], ['world2', 'Big World: Space & Science']], def: 'mix' },
    { k: 'n', label: 'Questions', opts: [[10, '10'], [15, '15'], [20, '20']], def: 10 }, { k: 'lvl', label: 'Difficulty', opts: [['M', 'Mixed'], ['B', 'Beginner'], ['I', 'Intermediate'], ['X', 'Expert']], def: 'M' }],
  check: C => C.trivia.length >= 4 ? '' : 'The questions are still loading.',
  // big decks live in decks/*.json; the TV loads the one this game needs before start() runs
  decks: o => o.topic === 'mix' || !o.topic ? ['mix'] : DECK_IDS.has(o.topic) ? [o.topic] : [],
  start(H, o) {
    const dk = obj(H.C.deck);
    const topic = (!o.topic || o.topic === 'mix' ? H.C.trivia.concat(arr(dk.mix)) : dk[o.topic] ? dk[o.topic] : H.C.trivia.filter(t => t.cat === o.topic)).filter(t => arr(t.w).length);
    let pool = topic.filter(t => o.lvl === 'M' || t.level === o.lvl);
    if (pool.length < 4) pool = topic.length >= 4 ? topic : H.C.trivia;
    const qs = shuffle(pool).slice(0, +o.n).map(t => {
      const opts = t.tf ? ['True', 'False'] : shuffle([t.a, ...t.w].slice(0, 4));
      const cat = H.C.categories.find(c => c.id === t.cat);
      return { q: t.q, opts, a: opts.indexOf(t.a), story: t.story, src: t.src, img: t.img, cal: t.cal, cat: cat ? cat.name : '', lvl: t.level };
    });
    H.S.g = { qs, i: 0, scores: {} };
    this.intro(H);
  },
  intro(H) { const g = H.S.g, q = g.qs[g.i]; H.phase('intro', { auto: 3, view: { n: g.i + 1, of: g.qs.length, cat: q.cat, lvl: q.lvl } }); },
  next(H) {
    const S = H.S, g = S.g, q = g.qs[g.i];
    if (S.phase === 'intro') return H.phase('ask', { dur: T.ask, expect: others(H), view: { n: g.i + 1, of: g.qs.length, q: q.q, opts: q.opts, img: q.cal ? '' : q.img, t0: H.now() } });
    if (S.phase === 'ask') {
      const t0 = S.view.t0, pickers = q.opts.map(() => []), gains = {};
      for (const [u, v] of Object.entries(H.inputs)) {
        if (!v || v.a == null || !pickers[v.a]) continue; pickers[v.a].push(u);
        if (v.a === q.a) { const p = speedPts(v.t, t0, T.ask); gains[u] = p; add(g, u, p); }
      }
      return H.phase('reveal', { auto: q.story ? 11 : 7, view: { ...S.view, right: q.a, pickers, gains, story: q.story, src: q.src, img: q.img, cal: q.cal } });
    }
    if (S.phase === 'reveal') {
      if (g.i + 1 >= g.qs.length) return H.finish();
      if ((g.i + 1) % 5 === 0) return H.phase('scores', { auto: 6, view: {} });
      g.i++; return this.intro(H);
    }
    if (S.phase === 'scores') { g.i++; return this.intro(H); }
  },
  tv(S, P) {
    const v = S.view;
    if (S.phase === 'intro') return `<div class="center">${kicker(`Question ${v.n} of ${v.of}`)}${big(v.cat || 'Trivia', 'huge')}${v.lvl ? `<p class="lvl">${LEVELS[v.lvl]}</p>` : ''}</div>`;
    if (S.phase === 'ask') return `<div class="askwrap"><div class="asktop">${kicker(`Question ${v.n} of ${v.of}`)}${sayBtn()}</div>${v.img ? `<img class="qimg" src="${esc(imgURL(v.img))}" alt="">` : ''}${big(v.q)}${optsTV(v.opts)}</div>`;
    if (S.phase === 'reveal') return `${kicker(`Question ${v.n} of ${v.of} · the answer`)}${big(v.q, 'small')}${optsTV(v.opts, { right: v.right, pickers: v.pickers, P })}${storyBox(v.story, v.src, v.img, v.cal, gainsList(v.gains, P, 18))}`;
    if (S.phase === 'scores') return rankTV(S.g.scores, P, 'Leaderboard');
  },
  phone(S, me, mine) {
    const v = S.view;
    if (S.phase === 'ask') return choicesPhone(v.opts, { mine, q: v.q });
    if (S.phase === 'reveal') { const pts = obj(v.gains)[me]; const picked = arr(v.pickers).findIndex(a => arr(a).includes(me)); return resultPhone(!!pts, pts, picked < 0 ? `No answer. It was ${v.opts[v.right]}.` : pts ? 'Faster right answers score more.' : `It was ${v.opts[v.right]}.`, picked < 0 ? 'Time’s up!' : ''); }
    if (S.phase === 'intro') return lookTV(`Question ${v.n} of ${v.of}`, v.cat ? `Category: ${v.cat}. Get ready!` : 'Get ready!');
    if (S.phase === 'scores') return lookTV('Leaderboard!', standingP(S.g && S.g.scores, me));
    return lookTV();
  }
};

// ---------- Doodle Dash (drawing game) ----------
const doodle = {
  id: 'doodle', name: 'Doodle Dash', color: '#7a4fc9',
  blurb: 'Everyone draws a secret silly prompt. Then write fake titles for each drawing and try to spot the real one.',
  settings: [{ k: 'show', label: 'Drawings to judge', opts: [[4, '4'], [6, '6'], [8, '8'], [99, 'All']], def: 6 }],
  check: (C, ps) => ps.length >= 3 ? '' : 'Needs at least 3 players.',
  start(H, o) {
    const ps = H.online().map(p => p.uid); let pr = shuffle(H.C.doodles);
    while (pr.length < ps.length) pr = pr.concat(shuffle(H.C.doodles));
    const prompts = Object.fromEntries(ps.map((u, i) => [u, pr[i]]));
    H.S.g = { prompts, show: +o.show, order: [], i: 0, scores: {}, drawKey: '' };
    H.phase('draw', { dur: T.draw, expect: ps, view: {} });
    H.S.g.drawKey = H.S.key;
  },
  titlePhase(H) { const g = H.S.g, artist = g.order[g.i]; H.phase('title', { dur: T.title, expect: others(H, artist), view: { artist, n: g.i + 1, of: g.order.length } }); },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'draw') {
      const done = Object.entries(H.inputs).filter(([, v]) => v && arr(v.s).length).map(([u]) => u);
      g.order = shuffle(done).slice(0, g.show); g.i = 0;
      if (!g.order.length) return H.finish();
      return this.titlePhase(H);
    }
    if (S.phase === 'title') {
      const artist = S.view.artist, real = g.prompts[artist], groups = {};
      for (const [u, v] of Object.entries(H.inputs)) {
        const t = String(obj(v).t || '').trim().slice(0, 60); if (!t || u === artist || norm(t) === norm(real)) continue;
        (groups[norm(t)] = groups[norm(t)] || { t, by: [] }).by.push(u);
      }
      const choices = shuffle([{ t: real, real: 1, by: [artist] }, ...shuffle(Object.values(groups)).slice(0, 8)]);
      return H.phase('vote', { dur: T.vote, expect: others(H, artist), view: { ...S.view, choices } });
    }
    if (S.phase === 'vote') {
      const artist = S.view.artist, ch = S.view.choices, gains = {}, votes = {};
      for (const [u, v] of Object.entries(H.inputs)) {
        const c = ch[obj(v).a]; if (!c) continue; votes[u] = obj(v).a;
        if (c.real) { add(g, u, 1000); gains[u] = (gains[u] || 0) + 1000; add(g, artist, 500); gains[artist] = (gains[artist] || 0) + 500; }
        else for (const b of arr(c.by)) if (b !== u) { add(g, b, 500); gains[b] = (gains[b] || 0) + 500; }
      }
      return H.phase('reveal', { auto: 11, view: { ...S.view, votes, gains } });
    }
    if (S.phase === 'reveal') { g.i++; return g.i >= g.order.length ? H.finish() : this.titlePhase(H); }
  },
  tv(S, P) {
    const v = S.view;
    if (S.phase === 'draw') return `<div class="center">${kicker('Doodle Dash')}${big('Everyone is drawing!', 'huge')}<p class="sub">Look at your phone for your secret prompt. Don't say it out loud.</p></div>`;
    const art = `<canvas class="art" width="900" height="900" data-art="${esc(v.artist)}"></canvas>`;
    if (S.phase === 'title') return `<div class="artrow">${art}<div>${kicker(`Drawing ${v.n} of ${v.of}`)}${big('What is this a drawing of?')}<p class="sub">Write a title on your phone that could fool everyone. ${esc(nameOf(P, v.artist))}, keep a straight face.</p></div></div>`;
    if (S.phase === 'vote') return `<div class="artrow">${art}<div>${kicker('Which is the real title?')}<ol class="choices${v.choices.length > 6 ? ' many' : ''}">${v.choices.map((c, i) => `<li style="--ac:${ANS[i % 10].c}"><b>${ANS[i % 10].k}</b>${esc(c.t)}</li>`).join('')}</ol></div></div>`;
    if (S.phase === 'reveal') {
      const vc = i => Object.values(obj(v.votes)).filter(x => x === i).length;
      return `<div class="artrow">${art}<div>${kicker(`${nameOf(P, v.artist)} drew…`)}<ol class="choices rev${v.choices.length > 6 ? ' many' : ''}">${v.choices.map((c, i) => `<li class="${c.real ? 'real' : ''}" style="--ac:${ANS[i % 10].c}"><b>${vc(i)}</b><span>${esc(c.t)}<small>${c.real ? 'The real prompt' : 'Fib by ' + arr(c.by).map(u => esc(nameOf(P, u))).join(' & ')}</small></span></li>`).join('')}</ol>${gainsList(v.gains, P, 8)}</div></div>`;
    }
  },
  phone(S, me, mine, P) {
    const v = S.view, g = S.g;
    if (S.phase === 'draw') {
      if (!g.prompts[me]) return wait('Drawings are underway', 'You’ll join the next game', 'pencil');
      if (mine) return wait('Nice work!', 'Waiting for the other artists…', 'check');
      return `<div class="drawbox"><p class="prompt"><small>Your secret prompt · shh!</small><b>${esc(g.prompts[me])}</b></p><canvas id="pad" width="1000" height="1000" aria-label="Drawing pad"></canvas><div class="dtools"><div class="inks" id="inks"></div><div class="dline"><div class="pens" id="pens"></div><button type="button" class="ghost dbtn" id="undo">Undo</button><button type="button" class="ghost dbtn" id="clear">Clear</button></div></div><button type="button" class="go big" id="done">I'm done</button></div>`;
    }
    if (S.phase === 'title') {
      if (v.artist === me) return wait('That’s your drawing!', 'Keep a straight face while everyone writes titles.', 'star');
      if (mine) return wait('Got it!', 'Waiting for the others…', 'check');
      return formPhone('title', [{ id: 't', name: 't', max: 60, kick: 'Look at the drawing on the TV', label: 'What is this a drawing of?', ph: 'A title that could fool everyone' }], 'Send my title');
    }
    if (S.phase === 'vote') {
      if (v.artist === me) return wait('Your drawing is up!', 'Everyone is voting on the real title.', 'star');
      const own = v.choices.map((c, i) => arr(c.by).includes(me) ? i : -1).filter(i => i >= 0);
      return choicesPhone(v.choices.map(c => c.t), { mine, own, q: 'Which one is the real title?', kick: 'Find the truth' });
    }
    if (S.phase === 'reveal') {
      const p = obj(v.gains)[me], ch = arr(v.choices), real = ch.findIndex(c => c.real), my = obj(v.votes)[me];
      if (v.artist === me) return p ? resultPhone(true, p, 'People spotted your real prompt.', 'Nice drawing!') : lookTV('Nobody guessed it!', 'See the votes on the TV.');
      if (p) return resultPhone(true, p, my === real ? (p > 1000 ? 'You found the real title, and your fib fooled people!' : 'You found the real title!') : 'Your title fooled people!', my === real ? 'Nice!' : 'Gotcha!');
      if (my != null && ch[real]) return resultPhone(false, 0, `The real title was “${ch[real].t}”.`, 'Fooled you!');
      return lookTV();
    }
    return lookTV();
  },
  validate(S, me, f) { if (S.phase === 'title' && norm(f.t) === norm(S.g.prompts[S.view.artist])) return 'Too close to the real title! Write a fib.'; return ''; }
};

// ---------- Guess My Doodle (one person draws live on their phone, everyone else guesses) ----------
const SK_WORDS = {
  easy: ['cat', 'dog', 'fish', 'bird', 'sun', 'moon', 'star', 'tree', 'house', 'car', 'boat', 'ball', 'apple', 'banana', 'pizza', 'cake', 'ice cream', 'hat', 'shoe', 'sock', 'bed', 'chair', 'book', 'cup', 'flower', 'snowman', 'rainbow', 'cloud', 'heart', 'smile', 'egg', 'snake', 'turtle', 'pig', 'cow', 'duck', 'frog', 'bee', 'spider', 'butterfly', 'kite', 'balloon', 'robot', 'rocket', 'train', 'bike', 'door', 'key', 'clock', 'phone', 'tv', 'lamp', 'tooth', 'eye', 'hand', 'foot', 'nose', 'ear', 'crown', 'castle', 'bridge', 'mountain', 'beach', 'umbrella', 'glasses', 'candle', 'present', 'cookie', 'donut', 'carrot', 'grapes', 'lemon', 'bone', 'worm', 'owl', 'whale', 'shark', 'lion', 'bear', 'mouse', 'bunny', 'horse', 'elephant', 'giraffe', 'monkey', 'penguin', 'snail', 'ladder', 'tent', 'fire', 'leaf', 'pumpkin', 'ghost', 'dragon', 'unicorn', 'cupcake', 'sandwich', 'hot dog', 'pencil', 'drum'],
  medium: ['snow globe', 'roller coaster', 'lighthouse', 'volcano', 'treasure map', 'astronaut', 'mermaid', 'pirate ship', 'haunted house', 'fireworks', 'waterfall', 'campfire', 'tornado', 'skateboard', 'scarecrow', 'jack o lantern', 'gingerbread man', 'reindeer', 'sleigh', 'christmas tree', 'stocking', 'igloo', 'penguin slide', 'birthday party', 'bubble bath', 'toothbrush', 'vacuum', 'microwave', 'traffic light', 'school bus', 'fire truck', 'helicopter', 'submarine', 'hot air balloon', 'parachute', 'trampoline', 'swing set', 'sandcastle', 'surfboard', 'fishing pole', 'magnet', 'magic wand', 'wizard hat', 'dinosaur', 'octopus', 'jellyfish', 'flamingo', 'peacock', 'kangaroo', 'hedgehog', 'caterpillar', 'spider web', 'beehive', 'bird nest', 'cactus', 'palm tree', 'mushroom', 'sunflower', 'popcorn', 'spaghetti', 'pancakes', 'milkshake', 'lemonade', 'taco', 'cheeseburger', 'watermelon', 'pineapple', 'superhero', 'knight', 'king', 'princess', 'ninja', 'cowboy', 'clown', 'chef', 'doctor', 'teacher', 'soccer', 'basketball', 'bowling', 'baseball bat', 'tennis', 'karate', 'guitar', 'piano', 'trumpet', 'headphones', 'camera', 'computer', 'video game', 'map', 'compass', 'backpack', 'sleeping bag', 'alarm clock', 'teddy bear', 'piggy bank', 'treasure chest', 'mailbox', 'sneeze']
};
let SK = { round: -1, s: [], feed: [] };
const skFresh = g => { if (SK.round !== g.round) SK = { round: g.round, s: [], feed: [] }; };
const skGuessers = (H, g) => H.online().map(p => p.uid).filter(u => u !== g.drawer);
const skHint = (g, frac) => { const w = String(g.word || ''); const n = w.replace(/[^a-z]/gi, '').length; const show = n < 4 ? 0 : frac > .75 ? 2 : frac > .5 ? 1 : 0; const keep = new Set(arr(g.hint).slice(0, show)); return [...w].map((c, i) => c === ' ' ? '<i class="sp"></i>' : `<b>${keep.has(i) ? esc(c.toUpperCase()) : ''}</b>`).join(''); };
const skMatch = (t, w) => { const a = norm(t), b = norm(w); if (!a) return false; return a === b || a === b + 's' || a === b + 'es' || a.replace(/ /g, '') === b.replace(/ /g, '') || near(a, b); };
function skPaint() {
  const cv = document.querySelector('canvas[data-sk]'); if (cv) drawStrokes(cv, SK.s);
  const f = document.querySelector('#skfeed'); if (f) f.innerHTML = SK.feed.slice(0, 7).map(x => `<li class="${x.ok ? 'ok' : x.close ? 'close' : ''}">${esc(x.t)}</li>`).join('');
}
function skAward(H, u, how) {
  const g = H.S.g, S = H.S; if (u === g.drawer || obj(g.got)[u]) return false;
  const left = Math.max(0, Math.min(1, (S.deadline - H.now()) / (S.dur * 1000)));
  const pts = 200 + Math.round(800 * left / 10) * 10;
  g.got = { ...obj(g.got), [u]: pts }; add(g, u, pts); add(g, g.drawer, 200);
  g.gains = obj(g.gains); g.gains[u] = (g.gains[u] || 0) + pts; g.gains[g.drawer] = (g.gains[g.drawer] || 0) + 200;
  SK.feed.unshift({ t: `${nameOf(H.P, u)} got it${how ? ' (out loud)' : ''}!`, ok: 1 });
  if (skGuessers(H, g).every(x => obj(g.got)[x])) sketch.reveal(H);
  return true;
}
const SKART = () => window.SKETCH_ART || {};
const skCut = (strokes, k) => { const out = []; let left = k; for (const a of arr(strokes)) { if (left <= 0) break; const n = (a.length - 2) / 2; if (n <= left) { out.push(a); left -= n; } else { out.push(a.slice(0, 2 + Math.max(1, left) * 2)); left = 0; } } return out; };
const sketch = {
  id: 'sketch', name: 'Guess My Doodle', color: '#e0702b', live: true, livePhase: 'draw',
  blurb: 'One person draws a secret word on their phone while everyone else races to guess it. Works with just 2 people.',
  settings: [{ k: 'words', label: 'Words', opts: [['easy', 'Easy'], ['medium', 'Harder'], ['mix', 'Mix']], def: 'easy' }, { k: 'turns', label: 'Turns', opts: [[1, '1'], [2, '2'], [3, '3']], def: 2 }],
  check: (C, ps) => ps.length >= 1 ? '' : 'Needs at least 2 players.',
  start(H, o) {
    const people = H.online().map(p => p.uid); // robots take drawing turns too (they draw ready-made doodles)
    let order = []; for (let k = 0; k < (+o.turns || 2); k++) order = order.concat(shuffle(people));
    const list = o.words === 'medium' ? SK_WORDS.medium : o.words === 'mix' ? SK_WORDS.easy.concat(SK_WORDS.medium) : SK_WORDS.easy;
    H.S.g = { order, i: 0, round: 0, scores: {}, words: shuffle(list).slice(0, order.length * 3 + 3), art: shuffle(Object.keys(SKART())), secs: +o.secs || 80 };
    this.pickPhase(H);
  },
  pickPhase(H) {
    const g = H.S.g; g.drawer = g.order[g.i]; g.word = ''; g.got = {}; g.gains = {};
    const bot = obj(H.P[g.drawer]).bot && arr(g.art).length;
    const opts = bot ? [g.art[(g.i * 3) % g.art.length], g.art[(g.i * 3 + 1) % g.art.length], g.art[(g.i * 3 + 2) % g.art.length]] : g.words.slice(g.i * 3, g.i * 3 + 3);
    H.phase('pick', { dur: 20, expect: [g.drawer], view: { drawer: g.drawer, opts, n: g.i + 1, of: g.order.length } });
  },
  reveal(H) { const g = H.S.g; H.phase('reveal', { auto: 8, view: { drawer: g.drawer, word: g.word, gains: obj(g.gains), n: g.i + 1, of: g.order.length } }); },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'pick') {
      const a = obj(H.inputs[g.drawer]).a, opts = arr(S.view.opts);
      g.word = opts[a] || opts[0] || pick(SK_WORDS.easy); g.round++;
      g.hint = shuffle([...g.word].map((c, i) => c === ' ' ? -1 : i).filter(i => i >= 0));
      return H.phase('draw', { dur: g.secs, view: { drawer: g.drawer, n: g.i + 1, of: g.order.length } });
    }
    if (S.phase === 'draw') return this.reveal(H);
    if (S.phase === 'reveal') { g.i++; return g.i >= g.order.length ? H.finish() : this.pickPhase(H); }
  },
  onInput(H, u, v) {
    const g = H.S.g; skFresh(g);
    if (v.op === 'ink' && u === g.drawer) { SK.s = arr(v.s); skPaint(); return false; }
    if (v.op === 'gave' && u === g.drawer) return skAward(H, v.u, true);
    if (v.op === 'guess' && u !== g.drawer && !obj(g.got)[u]) {
      const t = String(v.t || '').trim().slice(0, 40); if (!t) return false;
      if (skMatch(t, g.word)) return skAward(H, u);
      const close = lev(norm(t), norm(g.word)) <= 2 && norm(g.word).length >= 5;
      SK.feed.unshift(close ? { t: `${nameOf(H.P, u)} is close!`, close: 1 } : { t: `${nameOf(H.P, u)}: ${t}` }); SK.feed = SK.feed.slice(0, 12);
      skPaint(); return false;
    }
    return false;
  },
  onTick(H) {
    const S = H.S, g = S.g; if (S.game !== 'sketch' || S.phase !== 'draw') return false;
    if (obj(H.P[g.drawer]).bot) { // a robot draws its ready-made doodle a bit at a time over the first 60% of the time
      skFresh(g); const art = arr(SKART()[g.word]), total = art.reduce((t, a) => t + (a.length - 2) / 2, 0);
      const f = 1 - Math.max(0, (S.deadline - H.now()) / (S.dur * 1000)), k = Math.ceil(total * Math.min(1, f / .6));
      if (SK.k !== k) { SK.k = k; SK.s = skCut(art, k); skPaint(); }
    }
    const el = document.querySelector('#skword'); if (!el) return false;
    const frac = 1 - Math.max(0, (S.deadline - H.now()) / (S.dur * 1000)), h = skHint(g, frac);
    if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
    return false;
  },
  tv(S, P) {
    const v = S.view, g = S.g; skFresh(g);
    const who = nameOf(P, v.drawer);
    if (S.phase === 'pick') return `<div class="center">${kicker(`Turn ${v.n} of ${v.of}`)}<div class="skwho">${avatar(P[v.drawer], 'lg')}</div>${big(`${who} is picking something to draw…`)}<p class="sub">Everyone else: get ready to guess! Type your guesses on your phone, or shout them out.</p></div>`;
    setTimeout(skPaint);
    const art = `<canvas class="art skart" width="900" height="900" data-sk="1"></canvas>`;
    const got = Object.keys(obj(g.got));
    if (S.phase === 'draw') return `<div class="artrow skrow">${art}<div class="skside">${kicker(`${who} is drawing`)}<div class="skword" id="skword">${skHint(g, 0)}</div><p class="sub">${String(g.word).length} letters${g.word.includes(' ') ? ', more than one word' : ''}. Guess on your phone!</p>${got.length ? `<p class="skgot">${got.map(u => avatar(P[u], 'sm')).join('')}<span>got it!</span></p>` : ''}<ul class="skfeed" id="skfeed"></ul></div></div>`;
    if (S.phase === 'reveal') return `<div class="artrow skrow">${art}<div class="skside">${kicker(`${who} drew…`)}${big(String(v.word).toUpperCase(), 'skans')}${gainsList(v.gains, P, 8)}</div></div>`;
    return '';
  },
  loc: { key: '', strokes: [], ink: 0, pen: 1, tries: [], draft: '' },
  phone(S, me, mine, P = {}) {
    const v = S.view, g = S.g, L = this.loc, drawer = v.drawer === me;
    if (L.key !== S.key) { L.key = S.key; L.strokes = []; L.tries = []; L.draft = ''; }
    if (S.phase === 'pick') {
      if (drawer) return choicesPhone(arr(v.opts), { mine, q: 'Pick a word to draw. Keep it secret!', kick: 'Your turn to draw' });
      return waitWho(P[v.drawer], `${nameOf(P, v.drawer)} is picking a word`, 'Get ready to guess!');
    }
    if (S.phase === 'draw') {
      if (drawer) {
        const left = Object.keys(P).filter(u => u !== g.drawer && P[u] && P[u].online !== false && !P[u].bot && !obj(g.got)[u]);
        return `<div class="drawbox skdraw"><p class="prompt"><small>Draw this · no letters or numbers!</small><b>${esc(g.word)}</b></p><canvas id="skpad" width="1000" height="1000" aria-label="Drawing pad"></canvas><div class="dtools"><div class="inks" id="skinks">${INK.map((c, i) => `<button type="button" class="ink${i === L.ink ? ' on' : ''}" data-ink="${i}" style="--ic:${c}" aria-label="${['Black', 'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Brown', 'Eraser'][i]}"></button>`).join('')}</div><div class="dline"><div class="pens">${PEN.map((w, i) => `<button type="button" class="pen${i === L.pen ? ' on' : ''}" data-pen="${i}" style="--ic:${INK[L.ink]}" aria-label="${['Thin', 'Medium', 'Thick'][i]} brush"><i style="--d:${[6, 11, 18][i]}px"></i></button>`).join('')}</div><button type="button" class="ghost dbtn" id="skundo">Undo</button><button type="button" class="ghost dbtn" id="skclear">Clear</button></div></div>${left.length ? `<div class="skloud"><p>Someone said it out loud? Tap who:</p><div>${left.map(u => `<button type="button" class="ghost" data-skgave="${esc(u)}">${avatar(P[u], 'sm')}${esc(nameOf(P, u))}</button>`).join('')}</div></div>` : ''}</div>`;
      }
      if (obj(g.got)[me]) return resultPhone(true, g.got[me], 'Watch the others guess on the TV.', 'You got it!');
      return `<div class="skguess"><div class="qcard"><p class="qk">${esc(nameOf(P, v.drawer))} is drawing on the TV</p><p class="pq">What is it?</p></div><form class="pform" id="skform"><div class="fcard"><label for="skg">Your guess</label><input id="skg" maxlength="40" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="send" placeholder="Type a guess"></div><button type="submit" class="go big">Guess!</button></form><ul class="sktries" id="sktries">${L.tries.map(t => `<li class="${t.c ? 'close' : ''}">${esc(t.t)}<small>${t.c ? 'So close!' : 'Not it'}</small></li>`).join('')}</ul></div>`;
    }
    if (S.phase === 'reveal') {
      const p = obj(v.gains)[me];
      if (drawer) return p ? resultPhone(true, p, `Your drawing of “${v.word}” was guessed!`, 'Great drawing!') : resultPhone(false, 0, `Nobody guessed “${v.word}” this time.`, 'So close!');
      return p ? resultPhone(true, p, `It was “${v.word}”.`, 'You got it!') : resultPhone(false, 0, `It was “${v.word}”.`, 'Time’s up!');
    }
    return lookTV();
  },
  bindPhone({ root, S, me, send }) {
    const L = this.loc, g = S.g;
    if (S.phase !== 'draw') return;
    const cv = root.querySelector('#skpad');
    if (cv) {
      drawStrokes(cv, L.strokes);
      let cur = null, last = 0, timer = 0;
      const push = () => { clearTimeout(timer); timer = 0; last = Date.now(); send({ op: 'ink', s: L.strokes }); };
      const soon = () => { if (Date.now() - last > 450) push(); else if (!timer) timer = setTimeout(push, 450); };
      const pt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 1000), Math.round((e.clientY - r.top) / r.height * 1000)]; };
      cv.onpointerdown = e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); cur = [L.ink, L.pen, x, y]; L.strokes.push(cur); drawStrokes(cv, L.strokes); soon(); };
      cv.onpointermove = e => { if (!cur) return; const [x, y] = pt(e), lx = cur[cur.length - 2], ly = cur[cur.length - 1]; if (Math.abs(x - lx) + Math.abs(y - ly) < 5 || cur.length > 3000) return; cur.push(x, y); drawStrokes(cv, L.strokes); soon(); };
      cv.onpointerup = cv.onpointercancel = () => { if (cur) { cur = null; push(); } };
      root.querySelector('#skundo').onclick = () => { L.strokes.pop(); drawStrokes(cv, L.strokes); push(); };
      root.querySelector('#skclear').onclick = () => { L.strokes = []; drawStrokes(cv, L.strokes); push(); };
      root.querySelector('#skinks').onclick = e => { const b = e.target.closest('[data-ink]'); if (!b) return; L.ink = +b.dataset.ink; root.querySelectorAll('.ink').forEach(x => x.classList.toggle('on', x === b)); root.querySelectorAll('.pen').forEach(p => p.style.setProperty('--ic', INK[L.ink])); };
      root.querySelector('.pens').onclick = e => { const b = e.target.closest('[data-pen]'); if (!b) return; L.pen = +b.dataset.pen; root.querySelectorAll('.pen').forEach(x => x.classList.toggle('on', x === b)); };
      root.querySelectorAll('[data-skgave]').forEach(b => { b.onclick = () => { b.disabled = true; send({ op: 'gave', u: b.dataset.skgave }); }; });
      return;
    }
    const f = root.querySelector('#skform'); if (!f) return;
    const inp = f.querySelector('#skg'), list = root.querySelector('#sktries');
    inp.value = L.draft || ''; inp.oninput = () => { L.draft = inp.value; };
    if (L.focus) inp.focus({ preventScroll: true });
    inp.onfocus = () => { L.focus = 1; }; inp.onblur = () => { L.focus = 0; };
    f.onsubmit = e => {
      e.preventDefault(); const t = inp.value.trim(); if (!t) return;
      send({ op: 'guess', t }); inp.value = ''; L.draft = '';
      if (skMatch(t, g.word)) { f.querySelector('button').textContent = 'Checking…'; return; }
      const c = lev(norm(t), norm(g.word)) <= 2 && norm(g.word).length >= 5;
      L.tries.unshift({ t, c }); L.tries = L.tries.slice(0, 6);
      list.innerHTML = L.tries.map(x => `<li class="${x.c ? 'close' : ''}">${esc(x.t)}<small>${x.c ? 'So close!' : 'Not it'}</small></li>`).join('');
      inp.focus({ preventScroll: true });
    };
  }
};

// ---------- Guess the Symbol (what does this symbol stand for?) ----------
const GS = () => window.GUESS_SYMBOLS || { TOPICS: [], FONTS: {} };
if (typeof document !== 'undefined' && !document.getElementById('gsfont')) { const l = document.createElement('link'); l.id = 'gsfont'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Noto+Music&family=Noto+Sans+Math&family=Noto+Sans+Symbols&family=Noto+Sans+Symbols+2&display=swap'; document.head.appendChild(l); }
const GS_LEVELS = { easy: [4, 'Easy: 4 choices'], hard: [6, 'Harder: 6 choices'], expert: [8, 'Expert: 8 look-alikes'] };
function gsDecoys(item, pool, n, expert) {
  const first = s => norm(s).charAt(0), sym = String(item[0]).toLowerCase().charAt(0);
  let c = shuffle(pool.filter(x => x[1] !== item[1]));
  if (expert) c.sort((a, b) => ((first(b[1]) === first(item[1])) + (first(b[1]) === sym)) - ((first(a[1]) === first(item[1])) + (first(a[1]) === sym)));
  return [...new Set(c.map(x => x[1]))].slice(0, n - 1);
}
const symbol = {
  id: 'symbol', name: 'Guess the Symbol', color: '#2b8ad1',
  blurb: 'A symbol pops up on the TV: a flag, a sign, a music mark, a chemical element… Tap what it stands for. Faster right answers score more.',
  settings: [{ k: 'topic', label: 'Topics', title: 'Tonight’s topics', multi: () => GS().TOPICS.map(t => [t.id, t.name, t.em, t.items.length]) },
    { k: 'n', label: 'Questions', opts: [[10, '10'], [15, '15'], [20, '20']], def: 10 }, { k: 'lvl', label: 'Level', opts: [['easy', 'Easy'], ['hard', 'Harder'], ['expert', 'Expert']], def: 'hard' }],
  check: () => GS().TOPICS.length ? '' : 'The symbols are still loading.',
  start(H, o) {
    const want = String(o.topic || 'mix').split(','), pick = GS().TOPICS.filter(t => want.includes(t.id)), tops = pick.length ? pick : GS().TOPICS, lv = GS_LEVELS[o.lvl] ? o.lvl : 'hard';
    let all = []; for (const t of tops) for (const it of t.items) all.push([t, it]);
    const qs = shuffle(all).slice(0, +o.n || 10).map(([t, it]) => { const opts = shuffle([it[1], ...gsDecoys(it, t.items, GS_LEVELS[lv][0], lv === 'expert')]); return { s: it[0], f: t.f, top: t.name, opts, a: opts.indexOf(it[1]), fact: it[2] || '' }; });
    H.S.g = { qs, i: 0, scores: {}, lvl: lv };
    this.ask(H);
  },
  ask(H) { const g = H.S.g, q = g.qs[g.i]; H.phase('ask', { dur: 20, expect: others(H), view: { n: g.i + 1, of: g.qs.length, s: q.s, f: q.f, top: q.top, opts: q.opts, t0: H.now() } }); },
  next(H) {
    const S = H.S, g = S.g, q = g.qs[g.i];
    if (S.phase === 'ask') {
      const pickers = q.opts.map(() => []), gains = {};
      for (const [u, v] of Object.entries(H.inputs)) { if (!v || v.a == null || !pickers[v.a]) continue; pickers[v.a].push(u); if (v.a === q.a) { const p = speedPts(v.t, S.view.t0, 20); gains[u] = p; add(g, u, p); } }
      return H.phase('reveal', { auto: q.fact ? 8 : 6, view: { ...S.view, right: q.a, pickers, gains, fact: q.fact } });
    }
    if (S.phase === 'reveal') {
      if (g.i + 1 >= g.qs.length) return H.finish();
      if ((g.i + 1) % 5 === 0) return H.phase('scores', { auto: 6, view: {} });
      g.i++; return this.ask(H);
    }
    if (S.phase === 'scores') { g.i++; return this.ask(H); }
  },
  tv(S, P) {
    const v = S.view, sym = `<div class="gssym" style="font-family:${GS().FONTS[v.f] || 'inherit'}">${esc(v.s)}</div>`;
    if (S.phase === 'ask') return `<div class="gsrow">${sym}<div class="gsside">${kicker(`Symbol ${v.n} of ${v.of} · ${v.top}`)}${big('What does this symbol stand for?', 'small')}${optsTV(v.opts)}</div></div>`;
    if (S.phase === 'reveal') return `<div class="gsrow">${sym}<div class="gsside">${kicker(`Symbol ${v.n} of ${v.of} · the answer`)}${big(v.opts[v.right], 'gsans')}${v.fact ? `<p class="sub gsfact">${esc(v.fact)}</p>` : ''}${optsTV(v.opts, { right: v.right, pickers: v.pickers, P })}${gainsList(v.gains, P, 10)}</div></div>`;
    if (S.phase === 'scores') return rankTV(S.g.scores, P, 'Leaderboard');
  },
  phone(S, me, mine) {
    const v = S.view;
    if (S.phase === 'ask') return choicesPhone(v.opts, { mine, qhtml: `<span class="gsph" style="font-family:${GS().FONTS[v.f] || 'inherit'}">${esc(v.s)}</span>`, kick: 'What does it stand for?' });
    if (S.phase === 'reveal') { const pts = obj(v.gains)[me]; const picked = arr(v.pickers).findIndex(a => arr(a).includes(me)); return resultPhone(!!pts, pts, picked < 0 ? `No answer. It was ${v.opts[v.right]}.` : pts ? (v.fact || 'Faster right answers score more.') : `It was ${v.opts[v.right]}.`, picked < 0 ? 'Time’s up!' : ''); }
    if (S.phase === 'scores') return lookTV('Leaderboard!', standingP(S.g && S.g.scores, me));
    return lookTV();
  }
};

// ---------- Fake Out (write a fake answer, find the real one) ----------
const fibs = {
  id: 'fibs', name: 'Fake Out', color: '#3a6fc4',
  blurb: 'A strange-but-true fact with a missing word. Type a fake word that could fit to fool everyone, then find the real one.',
  settings: [{ k: 'pack', label: 'Topic', opts: [['weird', 'Weird but true'], ['animals', 'Animal facts'], ['food', 'Food facts'], ['history', 'History oddities'], ['money', 'Money facts']], def: 'weird' }, { k: 'n', label: 'Rounds', opts: [[4, '4'], [6, '6'], [8, '8']], def: 6 }],
  check: (C, ps) => ps.length < 2 ? 'Needs at least 2 players.' : '',
  decks: o => DECK_IDS.has(o.pack) ? [o.pack] : [],
  start(H, o) {
    const deck = obj(H.C.deck)[o.pack];
    const pool = deck ? deck.filter(t => t.fo && !t.tf && String(t.a).length <= 28).map(t => ({ prompt: t.q, a: t.a })) : obj(H.C.fibs)[o.pack] || obj(H.C.fibs).weird || [];
    H.S.g = { rounds: shuffle(pool).slice(0, +o.n).map(r => ({ prompt: r.prompt, a: r.a, story: r.s || '' })), i: 0, scores: {} }; this.write(H); },
  write(H) { const g = H.S.g, r = g.rounds[g.i]; H.phase('write', { dur: T.write, expect: others(H), view: { prompt: r.prompt, n: g.i + 1, of: g.rounds.length } }); },
  next(H) {
    const S = H.S, g = S.g, r = g.rounds[g.i];
    if (S.phase === 'write') {
      const groups = {};
      for (const [u, v] of Object.entries(H.inputs)) { const t = String(obj(v).t || '').trim().slice(0, 50); if (!t || norm(t) === norm(r.a)) continue; (groups[norm(t)] = groups[norm(t)] || { t, by: [] }).by.push(u); }
      const choices = shuffle([{ t: r.a, real: 1, by: [] }, ...shuffle(Object.values(groups)).slice(0, 8)]);
      return H.phase('vote', { dur: T.vote, expect: others(H), view: { ...S.view, choices } });
    }
    if (S.phase === 'vote') {
      const ch = S.view.choices, gains = {}, votes = {};
      for (const [u, v] of Object.entries(H.inputs)) {
        const c = ch[obj(v).a]; if (!c) continue; votes[u] = obj(v).a;
        if (c.real) { add(g, u, 1000); gains[u] = (gains[u] || 0) + 1000; } else for (const b of arr(c.by)) if (b !== u) { add(g, b, 500); gains[b] = (gains[b] || 0) + 500; }
      }
      return H.phase('reveal', { auto: r.story ? 12 : 9, view: { ...S.view, votes, gains, story: r.story } });
    }
    if (S.phase === 'reveal') { g.i++; return g.i >= g.rounds.length ? H.finish() : this.write(H); }
  },
  tv(S, P) {
    const v = S.view, p = esc(v.prompt).replace(/_{2,}/g, '<span class="blank">______</span>');
    if (S.phase === 'write') return `${kicker(`Fake Out · ${v.n} of ${v.of}`)}<h2 class="qbig">${p}</h2><p class="sub">This is a true fact with a word missing. On your phone, type a <b>fake</b> word that could fit. Fool everyone, then find the real one!</p>`;
    if (S.phase === 'vote') return `${kicker('Find the truth!')}<h2 class="qbig small">${p}</h2><ol class="choices wide${v.choices.length > 6 ? ' many' : ''}">${v.choices.map((c, i) => `<li style="--ac:${ANS[i % 10].c}"><b>${ANS[i % 10].k}</b>${esc(c.t)}</li>`).join('')}</ol>`;
    if (S.phase === 'reveal') {
      const vc = i => Object.values(obj(v.votes)).filter(x => x === i).length;
      return `${kicker(`Fake Out · ${v.n} of ${v.of} · the real answer`)}<h2 class="qbig small">${p}</h2><ol class="choices wide rev${v.choices.length > 6 ? ' many' : ''}">${v.choices.map((c, i) => `<li class="${c.real ? 'real' : ''}" style="--ac:${ANS[i % 10].c}"><b>${vc(i)}</b><span>${esc(c.t)}<small>${c.real ? 'The truth' : 'Fib by ' + arr(c.by).map(u => esc(nameOf(P, u))).join(' & ')}</small></span></li>`).join('')}</ol>${storyBox(v.story, '', '', null)}`;
    }
  },
  phone(S, me, mine) {
    const v = S.view;
    if (S.phase === 'write') return mine ? wait('Fib locked in!', 'Waiting for everyone else…', 'check') : formPhone('fib', [{ id: 't', name: 't', max: 50, kick: 'Fill the blank with a FAKE answer', label: blanksP(v.prompt), ph: 'Make something up that sounds real' }], 'Send my fib');
    if (S.phase === 'vote') { const own = v.choices.map((c, i) => arr(c.by).includes(me) ? i : -1).filter(i => i >= 0); return choicesPhone(v.choices.map(c => c.t), { mine, own, q: v.prompt, qhtml: blanksP(v.prompt), kick: 'Which one is true?' }); }
    if (S.phase === 'reveal') {
      const p = obj(v.gains)[me], ch = arr(v.choices), real = ch.findIndex(c => c.real), my = obj(v.votes)[me];
      if (p) return resultPhone(true, p, my === real ? (p > 1000 ? 'You found the truth, and your fib fooled people!' : 'You found the truth!') : 'Your fib fooled people!', my === real ? 'Nice!' : 'Gotcha!');
      if (my != null && ch[real]) return resultPhone(false, 0, `The truth was “${ch[real].t}”.`, 'Fooled you!');
      return lookTV();
    }
    return lookTV();
  },
  validate(S, me, f) { const r = S.g.rounds[S.g.i]; if (S.phase === 'write' && norm(f.t) === norm(r.a)) return 'That’s the real answer! Write a fib instead.'; return ''; }
};

// ---------- Quip Off ----------
const quip = {
  id: 'quip', name: 'Quip Off', color: '#e5a50a',
  blurb: 'Two players answer the same funny prompt. Everyone else votes for the better answer.',
  settings: [],
  check: (C, ps) => ps.length >= 3 ? '' : 'Needs at least 3 players.',
  start(H) {
    const ps = shuffle(H.online().map(p => p.uid)), n = ps.length; let pr = shuffle(H.C.quips);
    while (pr.length < n) pr = pr.concat(shuffle(H.C.quips));
    H.S.g = { m: ps.map((u, k) => ({ p: pr[k], by: [ps[k], ps[(k + 1) % n]], ans: ['', ''] })), i: 0, scores: {} };
    H.phase('write', { dur: T.quipWrite, expect: ps, view: {} });
  },
  vote(H) { const g = H.S.g, m = g.m[g.i]; H.phase('vote', { dur: T.quipVote, expect: others(H, ...m.by), view: { n: g.i + 1, of: g.m.length, p: m.p, ans: m.ans, by: m.by } }); },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'write') {
      g.m.forEach((m, k) => { m.ans = m.by.map(u => String(obj(H.inputs[u])['q' + k] || '').trim().slice(0, 80)); });
      g.i = 0; return this.vote(H);
    }
    if (S.phase === 'vote') {
      const m = g.m[g.i], cnt = [0, 0], gains = {};
      for (const v of Object.values(H.inputs)) { const a = obj(v).a; if (a === 0 || a === 1) cnt[a]++; }
      const tot = cnt[0] + cnt[1];
      m.by.forEach((u, j) => { if (!tot || !m.ans[j]) return; let p = Math.round(1000 * cnt[j] / tot); if (cnt[j] === tot) p += 500; if (p) { add(g, u, p); gains[u] = p; } });
      return H.phase('reveal', { auto: 7, view: { ...S.view, cnt, gains } });
    }
    if (S.phase === 'reveal') { g.i++; return g.i >= g.m.length ? H.finish() : this.vote(H); }
  },
  tv(S, P) {
    const v = S.view;
    if (S.phase === 'write') return `<div class="center">${kicker('Quip Off')}${big('Answer your two prompts!', 'huge')}<p class="sub">Funny beats correct. Everyone else will vote.</p></div>`;
    const tot = v.cnt ? v.cnt[0] + v.cnt[1] : 0;
    const card = j => {
      const rev = S.phase === 'reveal', pct = rev && tot ? Math.round(100 * v.cnt[j] / tot) : 0;
      return `<div class="quipcard${rev && tot && v.cnt[j] === tot ? ' sweep' : ''}" style="--ac:${ANS[j].c}"><b>${ANS[j].k}</b><p>${esc(v.ans[j] || '(no answer)')}</p>${rev ? `<footer>${avatar(P[v.by[j]], 'sm')}${esc(nameOf(P, v.by[j]))}<em>${pct}%</em>${obj(v.gains)[v.by[j]] ? `<strong>+${v.gains[v.by[j]]}</strong>` : ''}</footer>` : ''}</div>`;
    };
    return `${kicker(`Matchup ${v.n} of ${v.of}${S.phase === 'reveal' && tot && (v.cnt[0] === tot || v.cnt[1] === tot) ? ' · Clean sweep!' : ''}`)}${big(v.p)}<div class="quiprow">${card(0)}<span class="vs" aria-hidden="true">vs</span>${card(1)}</div>`;
  },
  phone(S, me, mine) {
    const v = S.view, g = S.g;
    if (S.phase === 'write') {
      const mineK = g.m.map((m, k) => m.by.includes(me) ? k : -1).filter(k => k >= 0);
      if (!mineK.length) return wait('Prompts are underway', 'You’ll vote in a minute', 'pencil');
      if (mine) return wait('Answers in!', 'Waiting for everyone else…', 'check');
      return formPhone('quip', mineK.map((k, j) => ({ id: 'q' + k, name: 'q' + k, max: 80, kick: mineK.length > 1 ? `Prompt ${j + 1} of ${mineK.length}` : 'Your prompt', label: esc(g.m[k].p), ph: 'Make everyone laugh' })), mineK.length > 1 ? 'Send both' : 'Send');
    }
    if (S.phase === 'vote') return v.by.includes(me) ? wait('That’s your matchup!', 'Everyone else is voting.', 'laugh') : choicesPhone(v.ans.map(a => a || '(no answer)'), { mine, q: v.p, kick: 'Which answer is funnier?' });
    if (S.phase === 'reveal') {
      const p = obj(v.gains)[me], j = arr(v.by).indexOf(me), cnt = arr(v.cnt), tot = (cnt[0] || 0) + (cnt[1] || 0);
      if (j >= 0) { const pct = tot ? Math.round(100 * (cnt[j] || 0) / tot) : 0; return resultPhone(!!p, p, tot ? `${pct}% of the votes${cnt[j] === tot ? '. Clean sweep!' : '.'}` : 'Nobody voted this time.', p ? 'Ha!' : 'Tough crowd'); }
      return p ? resultPhone(true, p, '', 'Ha!') : lookTV('Who won the laugh?', 'The votes are on the TV.');
    }
    return lookTV();
  }
};

// ---------- Piles (take turns, cards) ----------
// The castle of 12 face-up piles is on the TV. Each phone holds that player's hand.
// Same color always fits; the other color must beat the pile's number (top card, +1 per same-color neighbor, -1 per other-color neighbor).
// 1 or 2 players: head to head (a computer joins a lone player). 3+: two teams that alternate seats; a computer evens out odd numbers.
const PR = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], PSUIT = '♠♥♦♣', PSN = ['spades', 'hearts', 'diamonds', 'clubs'];
const PRN = ['', 'Ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Jack', 'Queen', 'King'];
const pRed = c => c.s === 1 || c.s === 2;
const pPts = c => c.r === 1 ? 9 : c.r === 13 ? 4 : c.r === 12 ? 3 : c.r === 11 ? 2 : 1;
const pLabel = c => `${PRN[c.r]} of ${PSN[c.s]}`;
const pColor = r => r ? 'red' : 'black';
const PNB = Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4, o = []; if (r) o.push(i - 4); if (r < 2) o.push(i + 4); if (c) o.push(i - 1); if (c < 3) o.push(i + 1); return o; });
const pTop = (pl, i) => { const a = arr(pl[i]); return a[a.length - 1]; };
function pEff(pl, i) { const t = pTop(pl, i); let v = t.r; for (const j of PNB[i]) v += pRed(pTop(pl, j)) === pRed(t) ? 1 : -1; return v; }
const pFits = (pl, c, i) => pRed(c) === pRed(pTop(pl, i)) || c.r > pEff(pl, i);
const pLegal = (pl, hand) => { const o = []; hand.forEach((c, h) => { for (let i = 0; i < 12; i++) if (pFits(pl, c, i)) o.push({ h, i }); }); return o; };
const pCard = (c, cls = '') => c ? `<span class="pcd${pRed(c) ? ' r' : ''}${cls ? ' ' + cls : ''}" aria-label="${esc(pLabel(c))}"><b>${PR[c.r]}</b><i>${PSUIT[c.s]}</i></span>` : `<span class="pcd back${cls ? ' ' + cls : ''}" aria-hidden="true"></span>`;
function pTeamScore(g, t) {
  const tred = arr(g.tred).length === 2 ? g.tred : [null, null]; if (tred[t] == null || tred[t] === -1) return 0;
  const mine = !!tred[t]; let s = 0;
  for (let i = 0; i < 12; i++) if (pRed(pTop(g.piles, i)) === mine) for (const c of arr(g.piles[i])) if (pRed(c) !== mine) s += pPts(c);
  for (const c of arr(arr(g.caught)[t])) if (pRed(c) !== mine) s += pPts(c);
  return s;
}
// the computer: how good the castle looks for team t
function pEval(t, pl, caught, tred) {
  let s = 0;
  for (let i = 0; i < 12; i++) {
    const tp = pTop(pl, i), pr = pRed(tp); let pv = 0;
    for (const c of arr(pl[i])) if (pRed(c) !== pr) pv += pPts(c);
    const v = pEff(pl, i), safe = .45 + .55 * Math.max(0, Math.min(14, v)) / 14;
    const owner = tred[t] == null || tred[t] === -1 ? null : pr === !!tred[t] ? t : 1 - t;
    if (owner === t) s += pv * safe + .15 * v; else if (owner === 1 - t) s -= pv * safe + .15 * v;
  }
  for (const u of [0, 1]) { if (tred[u] == null || tred[u] === -1) continue; let cv = 0; for (const c of arr(caught[u])) if (pRed(c) !== !!tred[u]) cv += pPts(c); s += u === t ? cv : -cv; }
  return s;
}
function pCpu(g, seat) {
  const t = seat % 2, hand = g.hands[seat], L = pLegal(g.piles, hand);
  if (!L.length) return null;
  let best = null, bs = -Infinity;
  for (const m of L) {
    const pl = g.piles.map(x => arr(x).slice()), tred = g.tred.slice(), c = hand[m.h]; pl[m.i].push(c);
    if (tred[0] === -1) { tred[t] = pRed(c) ? 1 : 0; tred[1 - t] = pRed(c) ? 0 : 1; }
    const v = pEval(t, pl, g.caught, tred) + Math.random() * 1.2;
    if (v > bs) { bs = v; best = m; }
  }
  return best;
}
const piles = {
  id: 'piles', name: 'Piles', color: '#1d8a86',
  blurb: 'A card game. Build on a castle of 12 piles on the TV, playing from the hand on your phone. Same color always fits; a higher card of the other color takes the pile over.',
  settings: [],
  check: () => '',
  fix(g) { // the database drops empty lists: put them back
    // (index by position: a list with an empty slot comes back as an object with that key missing)
    g.seats = arr(g.seats); const pl = obj(g.piles), hs = obj(g.hands), ca = obj(g.caught);
    g.piles = Array.from({ length: 12 }, (_, i) => arr(pl[i]));
    g.hands = g.seats.map((_, i) => arr(hs[i])); g.caught = [0, 1].map(t => arr(ca[t]));
    g.rest = arr(g.rest); g.tred = arr(g.tred).length === 2 ? arr(g.tred) : [-1, -1]; g.scores = obj(g.scores);
  },
  start(H) {
    const hum = H.online().slice(0, 8).map(p => p.uid);
    const duel = hum.length <= 2;
    const seats = duel ? (hum.length === 1 ? [hum[0], 'cpu'] : hum) : (hum.length % 2 ? [...hum, 'cpu'] : hum);
    const d = shuffle(Array.from({ length: 52 }, (_, i) => ({ r: i % 13 + 1, s: Math.floor(i / 13) })));
    const castle = d.splice(0, 12).map(c => [c]), per = duel ? 10 : Math.floor(40 / seats.length);
    const hands = seats.map(() => d.splice(0, per).sort((a, b) => (pRed(a) - pRed(b)) || a.r - b.r));
    H.S.g = { seats, duel, piles: castle, hands, rest: duel ? d : [], caught: [[], []], tred: [-1, -1], turn: Math.floor(Math.random() * seats.length), deal: 1, scores: {}, last: -1, msg: '' };
    this.fix(H.S.g);
    H.S.g.msg = `${this.who(H.P, H.S.g, H.S.g.turn)} goes first. The first card played picks the team colors.`;
    this.turn(H);
  },
  who: (P, g, i) => g.seats[i] === 'cpu' ? 'Robo Rex' : nameOf(P, g.seats[i]),
  team(P, g, t) { const c = g.tred[t]; return g.duel ? this.who(P, g, t) : c === -1 ? `Team ${t + 1}` : `${c ? 'Red' : 'Black'} team`; },
  score(H) { const g = H.S.g; g.scores = {}; g.seats.forEach((u, i) => { if (u !== 'cpu') g.scores[u] = pTeamScore(g, i % 2) * 100; }); },
  turn(H) {
    const g = H.S.g;
    if (g.hands.every(h => !h.length)) {
      if (g.rest.length) { g.hands = g.seats.map(() => g.rest.splice(0, 10).sort((a, b) => (pRed(a) - pRed(b)) || a.r - b.r)); g.deal = 2; g.msg = 'Second deal! Everyone gets 10 more cards.'; }
      else {
        this.score(H); H.finish();
        const s0 = pTeamScore(g, 0), s1 = pTeamScore(g, 1), w = s0 === s1 ? -1 : s0 > s1 ? 0 : 1;
        const names = t => g.seats.map((u, i) => i % 2 === t ? this.who(H.P, g, i) : '').filter(Boolean).join(' & ');
        H.S.view.champ = w < 0 ? `It's a tie, ${s0} to ${s1}!` : g.duel ? `${names(w)} wins, ${Math.max(s0, s1)} to ${Math.min(s0, s1)}!` : `${names(w)} win, ${Math.max(s0, s1)} to ${Math.min(s0, s1)}!`;
        return;
      }
    }
    for (let k = 0; k < g.seats.length && !g.hands[g.turn % g.seats.length].length; k++) g.turn++;
    g.turn %= g.seats.length;
    const u = g.seats[g.turn], away = u !== 'cpu' && !(H.P[u] && H.P[u].online !== false);
    this.score(H);
    if (u === 'cpu' || away) H.phase('turn', { auto: 1.8, view: { cur: g.turn, last: g.last, msg: g.msg, cpu: 1 } });
    else H.phase('turn', { dur: 60, expect: [u], view: { cur: g.turn, last: g.last, msg: g.msg } });
  },
  play(H, seat, m) {
    const g = H.S.g, c = g.hands[seat][m.h], took = pRed(c) !== pRed(pTop(g.piles, m.i));
    g.hands[seat].splice(m.h, 1); g.piles[m.i].push(c); g.last = m.i;
    let note = '';
    if (g.tred[0] === -1) { const t = seat % 2; g.tred[t] = pRed(c) ? 1 : 0; g.tred[1 - t] = pRed(c) ? 0 : 1; note = g.duel ? ` ${this.who(H.P, g, seat)} is ${pColor(pRed(c))} now and collects ${pColor(!pRed(c))} cards.` : ` That makes them the ${pColor(pRed(c))} team.`; }
    g.msg = `${this.who(H.P, g, seat)} ${took ? 'took over a pile with' : 'played'} the ${pLabel(c)}.${note}`;
  },
  pass(H, seat) {
    const g = H.S.g, q = (seat + 1) % g.seats.length, h = g.hands[seat];
    if (!h.length) return;
    const c = h.splice(Math.floor(Math.random() * h.length), 1)[0]; g.caught[q % 2].push(c); g.last = -1;
    g.msg = `${this.who(H.P, g, seat)} passed, so ${this.who(H.P, g, q)} takes a random card from their hand: the ${pLabel(c)}.`;
  },
  next(H) {
    const S = H.S, g = S.g; this.fix(g);
    if (S.phase !== 'turn') return;
    const seat = S.view.cur, u = g.seats[seat], x = obj(H.inputs[u]), hand = g.hands[seat];
    if (u !== 'cpu' && x.pass) this.pass(H, seat);
    else if (u !== 'cpu' && Number.isInteger(x.h) && Number.isInteger(x.i) && hand[x.h] && x.i >= 0 && x.i < 12 && pFits(g.piles, hand[x.h], x.i)) this.play(H, seat, x);
    else { const m = pCpu(g, seat); if (m) { this.play(H, seat, m); if (u !== 'cpu') g.msg = `Time's up! ${g.msg}`; } else this.pass(H, seat); }
    g.turn = (seat + 1) % g.seats.length;
    this.turn(H);
  },
  castle(g, last, { phone = false, fit = null } = {}) {
    return `<div class="pcastle${phone ? ' ph' : ''}">${g.piles.map((pl, i) => {
      const t = pl[pl.length - 1], v = pEff(g.piles, i), own = g.tred[0] === -1 ? '' : pRed(t) === !!g.tred[0] ? ' t0' : ' t1';
      const ok = fit && fit.has(i);
      const inner = `${pl.length > 1 ? '<span class="under"></span>' : ''}${pCard(t, i === last ? 'pop' : '')}<span class="pval${pRed(t) ? ' r' : ''}">${v}</span>${pl.length > 1 ? `<span class="pn">${pl.length}</span>` : ''}`;
      return phone ? `<button class="ppile${own}${ok ? ' ok' : ''}" data-pp="${i}" type="button"${fit && !ok ? ' disabled' : ''} aria-label="Pile ${i + 1}: ${esc(pLabel(t))}, worth ${v}">${inner}</button>` : `<div class="ppile${own}${i === last ? ' last' : ''}">${inner}</div>`;
    }).join('')}</div>`;
  },
  teams(g, P, cur) {
    return [0, 1].map(t => {
      const mem = g.seats.map((u, i) => [u, i]).filter(([, i]) => i % 2 === t), col = g.tred[t];
      return `<div class="pteam${col === -1 ? '' : col ? ' red' : ' blk'}"><header><h3>${esc(this.team(P, g, t))}</h3><b>${pTeamScore(g, t)}</b></header>${g.duel ? '' : ''}<ul>${mem.map(([u, i]) => `<li class="${i === cur ? 'on' : ''}">${u === 'cpu' ? '<span class="av sm cpu" aria-hidden="true">🤖</span>' : avatar(P[u], 'sm')}<span class="nm">${esc(this.who(P, g, i))}</span><span class="pc">${g.hands[i].length} cards</span></li>`).join('')}</ul>${g.caught[t].length ? `<p class="pcaught">From passes: ${g.caught[t].map(c => pCard(c, 'xs')).join('')}</p>` : ''}</div>`;
    }).join('');
  },
  tv(S, P) {
    const g = S.g; this.fix(g); const v = S.view, cur = v.cur;
    const colorLine = g.tred[0] === -1 ? 'The first card played picks the colors.' : g.duel ? `${this.who(P, g, 0)} collects ${pColor(!g.tred[0])} cards · ${this.who(P, g, 1)} collects ${pColor(!g.tred[1])} cards` : 'Each team collects the OTHER color under its own color.';
    return `<div class="pwrap"><aside class="pside">${kicker(g.duel ? (g.rest.length ? 'Head to head · deal 1 of 2' : g.deal === 2 ? 'Head to head · deal 2 of 2' : 'Head to head') : `${g.seats.length} players · 2 teams`)}${this.teams(g, P, cur)}<p class="prule">${esc(colorLine)}</p></aside>
      <div class="pmid"><div class="pturn">${g.seats[cur] === 'cpu' ? '<span class="av lg cpu" aria-hidden="true">🤖</span>' : avatar(P[g.seats[cur]], 'lg')}<h2>${esc(this.who(P, g, cur))}’s turn</h2></div>${this.castle(g, v.last)}<p class="pmsg">${esc(v.msg || '')}</p></div></div>`;
  },
  phone(S, me, mine, P = {}) {
    const g = S.g; this.fix(g); const v = S.view, seat = g.seats.indexOf(me);
    if (seat < 0) return lookTV('Watching this one', 'Piles is full, so you’re cheering from the couch.');
    const hand = g.hands[seat], myTurn = v.cur === seat && !v.cpu, team = this.team(P, g, seat % 2);
    const col = g.tred[seat % 2], line = col === -1 ? 'Your first card can pick your color.' : `Collect ${pColor(!col)} cards under ${pColor(!!col)} tops.`;
    if (mine) return wait('Playing…', 'Watch the castle on the TV');
    const L = myTurn ? pLegal(g.piles, hand) : [];
    const cards = hand.map((c, h) => `<button type="button" class="pcb${myTurn && L.some(m => m.h === h) ? ' can' : ''}" data-pc="${h}"${myTurn ? '' : ' disabled'}>${pCard(c)}</button>`).join('');
    return `<div class="pphone" data-seat="${seat}">
      <h2>${myTurn ? 'Your turn!' : `${esc(this.who(P, g, v.cur))}’s turn`}</h2>
      <p class="pline">${esc(g.duel ? line : `${team}, with ${g.seats.map((u, i) => i % 2 === seat % 2 && i !== seat ? this.who(P, g, i) : '').filter(Boolean).join(' & ')}. ${line}`)}</p>
      ${myTurn ? `<p class="phint" id="phint">${L.length ? 'Tap a card in your hand, then a green pile.' : 'No card fits anywhere. You have to pass.'}</p>` : ''}
      <div class="phand">${cards || '<p class="phint">No cards left. Watch the TV!</p>'}</div>
      ${this.castle(g, v.last, { phone: true, fit: myTurn ? new Set() : null })}
      ${myTurn ? `<button type="button" class="ghost ppass${L.length ? '' : ' must'}" id="ppass">Pass</button><p class="psmall">If you pass, the next player takes a random card from your hand.</p>` : ''}
    </div>`;
  },
  // two taps on the phone: pick a card, then a pile it fits on
  bindPhone({ root, submit, S, me }) {
    const box = root.querySelector('.pphone'); if (!box) return;
    const g = S.g, seat = +box.dataset.seat, hand = g.hands[seat]; let sel = -1;
    const show = () => {
      box.querySelectorAll('[data-pc]').forEach(b => b.classList.toggle('sel', +b.dataset.pc === sel));
      box.querySelectorAll('[data-pp]').forEach(b => { const ok = sel >= 0 && pFits(g.piles, hand[sel], +b.dataset.pp); b.classList.toggle('ok', ok); b.disabled = !ok; });
      const h = box.querySelector('#phint'); if (h && sel >= 0) h.textContent = box.querySelector('[data-pp].ok') ? `Now tap a green pile for the ${pLabel(hand[sel])}.` : `The ${pLabel(hand[sel])} doesn’t fit anywhere. Pick another card.`;
    };
    box.addEventListener('click', e => {
      const c = e.target.closest('[data-pc]'), p = e.target.closest('[data-pp]');
      if (c && !c.disabled) { sel = sel === +c.dataset.pc ? -1 : +c.dataset.pc; show(); return; }
      if (p && !p.disabled && sel >= 0) { submit({ h: sel, i: +p.dataset.pp, t: Date.now() }); return; }
      if (e.target.closest('#ppass')) { const b = e.target.closest('#ppass'); if (b.dataset.arm || b.classList.contains('must')) submit({ pass: 1, t: Date.now() }); else { b.dataset.arm = 1; b.textContent = 'Tap again to pass'; } }
    });
  }
};

// ---------- Holiday Heaps (real-time race, everyone at once) ----------
// Everyone has 6 face-down piles of 4 Christmas cards on their phone; the middle cards are on the TV (and the phone).
// Hold one pile at a time and swap a card with the middle. 4 of the same thing (any colors) finishes a pile. Finish all 6, then tap HEAPS!
// A card is one number: item * 4 + color. Points: 500 per finished pile, 2,000 for the first HEAPS!
let HT = 'christmas'; // the picture style of the game being shown (set from g.theme)
const HCOL = ['#d6453d', '#2f9a55', '#3b78d8', '#e0a92a'], HCN = ['red', 'green', 'blue', 'gold'];
const hIt = c => Math.floor(c / 4), hCo = c => c % 4;
const hItem = c => artOf(HT).items[hIt(c)] || ['', ''];
const hName = c => hItem(c)[0];
const hCard = (c, cls = '', tag = 'span', attrs = '') => c == null || c < 0 ? `<${tag} class="hcard back ${cls}"${attrs}${tag === 'button' ? ' type="button"' : ''}></${tag}>`
  : `<${tag} class="hcard em ${cls}" style="--hc:${HCOL[hCo(c)]}"${attrs}${tag === 'button' ? ` type="button" aria-label="${esc(HCN[hCo(c)] + ' ' + hName(c).toLowerCase())}"` : ''}><i aria-hidden="true">${hItem(c)[1]}</i><small>${esc(hName(c))}</small></${tag}>`;
const hFull = pl => pl.every(c => hIt(c) === hIt(pl[0]));
const heaps = {
  id: 'heaps', name: 'Holiday Heaps', color: '#b8302a', live: true, livePhase: 'race',
  blurb: 'A race with no turns. Swap cards with the middle to make 6 piles of 4 matching things, then tap HEAPS! first. Pick a picture style.',
  settings: [{ k: 'theme', label: 'Pictures', opts: ART_OPTS, def: 'christmas' }, { k: 'mid', label: 'Middle cards', opts: [['auto', 'Auto'], [4, '4'], [8, '8'], [12, '12']], def: 'auto' }],
  check: () => '',
  start(H, o) {
    const us = H.online().slice(0, 20).map(p => p.uid), n = us.length;
    const mid = o.mid === 'auto' || !o.mid ? (n <= 3 ? 4 : n <= 8 ? 8 : 12) : +o.mid;
    HT = ART[o.theme] ? o.theme : 'christmas';
    const items = shuffle(artOf(HT).items.map((_, i) => i)), sets = n * 6 + mid / 4;
    let deck = []; for (let k = 0; k < sets; k++) { const it = items[k % items.length]; for (let co = 0; co < 4; co++) deck.push(it * 4 + co); }
    deck = shuffle(deck);
    const piles = {}, done = {};
    for (const u of us) { piles[u] = Array.from({ length: 6 }, () => deck.splice(0, 4)); done[u] = [0, 0, 0, 0, 0, 0]; }
    const center = deck;
    for (const u of us) for (const pl of piles[u]) if (hFull(pl)) { const m = center.findIndex(c => hIt(c) !== hIt(pl[0])); [pl[3], center[m]] = [center[m], pl[3]]; }
    H.S.g = { order: us, piles, done, center, ready: {}, feed: [], scores: {}, last: -1, theme: HT };
    H.phase('count', { auto: 5, view: {} });
  },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'count') return H.phase('race', { view: { t0: H.now() } });
    if (S.phase === 'race') return H.finish(); // the host's Next / End button stops the race
  },
  onInput(H, u, v) {
    const g = H.S.g; if (!g.piles[u]) return false; HT = g.theme || 'christmas';
    const done = arr(g.done[u]), P = H.P;
    if (v.op === 'shout') {
      if (!obj(g.ready)[u]) return false;
      g.scores[u] = (g.scores[u] || 0) + 2000;
      H.finish(); H.S.view.champ = `${nameOf(P, u)} shouted HEAPS!`;
      return true;
    }
    // a robot works at a steady pace: one pile every few moves
    if (v.op === 'bot' && H.P[u] && H.P[u].bot) {
      g.bp = obj(g.bp); g.bp[u] = (g.bp[u] || 0) + 1; if (g.bp[u] < 6) return false; g.bp[u] = 0;
      const p = done.findIndex(d => !d); if (p < 0) return false;
      const it = hIt(arr(g.piles[u][p])[0]); g.piles[u][p] = [0, 1, 2, 3].map(co => it * 4 + co);
      done[p] = 1; g.done[u] = done; g.scores[u] = (g.scores[u] || 0) + 500;
      const d = done.filter(Boolean).length;
      g.feed = [`${nameOf(P, u)} made a set: 4 × ${hName(g.piles[u][p][0])} (${d} of 6)`, ...arr(g.feed)].slice(0, 4);
      if (d >= 6) { g.ready = { ...obj(g.ready), [u]: 1 }; g.feed = [`${nameOf(P, u)} is ready to shout HEAPS!`, ...g.feed].slice(0, 4); }
      return true;
    }
    if (v.op !== 'swap') return false;
    const p = v.p, k = v.k, m = v.m, pl = arr(g.piles[u][p]);
    if (!pl.length || done[p] || !(k >= 0 && k < 4) || !(m >= 0 && m < g.center.length) || g.center[m] !== v.c) return false;
    [pl[k], g.center[m]] = [g.center[m], pl[k]]; g.piles[u][p] = pl; g.last = m;
    if (hFull(pl)) {
      done[p] = 1; g.done[u] = done; g.scores[u] = (g.scores[u] || 0) + 500;
      const d = done.filter(Boolean).length;
      g.feed = [`${nameOf(P, u)} made a set: 4 × ${hName(pl[0])} (${d} of 6)`, ...arr(g.feed)].slice(0, 4);
      if (d >= 6) { g.ready = { ...obj(g.ready), [u]: 1 }; g.feed = [`${nameOf(P, u)} is ready to shout HEAPS!`, ...g.feed].slice(0, 4); }
    }
    return true;
  },
  tv(S, P) {
    const g = S.g; HT = (g && g.theme) || 'christmas';
    if (S.phase === 'count') return `<div class="center hhcount">${kicker(`Holiday Heaps · ${artOf(HT).name}`)}${big('Get ready to race!', 'huge')}<ol class="hhrules"><li>Tap one of your piles on your phone to pick it up.</li><li>Tap a card in your hand, then a middle card, to swap them.</li><li>4 of the same thing finishes a pile. Colors don’t matter!</li><li>Finish all 6 piles, then tap <b>HEAPS!</b> first.</li></ol></div>`;
    const ppl = g.order.map(u => { const d = arr(g.done[u]); return `<li class="${obj(g.ready)[u] ? 'ready' : ''}">${avatar(P[u], 'sm')}<span class="nm">${esc(nameOf(P, u))}</span><span class="dots">${d.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span></li>`; }).join('');
    return `<div class="hhwrap" style="${artVars(HT)}"><div class="hhmid"><h2>The middle</h2><div class="hhrow${g.center.length > 8 ? ' many' : ''}">${g.center.map((c, i) => hCard(c, i === g.last ? 'pop' : '')).join('')}</div><ul class="hhfeed">${arr(g.feed).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><ul class="hhppl${g.order.length > 10 ? ' many' : ''}">${ppl}</ul></div>`;
  },
  loc: { key: '', held: -1, sel: null },
  phone(S, me, mine, P = {}) {
    const g = S.g; HT = (g && g.theme) || 'christmas'; if (!g || !g.piles || !g.piles[me]) return lookTV('Watching this one', 'You joined after the race started. Cheer from the couch!');
    if (S.phase === 'count') return wait('Get ready!', 'Tap a pile to pick it up, then swap cards with the middle.', 'star');
    const L = this.loc; if (L.key !== S.key) { L.key = S.key; L.held = -1; L.sel = null; }
    const done = arr(g.done[me]); if (L.held >= 0 && done[L.held]) { L.held = -1; L.sel = null; }
    const held = L.held >= 0 ? arr(g.piles[me][L.held]) : null, want = new Set((held || []).map(hIt));
    const d = done.filter(Boolean).length;
    if (L.sel && L.sel.f === 'c' && g.center[L.sel.i] !== L.sel.c) L.sel = null;
    return `<div class="hhphone" style="${artVars(HT)}">
      <p class="hhcount"><b>${d}</b> of 6 piles done</p>
      ${obj(g.ready)[me] ? '<button type="button" class="hhshout" data-hshout="1">HEAPS!</button>' : ''}
      <h3>The middle</h3>
      <div class="hhrow ph${g.center.length > 8 ? ' many' : ''}">${g.center.map((c, m) => hCard(c, (want.has(hIt(c)) ? 'want ' : '') + (L.sel && L.sel.f === 'c' && L.sel.i === m ? 'sel' : ''), 'button', ` data-hm="${m}"`)).join('')}</div>
      <h3>${held ? 'In your hand' : 'Tap a pile to pick it up'}</h3>
      <div class="hhhand">${held ? held.map((c, k) => hCard(c, L.sel && L.sel.f === 'h' && L.sel.i === k ? 'sel' : '', 'button', ` data-hk="${k}"`)).join('') : '<p class="phint">Your piles are face down. Remember what is in each one!</p>'}</div>
      <h3>Your piles</h3>
      <div class="hhpiles">${arr(g.piles[me]).map((pl, i) => done[i] ? hCard(arr(pl)[0], 'done') : hCard(i === L.held ? arr(pl)[0] : null, i === L.held ? 'held' : '', 'button', ` data-hp="${i}"`)).join('')}</div>
    </div>`;
  },
  bindPhone({ root, S, me, send, rerender }) {
    const box = root.querySelector('.hhphone'); if (!box) return;
    const L = this.loc, g = S.g;
    box.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const t = e.target.closest('button'); if (!t) return; e.preventDefault();
      if (t.dataset.hshout) { send({ op: 'shout' }); t.disabled = true; t.textContent = 'HEAPS!!!'; return; }
      if (t.dataset.hp != null) { const i = +t.dataset.hp; L.held = L.held === i ? -1 : i; L.sel = null; rerender(); return; }
      if (L.held < 0) { if (t.dataset.hm != null) { const h = box.querySelector('.hhhand .phint'); if (h) h.textContent = 'Pick up one of your piles first.'; } return; }
      const pick = t.dataset.hk != null ? { f: 'h', i: +t.dataset.hk } : t.dataset.hm != null ? { f: 'c', i: +t.dataset.hm, c: g.center[+t.dataset.hm] } : null;
      if (!pick) return;
      const s = L.sel;
      if (s && s.f !== pick.f) {
        const k = s.f === 'h' ? s.i : pick.i, m = s.f === 'c' ? s.i : pick.i;
        L.sel = null; send({ op: 'swap', p: L.held, k, m, c: g.center[m] });
        box.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); t.classList.add('sending');
        return;
      }
      L.sel = s && s.f === pick.f && s.i === pick.i ? null : pick; rerender();
    });
  }
};

// ---------- shared helpers for turn-based card games on the TV (hands live on the phones) ----------
const cSeats = H => { const hum = H.online().slice(0, 10).map(p => p.uid); return hum.length === 1 ? [hum[0], 'cpu'] : hum; };
const cWho = (P, g, i) => g.seats[i] === 'cpu' ? 'Robo Rex' : nameOf(P, g.seats[i]);
const cAv = (P, u, sz = 'sm') => u === 'cpu' ? `<span class="av ${sz} cpu" aria-hidden="true">🤖</span>` : avatar(P[u], sz);
const cAway = (H, u) => u === 'cpu' || !(H.P[u] && H.P[u].online !== false);
const cDeck = n => shuffle(Array.from({ length: 52 * n }, (_, i) => ({ r: i % 13 + 1, s: Math.floor(i / 13) % 4 })));
const cSort = h => h.sort((a, b) => a.s - b.s || a.r - b.r);

// ---------- Crazy Eights ----------
// Match the top card by suit or number. 8s are wild and pick the next suit. First to empty their hand wins the round.
const E_PTS = c => c.r === 8 ? 50 : c.r >= 11 ? 10 : c.r;
const eights = {
  id: 'eights', name: 'Crazy Eights', color: '#e2462f',
  blurb: 'Match the top card by suit or number. 8s are wild. Your hand is on your phone; the first to play every card wins.',
  settings: [{ k: 'n', label: 'Rounds', opts: [[1, '1'], [2, '2'], [3, '3']], def: 1 }],
  check: () => '',
  fix(g) { g.seats = arr(g.seats); const hs = obj(g.hands); g.hands = g.seats.map((_, i) => arr(hs[i])); g.deck = arr(g.deck); g.pile = arr(g.pile); g.scores = obj(g.scores); g.wins = obj(g.wins); },
  start(H, o) {
    const seats = cSeats(H);
    H.S.g = { seats, rounds: +o.n || 1, round: 0, scores: {}, wins: {} };
    this.deal(H);
  },
  deal(H) {
    const g = H.S.g, n = g.seats.length, deck = cDeck(n > 5 ? 2 : 1), per = n <= 2 ? 7 : 5;
    g.hands = g.seats.map(() => cSort(deck.splice(0, per)));
    let k = deck.findIndex(c => c.r !== 8); g.pile = deck.splice(k, 1); g.deck = deck;
    g.suit = g.pile[0].s; g.round++; g.turn = (g.round - 1) % n;
    g.msg = `${g.rounds > 1 ? `Round ${g.round} of ${g.rounds}. ` : ''}${cWho(H.P, g, g.turn)} goes first.`;
    this.turn(H);
  },
  fits(g, c) { const t = g.pile[g.pile.length - 1]; return c.r === 8 || c.s === g.suit || c.r === t.r; },
  draw(g) { if (!g.deck.length && g.pile.length > 1) { const top = g.pile.pop(); g.deck = shuffle(g.pile); g.pile = [top]; } return g.deck.length ? g.deck.shift() : null; },
  turn(H, again = false) {
    const g = H.S.g, u = g.seats[g.turn];
    const v = { cur: g.turn, msg: g.msg, again: again ? 1 : 0 };
    if (cAway(H, u)) H.phase('turn', { auto: 1.6, view: { ...v, cpu: 1 } });
    else H.phase('turn', { dur: 45, expect: [u], view: v });
  },
  bestSuit(hand) { const n = [0, 0, 0, 0]; hand.forEach(c => { if (c.r !== 8) n[c.s]++; }); return n.indexOf(Math.max(...n)); },
  play(H, seat, h, suit) {
    const g = H.S.g, hand = g.hands[seat], c = hand.splice(h, 1)[0]; g.pile.push(c); g.pile = g.pile.slice(-12);
    g.suit = c.r === 8 ? (suit >= 0 && suit < 4 ? suit : this.bestSuit(hand)) : c.s;
    g.msg = `${cWho(H.P, g, seat)} played the ${pLabel(c)}${c.r === 8 ? `. Crazy eight! The suit is now ${PSN[g.suit]} ${PSUIT[g.suit]}` : ''}.${hand.length === 1 ? ' One card left!' : ''}`;
    if (!hand.length) return this.endRound(H, seat);
    g.turn = (seat + 1) % g.seats.length; this.turn(H);
  },
  endRound(H, w) {
    const g = H.S.g; let pot = 0;
    g.seats.forEach((u, i) => { if (i === w) return; const p = g.hands[i].reduce((s, c) => s + E_PTS(c), 0); pot += p; if (u !== 'cpu') g.scores[u] = (g.scores[u] || 0) + Math.max(0, 300 - p * 5); });
    const wu = g.seats[w]; if (wu !== 'cpu') { g.scores[wu] = (g.scores[wu] || 0) + 1000 + pot * 10; g.wins[wu] = (g.wins[wu] || 0) + 1; }
    g.lastWin = `${cWho(H.P, g, w)} went out and wins round ${g.round}!`;
    if (g.round < g.rounds) { H.phase('roundend', { auto: 6, view: { msg: g.lastWin, w } }); return; }
    H.finish(); H.S.view.champ = g.rounds === 1 ? `${cWho(H.P, g, w)} went out first!` : '';
  },
  next(H) {
    const S = H.S, g = S.g; this.fix(g);
    if (S.phase === 'roundend') return this.deal(H);
    if (S.phase !== 'turn') return;
    const seat = S.view.cur, u = g.seats[seat], x = obj(H.inputs[u]), hand = g.hands[seat], who = cWho(H.P, g, seat);
    if (u !== 'cpu' && Number.isInteger(x.h) && hand[x.h] && this.fits(g, hand[x.h])) return this.play(H, seat, x.h, x.suit);
    if (u !== 'cpu' && x.draw) {
      let n = 0, c; while ((c = this.draw(g))) { hand.push(c); n++; if (this.fits(g, c)) break; }
      cSort(hand);
      if (c) { g.msg = `${who} drew ${n} card${n === 1 ? '' : 's'} and can play now.`; return this.turn(H, true); }
      g.msg = `${who} drew ${n} and still can’t play. Next!`; g.turn = (seat + 1) % g.seats.length; return this.turn(H);
    }
    // computer, away, or time ran out: play for them
    const pre = u !== 'cpu' && !cAway(H, u) ? 'Time’s up! ' : '';
    let i = hand.findIndex(c => c.r !== 8 && this.fits(g, c)); if (i < 0) i = hand.findIndex(c => this.fits(g, c));
    if (i < 0) { let c; while ((c = this.draw(g))) { hand.push(c); if (this.fits(g, c)) { i = hand.length - 1; break; } } }
    if (i >= 0) { this.play(H, seat, i, -1); if (pre) g.msg = pre + g.msg, H.S.view.msg = g.msg; return; }
    g.msg = `${pre}${who} can’t play and the deck is empty. Next!`; g.turn = (seat + 1) % g.seats.length; this.turn(H);
  },
  table(g, P, cur) {
    return `<ul class="ctable${g.seats.length > 6 ? ' many' : ''}">${g.seats.map((u, i) => `<li class="${i === cur ? 'on' : ''}">${cAv(P, u)}<span class="nm">${esc(cWho(P, g, i))}</span><span class="cn">${g.hands[i].length}<small> card${g.hands[i].length === 1 ? '' : 's'}</small></span></li>`).join('')}</ul>`;
  },
  tv(S, P) {
    const g = S.g; this.fix(g); const v = S.view;
    if (S.phase === 'roundend') return `<div class="center">${kicker(`Crazy Eights · round ${g.round} of ${g.rounds}`)}${big(v.msg || '', 'huge')}<p class="sub">Next round coming up…</p></div>`;
    const top = g.pile[g.pile.length - 1], cur = v.cur;
    return `<div class="ewrap"><aside class="eside">${kicker(g.rounds > 1 ? `Round ${g.round} of ${g.rounds}` : 'Crazy Eights')}${this.table(g, P, cur)}</aside>
      <div class="emid"><div class="pturn">${cAv(P, g.seats[cur], 'lg')}<h2>${esc(cWho(P, g, cur))}’s turn</h2></div>
      <div class="etable"><div class="edeck">${pCard(null)}<span>${g.deck.length} left</span></div>${pCard(top, 'big pop')}<div class="esuit${g.suit === 1 || g.suit === 2 ? ' r' : ''}"><span>${PSUIT[g.suit]}</span><small>Play ${PSN[g.suit]}, a ${PR[top.r]}, or an 8</small></div></div>
      <p class="pmsg">${esc(v.msg || '')}</p></div></div>`;
  },
  phone(S, me, mine, P = {}) {
    const g = S.g; this.fix(g); const v = S.view, seat = g.seats.indexOf(me);
    if (seat < 0) return lookTV('Watching this one', 'This game started before you joined. Cheer from the couch!');
    if (S.phase === 'roundend') return lookTV(v.msg || 'Round over!', 'Next round coming up.');
    if (mine) return wait('Playing…', 'Watch the TV');
    const hand = g.hands[seat], my = v.cur === seat && !v.cpu, top = g.pile[g.pile.length - 1], can = hand.map(c => my && this.fits(g, c));
    return `<div class="pphone ephone" data-seat="${seat}">
      <h2>${my ? 'Your turn!' : `${esc(cWho(P, g, v.cur))}’s turn`}</h2>
      <div class="etop">${pCard(top)}<span class="esuit sm${g.suit === 1 || g.suit === 2 ? ' r' : ''}">${PSUIT[g.suit]}</span><p>${my ? (can.some(Boolean) ? 'Tap a green card to play it.' : 'Nothing matches. Draw!') : esc(v.msg || '')}</p></div>
      <div class="phand">${hand.map((c, h) => `<button type="button" class="pcb${can[h] ? ' can' : ''}" data-ec="${h}"${can[h] ? '' : ' disabled'}>${pCard(c)}</button>`).join('')}</div>
      <div class="esuits" hidden><p class="phint">Crazy eight! Pick the next suit:</p>${[0, 1, 2, 3].map(s => `<button type="button" class="esb${s === 1 || s === 2 ? ' r' : ''}" data-es="${s}">${PSUIT[s]}<small>${PSN[s]}</small></button>`).join('')}</div>
      ${my ? `<button type="button" class="go big edraw${can.some(Boolean) ? ' ghost' : ''}" id="edraw">Draw${can.some(Boolean) ? ' instead' : ''}</button>` : ''}
    </div>`;
  },
  bindPhone({ root, submit, S }) {
    const box = root.querySelector('.ephone'); if (!box) return;
    const g = S.g, hand = g.hands[+box.dataset.seat]; let sel = -1;
    box.addEventListener('click', e => {
      const c = e.target.closest('[data-ec]'), s = e.target.closest('[data-es]');
      if (c && !c.disabled) { const h = +c.dataset.ec; if (hand[h].r === 8) { sel = h; box.querySelectorAll('.pcb').forEach(b => b.classList.toggle('sel', b === c)); box.querySelector('.esuits').hidden = false; return; } submit({ h, t: Date.now() }); return; }
      if (s && sel >= 0) { submit({ h: sel, suit: +s.dataset.es, t: Date.now() }); return; }
      if (e.target.closest('#edraw')) submit({ draw: 1, t: Date.now() });
    });
  }
};

// ---------- Go Fish ----------
// Ask another player for a number you hold. They hand over every one they have, or say Go fish. Four of a kind makes a book.
const RANKS = ['', 'Aces', '2s', '3s', '4s', '5s', '6s', '7s', '8s', '9s', '10s', 'Jacks', 'Queens', 'Kings'];
const fish = {
  id: 'fish', name: 'Go Fish', color: '#1c6c95',
  blurb: 'Ask someone for a number you hold. If they have it, they hand it over; if not, go fish! Four of a kind makes a book.',
  settings: [],
  check: () => '',
  fix(g) { g.seats = arr(g.seats); const hs = obj(g.hands), bk = obj(g.books); g.hands = g.seats.map((_, i) => arr(hs[i])); g.books = g.seats.map((_, i) => arr(bk[i])); g.deck = arr(g.deck); g.scores = obj(g.scores); },
  start(H) {
    const seats = cSeats(H).slice(0, 8), n = seats.length, deck = cDeck(1), per = n <= 3 ? 7 : 5;
    const hands = seats.map(() => deck.splice(0, per).sort((a, b) => a.r - b.r || a.s - b.s));
    H.S.g = { seats, hands, books: seats.map(() => []), deck, turn: Math.floor(Math.random() * n), scores: {}, msg: '' };
    this.fix(H.S.g); const g = H.S.g;
    g.seats.forEach((_, i) => this.books(H, i, true));
    g.msg = `${cWho(H.P, g, g.turn)} asks first.`;
    this.turn(H);
  },
  books(H, i, quiet) {
    const g = H.S.g, h = g.hands[i], made = [];
    for (let r = 1; r <= 13; r++) if (h.filter(c => c.r === r).length === 4) { g.books[i].push(r); made.push(r); }
    if (made.length) g.hands[i] = h.filter(c => !made.includes(c.r));
    const u = g.seats[i]; if (u !== 'cpu') g.scores[u] = g.books[i].length * 500;
    return made.length && !quiet ? ` ${cWho(H.P, g, i)} made a book of ${made.map(r => RANKS[r]).join(' and ')}!` : '';
  },
  done(g) { return g.books.reduce((s, b) => s + b.length, 0) >= 13; },
  turn(H) {
    const g = H.S.g, n = g.seats.length;
    if (this.done(g)) return this.end(H);
    for (let k = 0; k <= n; k++) {
      const h = g.hands[g.turn];
      if (!h.length && g.deck.length) { h.push(g.deck.shift()); g.msg += ` ${cWho(H.P, g, g.turn)} was out of cards and drew one.`; this.books(H, g.turn); }
      if (g.hands[g.turn].length) break;
      g.turn = (g.turn + 1) % n;
    }
    if (!g.hands[g.turn].length) return this.end(H);
    const u = g.seats[g.turn], v = { cur: g.turn, msg: g.msg.trim() };
    if (cAway(H, u)) H.phase('turn', { auto: 2.2, view: { ...v, cpu: 1 } });
    else H.phase('turn', { dur: 45, expect: [u], view: v });
  },
  end(H) {
    const g = H.S.g; H.finish();
    const most = Math.max(...g.books.map(b => b.length)), w = g.seats.map((_, i) => i).filter(i => g.books[i].length === most);
    H.S.view.champ = w.length > 1 ? `A tie at ${most} books!` : `${cWho(H.P, g, w[0])} wins with ${most} books!`;
  },
  next(H) {
    const S = H.S, g = S.g; this.fix(g); if (S.phase !== 'turn') return;
    const seat = S.view.cur, u = g.seats[seat], x = obj(H.inputs[u]), hand = g.hands[seat], n = g.seats.length;
    let r = x.r, t = x.p;
    const okR = Number.isInteger(r) && hand.some(c => c.r === r), okT = Number.isInteger(t) && t !== seat && t >= 0 && t < n && g.hands[t].length;
    let pre = '';
    if (u === 'cpu' || !okR || !okT) {
      if (u !== 'cpu' && !cAway(H, u)) pre = 'Time’s up! ';
      const cnt = {}; hand.forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1);
      r = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || Math.random() - .5)[0];
      const others = g.seats.map((_, i) => i).filter(i => i !== seat && g.hands[i].length);
      if (!others.length) { g.msg = 'Nobody else has cards.'; g.turn = (seat + 1) % n; return this.turn(H); }
      t = others[Math.floor(Math.random() * others.length)];
    }
    const who = cWho(H.P, g, seat), them = cWho(H.P, g, t), got = g.hands[t].filter(c => c.r === r);
    let msg = `${pre}${who} asked ${them} for ${RANKS[r]}. `, again = false;
    if (got.length) {
      g.hands[t] = g.hands[t].filter(c => c.r !== r); hand.push(...got);
      msg += `${them} handed over ${got.length}! ${who} goes again.`; again = true;
    } else {
      const c = g.deck.shift();
      if (!c) msg += 'Go fish! The pond is empty.';
      else { hand.push(c); if (c.r === r) { msg += `Go fish… and ${who} fished up a ${PR[c.r]}! Go again.`; again = true; } else msg += 'Go fish!'; }
    }
    hand.sort((a, b) => a.r - b.r || a.s - b.s);
    msg += this.books(H, seat);
    g.msg = msg; g.last = { a: seat, b: t, r, got: got.length };
    if (!again) g.turn = (seat + 1) % n;
    this.turn(H);
  },
  tv(S, P) {
    const g = S.g; this.fix(g); const v = S.view, cur = v.cur;
    const ppl = g.seats.map((u, i) => `<li class="${i === cur ? 'on' : ''}">${cAv(P, u)}<span class="nm">${esc(cWho(P, g, i))}</span><span class="fbk">${g.books[i].map(r => `<b>${PR[r]}</b>`).join('') || '<em>no books yet</em>'}</span><span class="cn">${g.hands[i].length}<small> cards</small></span></li>`).join('');
    return `<div class="ewrap"><aside class="eside">${kicker('Go Fish · books')}<ul class="ctable fish${g.seats.length > 6 ? ' many' : ''}">${ppl}</ul></aside>
      <div class="emid"><div class="pturn">${cAv(P, g.seats[cur], 'lg')}<h2>${esc(cWho(P, g, cur))}’s turn to ask</h2></div>
      <div class="etable"><div class="edeck fpond">${pCard(null)}${pCard(null)}${pCard(null)}<span>${g.deck.length} in the pond</span></div></div>
      <p class="pmsg big">${esc(v.msg || '')}</p></div></div>`;
  },
  phone(S, me, mine, P = {}) {
    const g = S.g; this.fix(g); const v = S.view, seat = g.seats.indexOf(me);
    if (seat < 0) return lookTV('Watching this one', 'This game started before you joined. Cheer from the couch!');
    if (mine) return wait('Asking…', 'Watch the TV');
    const hand = g.hands[seat], my = v.cur === seat && !v.cpu, ranks = [...new Set(hand.map(c => c.r))];
    const others = g.seats.map((u, i) => [u, i]).filter(([, i]) => i !== seat && g.hands[i].length);
    return `<div class="pphone fphone">
      <h2>${my ? 'Your turn to ask!' : `${esc(cWho(P, g, v.cur))}’s turn`}</h2>
      <p class="pline">${esc(v.msg || '')}</p>
      ${my ? '<p class="phint" id="fhint">1. Tap a number you have.</p>' : ''}
      <div class="phand">${ranks.map(r => `<button type="button" class="pcb fr" data-fr="${r}"${my ? '' : ' disabled'}>${hand.filter(c => c.r === r).map(c => pCard(c)).join('')}</button>`).join('') || '<p class="phint">No cards right now.</p>'}</div>
      ${my ? `<div class="fwho" hidden><p class="phint">2. Who do you ask?</p>${others.map(([u, i]) => `<button type="button" class="fask" data-fp="${i}">${cAv(P, u)}<span>${esc(cWho(P, g, i))}</span><small>${g.hands[i].length} cards</small></button>`).join('')}</div>` : ''}
      <p class="psmall">Your books: ${g.books[seat].map(r => RANKS[r]).join(', ') || 'none yet'}</p>
    </div>`;
  },
  bindPhone({ root, submit }) {
    const box = root.querySelector('.fphone'); if (!box) return; let r = 0;
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-fr]'), p = e.target.closest('[data-fp]');
      if (b && !b.disabled) { r = +b.dataset.fr; box.querySelectorAll('[data-fr]').forEach(x => x.classList.toggle('sel', x === b)); const w = box.querySelector('.fwho'); if (w) w.hidden = false; const h = box.querySelector('#fhint'); if (h) h.textContent = `Asking for ${RANKS[r]}.`; return; }
      if (p && r) submit({ r, p: +p.dataset.fp, t: Date.now() });
    });
  }
};

// ---------- team games: the room splits into two teams; each team's phones vote on its move ----------
const TEAMS = [{ n: 'Red team', c: '#e2462f' }, { n: 'Blue team', c: '#2f7de2' }];
function tSplit(H) {
  const hum = H.online().map(p => p.uid);
  if (hum.length === 1) return [[hum[0]], ['cpu']];
  const t = [[], []]; hum.forEach((u, i) => t[i % 2].push(u)); return t;
}
const tFix = g => { const tm = obj(g.teams); g.teams = [arr(tm[0]), arr(tm[1])]; g.scores = obj(g.scores); };
const tOf = (g, u) => g.teams[0].includes(u) ? 0 : g.teams[1].includes(u) ? 1 : -1;
const tLive = (H, g, t) => g.teams[t].filter(u => u !== 'cpu' && H.P[u] && H.P[u].online !== false);
function tVote(H, t, view, dur = 30) {
  const g = H.S.g, live = tLive(H, g, t);
  if (!live.length) H.phase('vote', { auto: 1.6, view: { ...view, t, cpu: 1 } });
  else H.phase('vote', { dur, expect: live, view: { ...view, t } });
}
// the most popular valid choice from team t's phones (ties: earliest vote); null if nobody voted something valid
function tTally(H, t, ok) {
  const g = H.S.g, n = {}, first = {};
  for (const u of g.teams[t]) { const x = obj(H.inputs[u]); if (x.m == null || !ok(x.m)) continue; const k = String(x.m); n[k] = (n[k] || 0) + 1; first[k] = Math.min(first[k] || Infinity, x.t || 0); }
  const ks = Object.keys(n); if (!ks.length) return null;
  ks.sort((a, b) => n[b] - n[a] || first[a] - first[b]); return { m: ks[0], votes: n[ks[0]], of: Object.values(n).reduce((a, b) => a + b, 0) };
}
const tName = (g, t) => g.teams[t].includes('cpu') ? 'Robo Rex' : TEAMS[t].n;
function tSide(g, P, cur, extra = () => '') {
  return [0, 1].map(t => `<div class="tteam${t === cur ? ' on' : ''}" style="--tc:${TEAMS[t].c}"><header><h3>${esc(tName(g, t))}</h3>${extra(t)}</header><ul>${g.teams[t].map(u => `<li>${cAv(P, u)}<span class="nm">${esc(u === 'cpu' ? 'Robo Rex' : nameOf(P, u))}</span></li>`).join('')}</ul></div>`).join('');
}
function tScore(H, pts) { const g = H.S.g; g.scores = {}; [0, 1].forEach(t => g.teams[t].forEach(u => { if (u !== 'cpu') g.scores[u] = Math.max(0, Math.round(pts[t])); })); }
const tPhoneHead = (g, S, me) => {
  const t = tOf(g, me), v = S.view, mine = v.t === t && !v.cpu;
  return { t, mine, head: `<p class="tbadge" style="--tc:${t < 0 ? '#888' : TEAMS[t].c}">${t < 0 ? 'Watching' : esc(TEAMS[t].n)}</p><h2>${t < 0 ? 'Watch the TV' : mine ? 'Your team’s move! Vote:' : `${esc(tName(g, v.t))} is choosing…`}</h2>` };
};

// ---------- Dots and Boxes (teams) ----------
// Lines: "h r c" (horizontal, row r of dots, between columns c and c+1) and "v r c". Close a box and your team goes again.
const dots = {
  id: 'dots', name: 'Dots and Boxes', color: '#3a7bd5',
  blurb: 'Two teams take turns drawing a line. Close a box to claim it and go again. Your team votes on each line from its phones.',
  settings: [{ k: 'size', label: 'Board', opts: [[3, '3 × 3'], [4, '4 × 4'], [5, '5 × 5']], def: 4 }],
  check: () => '',
  fix(g) { tFix(g); g.lines = obj(g.lines); g.box = obj(g.box); },
  all(n) { const L = []; for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) L.push(`h${r}_${c}`); for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) L.push(`v${r}_${c}`); return L; },
  sides(g, r, c, L = g.lines) { return [`h${r}_${c}`, `h${r + 1}_${c}`, `v${r}_${c}`, `v${r}_${c + 1}`].filter(k => L[k] != null).length; },
  boxesOf(n, k) { const [d, a, b] = [k[0], ...k.slice(1).split('_').map(Number)], o = []; if (d === 'h') { if (a > 0) o.push([a - 1, b]); if (a < n) o.push([a, b]); } else { if (b > 0) o.push([a, b - 1]); if (b < n) o.push([a, b]); } return o; },
  start(H, o) {
    const n = +o.size || 4;
    H.S.g = { teams: tSplit(H), n, lines: {}, box: {}, turn: 0, scores: {}, msg: 'Red team goes first.' };
    this.go(H);
  },
  go(H) { const g = H.S.g; tVote(H, g.turn, { msg: g.msg }, 30); },
  cpu(g) {
    const free = this.all(g.n).filter(k => g.lines[k] == null);
    const gain = free.filter(k => this.boxesOf(g.n, k).some(([r, c]) => this.sides(g, r, c) === 3)); if (gain.length) return gain[0];
    const safe = free.filter(k => this.boxesOf(g.n, k).every(([r, c]) => this.sides(g, r, c) < 2));
    const pool = safe.length ? safe : free; return pool[Math.floor(Math.random() * pool.length)];
  },
  next(H) {
    const g = H.S.g; this.fix(g); if (H.S.phase !== 'vote') return;
    const t = g.turn, ok = k => typeof k === 'string' && /^[hv]\d+_\d+$/.test(k) && this.all(g.n).includes(k) && g.lines[k] == null;
    const pick = tTally(H, t, ok), k = pick ? pick.m : this.cpu(g);
    g.lines[k] = t; let got = 0;
    for (const [r, c] of this.boxesOf(g.n, k)) if (this.sides(g, r, c) === 4) { g.box[`${r}_${c}`] = t; got++; }
    const cnt = [0, 1].map(x => Object.values(g.box).filter(v => v === x).length);
    tScore(H, cnt.map(c => c * 200));
    const who = tName(g, t);
    g.msg = got ? `${who} closed ${got === 2 ? 'two boxes' : 'a box'} and goes again!` : `${who} drew a line${pick && pick.of > 1 ? ` (${pick.votes} of ${pick.of} votes)` : ''}.`;
    g.last = k;
    if (Object.keys(g.lines).length === this.all(g.n).length) {
      const w = cnt[0] === cnt[1] ? -1 : cnt[0] > cnt[1] ? 0 : 1;
      if (w >= 0) g.teams[w].forEach(u => { if (u !== 'cpu') g.scores[u] += 1000; });
      H.finish(); H.S.view.champ = w < 0 ? `A tie, ${cnt[0]} boxes each!` : `${tName(g, w)} wins, ${cnt[w]} boxes to ${cnt[1 - w]}!`; return;
    }
    if (!got) g.turn = 1 - t;
    this.go(H);
  },
  board(g, { live = false, last = '' } = {}) {
    const n = g.n, S = 100, P = 14, W = n * S + P * 2; let s = '';
    for (const [k, t] of Object.entries(g.box)) { const [r, c] = k.split('_').map(Number); s += `<rect x="${P + c * S + 6}" y="${P + r * S + 6}" width="${S - 12}" height="${S - 12}" rx="10" fill="${TEAMS[t].c}" opacity=".85"/>`; }
    for (const k of this.all(n)) {
      const [r, c] = k.slice(1).split('_').map(Number), h = k[0] === 'h';
      const x1 = P + c * S, y1 = P + r * S, x2 = h ? x1 + S : x1, y2 = h ? y1 : y1 + S, t = g.lines[k];
      if (t != null) s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${TEAMS[t].c}" stroke-width="${k === last ? 13 : 9}" stroke-linecap="round"${k === last ? ' class="dlast"' : ''}/>`;
      else if (live) s += `<line class="dl" data-dl="${k}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(255,255,255,.16)" stroke-width="22" stroke-linecap="round"/>`;
      else s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(255,255,255,.12)" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round"/>`;
    }
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) s += `<circle cx="${P + c * S}" cy="${P + r * S}" r="8" fill="#fffdf8"/>`;
    return `<svg class="dboard" viewBox="0 0 ${W} ${W}" role="img" aria-label="Dots and boxes board">${s}</svg>`;
  },
  count(g, t) { return Object.values(g.box).filter(v => v === t).length; },
  tv(S, P) {
    const g = S.g; this.fix(g); const v = S.view;
    return `<div class="twrap"><aside class="tside">${kicker('Dots and Boxes')}${tSide(g, P, v.t, t => `<b>${this.count(g, t)}</b>`)}</aside><div class="tmid"><h2 class="tturn" style="--tc:${TEAMS[v.t].c}">${esc(tName(g, v.t))}’s turn</h2>${this.board(g, { last: g.last })}<p class="pmsg">${esc(v.msg || '')}</p></div></div>`;
  },
  phone(S, me, voted) {
    const g = S.g; this.fix(g); const { mine, head } = tPhoneHead(g, S, me);
    if (voted && mine) return wait('Vote in!', 'Waiting for the rest of your team…', 'check');
    return `<div class="pphone tphone dphone">${head}${this.board(g, { live: mine, last: g.last })}<p class="psmall">${mine ? 'Tap a line. Most votes wins; if nobody votes, the computer picks.' : esc(S.view.msg || '')}</p></div>`;
  },
  bindPhone({ root, submit }) {
    const box = root.querySelector('.dphone'); if (!box) return;
    box.addEventListener('click', e => { const l = e.target.closest('[data-dl]'); if (l) submit({ m: l.dataset.dl, t: Date.now() }); });
  }
};

// ---------- Connect Four (teams) ----------
const four = {
  id: 'four', name: 'Connect Four', color: '#1f5bd8',
  blurb: 'Red team against Blue team. Each team votes on its phones for which column to drop in. Four in a row wins.',
  settings: [],
  check: () => '',
  fix(g) { tFix(g); const b = obj(g.b); g.b = Array.from({ length: 7 }, (_, c) => arr(b[c])); },
  start(H) { H.S.g = { teams: tSplit(H), b: [], turn: 0, scores: {}, msg: 'Red team goes first.' }; this.fix(H.S.g); this.go(H); },
  go(H) { const g = H.S.g; tVote(H, g.turn, { msg: g.msg }, 30); },
  win(b, t) {
    const at = (c, r) => c >= 0 && c < 7 && r >= 0 && r < 6 && b[c][r] === t;
    for (let c = 0; c < 7; c++) for (let r = 0; r < 6; r++) for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) if ([0, 1, 2, 3].every(i => at(c + dc * i, r + dr * i))) return [0, 1, 2, 3].map(i => `${c + dc * i}_${r + dr * i}`);
    return null;
  },
  cpu(g, t) {
    const open = [0, 1, 2, 3, 4, 5, 6].filter(c => g.b[c].length < 6), tryc = (c, x) => { const b = g.b.map(a => a.slice()); b[c].push(x); return this.win(b, x); };
    for (const x of [t, 1 - t]) { const c = open.find(c => tryc(c, x)); if (c != null) return c; }
    const safe = open.filter(c => { const b = g.b.map(a => a.slice()); b[c].push(t); return ![0, 1, 2, 3, 4, 5, 6].some(d => b[d].length < 6 && (() => { const bb = b.map(a => a.slice()); bb[d].push(1 - t); return this.win(bb, 1 - t); })()); });
    const pool = safe.length ? safe : open; pool.sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3) + (Math.random() - .5) * 2.2); return pool[0];
  },
  next(H) {
    const g = H.S.g; this.fix(g); if (H.S.phase !== 'vote') return;
    const t = g.turn, pick = tTally(H, t, m => Number.isInteger(+m) && +m >= 0 && +m < 7 && g.b[+m].length < 6), c = pick ? +pick.m : this.cpu(g, t);
    g.b[c].push(t); g.last = `${c}_${g.b[c].length - 1}`;
    const w = this.win(g.b, t), full = g.b.every(a => a.length === 6);
    g.msg = `${tName(g, t)} dropped in column ${c + 1}${pick && pick.of > 1 ? ` (${pick.votes} of ${pick.of} votes)` : ''}.`;
    if (w || full) { g.line = w; tScore(H, [0, 1].map(x => w ? (x === t ? 2000 : 300) : 800)); H.finish(); H.S.view.champ = w ? `${tName(g, t)} got four in a row!` : 'The board is full. It’s a tie!'; return; }
    g.turn = 1 - t; this.go(H);
  },
  board(g, { live = false } = {}) {
    let s = ''; const line = new Set(arr(g.line));
    for (let r = 5; r >= 0; r--) for (let c = 0; c < 7; c++) { const v = g.b[c][r], k = `${c}_${r}`; s += `<i class="${v == null ? '' : v ? 'b' : 'r'}${k === g.last ? ' last' : ''}${line.has(k) ? ' win' : ''}"></i>`; }
    const btns = live ? `<div class="fcols">${[0, 1, 2, 3, 4, 5, 6].map(c => `<button type="button" data-fc="${c}"${g.b[c].length >= 6 ? ' disabled' : ''} aria-label="Column ${c + 1}">▼</button>`).join('')}</div>` : '';
    return `<div class="fboard">${btns}<div class="fgrid">${s}</div></div>`;
  },
  tv(S, P) {
    const g = S.g; this.fix(g); const v = S.view;
    return `<div class="twrap"><aside class="tside">${kicker('Connect Four')}${tSide(g, P, v.t)}</aside><div class="tmid"><h2 class="tturn" style="--tc:${TEAMS[v.t].c}">${esc(tName(g, v.t))}’s turn</h2>${this.board(g)}<p class="pmsg">${esc(v.msg || '')}</p></div></div>`;
  },
  phone(S, me, voted) {
    const g = S.g; this.fix(g); const { mine, head } = tPhoneHead(g, S, me);
    if (voted && mine) return wait('Vote in!', 'Waiting for the rest of your team…', 'check');
    return `<div class="pphone tphone c4phone">${head}${this.board(g, { live: mine })}<p class="psmall">${mine ? 'Tap the arrow over a column. Most votes wins.' : esc(S.view.msg || '')}</p></div>`;
  },
  bindPhone({ root, submit }) {
    const box = root.querySelector('.c4phone'); if (!box) return;
    box.addEventListener('click', e => { const b = e.target.closest('[data-fc]'); if (b && !b.disabled) submit({ m: +b.dataset.fc, t: Date.now() }); });
  }
};

// ---------- Hangman (everyone at once) ----------
// Each round everyone picks a letter on their phone. The most-picked new letter is tried. Or type the whole word to solve.
const HW = {
  animals: ['Animals', 'rabbit turtle monkey zebra tiger horse sheep camel whale shark snake eagle parrot spider beaver donkey otter koala panda moose giraffe elephant kangaroo penguin dolphin octopus squirrel flamingo hedgehog porcupine crocodile chameleon armadillo jellyfish walrus platypus'],
  food: ['Food', 'pizza bread apple grape lemon cookie pancake banana cheese carrot muffin noodle waffle peach melon bagel spaghetti broccoli pineapple sandwich blueberry strawberry avocado cinnamon zucchini lasagna watermelon marshmallow'],
  house: ['Around the house', 'table chair pillow window mirror closet basket blanket toaster kettle ladder carpet refrigerator microwave staircase bookshelf thermostat dishwasher chandelier wardrobe vacuum fireplace'],
  nature: ['Nature and places', 'river beach forest island desert ocean cloud valley garden canyon meadow planet mountain volcano waterfall glacier rainforest lighthouse peninsula hurricane avalanche continent geyser tundra'],
  sports: ['Sports and games', 'soccer tennis hockey bowling puzzle chess hiking skating archery karate basketball volleyball badminton gymnastics trampoline skateboard checkers dominoes snorkeling marathon'],
  scripture: ['Scripture people', 'moses david joseph samuel daniel esther nephi lehi ammon mosiah moroni isaiah joshua sariah abraham jeremiah zacharias methuselah melchizedek helaman benjamin teancum abinadi shadrach mormon laman lemuel']
};
const hang = {
  id: 'hang', name: 'Hangman', color: '#6b7280',
  blurb: 'Everyone guesses at once. Pick a letter on your phone: the most-picked letter is tried. Know the word? Type it to solve for big points.',
  settings: [{ k: 'cat', label: 'Words', opts: [['mix', 'Mix'], ...Object.entries(HW).map(([k, v]) => [k, v[0]]), ...DECKS.map(d => [d.id, d.name + ' (with a clue)'])], def: 'mix' }, { k: 'n', label: 'How many', opts: [[3, '3'], [5, '5'], [8, '8']], def: 5 }],
  check: () => '',
  fix(g) { g.words = arr(g.words); g.tried = arr(g.tried); g.scores = obj(g.scores); },
  decks: o => DECK_IDS.has(o.cat) ? [o.cat] : [],
  start(H, o) {
    const deck = obj(H.C.deck)[o.cat], dn = (DECKS.find(d => d.id === o.cat) || {}).name;
    const cats = o.cat && o.cat !== 'mix' && HW[o.cat] ? [o.cat] : Object.keys(HW);
    // a deck question becomes the clue; its one-word answer is the word
    let pool = deck ? deck.filter(t => !t.tf && /^[A-Za-z]{4,12}$/.test(t.a) && !t.q.toLowerCase().includes(t.a.toLowerCase())).map(t => ({ w: t.a.toLowerCase(), c: dn, clue: t.q })) : [];
    if (pool.length < 3) pool = cats.flatMap(k => HW[k][1].split(' ').map(w => ({ w, c: HW[k][0] })));
    H.S.g = { words: shuffle(pool).slice(0, +o.n || 5), i: 0, tried: [], miss: 0, scores: {} };
    this.ask(H);
  },
  word(g) { return g.words[g.i]; },
  shown(g) { const w = this.word(g).w; return [...w].map(ch => g.tried.includes(ch) ? ch : '_'); },
  ask(H) { const g = H.S.g; H.phase('guess', { dur: 20, expect: H.online().map(p => p.uid), view: { n: g.i + 1, of: g.words.length, msg: g.msg || '' } }); },
  next(H) {
    const S = H.S, g = S.g; this.fix(g);
    if (S.phase === 'reveal') { g.i++; g.tried = []; g.miss = 0; g.msg = ''; if (g.i >= g.words.length) return H.finish(); return this.ask(H); }
    const w = this.word(g).w, votes = {}, first = {}; let solver = null;
    for (const [u, x0] of Object.entries(obj(H.inputs))) {
      const x = obj(x0);
      if (x.solve && norm(x.solve).replace(/\s/g, '') === w && (!solver || x.t < solver.t)) solver = { u, t: x.t };
      else if (x.solve) g.scores[u] = Math.max(0, (g.scores[u] || 0) - 100);
      const l = String(x.l || '').toLowerCase(); if (/^[a-z]$/.test(l) && !g.tried.includes(l)) { votes[l] = (votes[l] || 0) + 1; first[l] = Math.min(first[l] || Infinity, x.t || 0); }
    }
    if (solver) { g.scores[solver.u] = (g.scores[solver.u] || 0) + 1000 + 100 * this.shown(g).filter(c => c === '_').length; g.tried = [...new Set([...g.tried, ...w])]; return H.phase('reveal', { auto: 6, view: { n: g.i + 1, of: g.words.length, msg: `${nameOf(H.P, solver.u)} solved it!`, ok: 1 } }); }
    let l = Object.keys(votes).sort((a, b) => votes[b] - votes[a] || first[a] - first[b])[0];
    if (!l) { const left = [...'etaoinsrhldcumfpgwybvkxjqz'].filter(c => !g.tried.includes(c)); l = left[0]; }
    g.tried.push(l);
    const hits = [...w].filter(c => c === l).length;
    if (hits) { for (const [u, x0] of Object.entries(obj(H.inputs))) if (String(obj(x0).l || '').toLowerCase() === l) g.scores[u] = (g.scores[u] || 0) + 100 * hits; }
    else g.miss++;
    g.msg = `${l.toUpperCase()}${votes[l] ? ` got ${votes[l]} vote${votes[l] === 1 ? '' : 's'}` : ' (nobody voted, so the computer picked)'}. ${hits ? `It’s in there ${hits === 1 ? 'once' : hits + ' times'}!` : 'Not in the word.'}`;
    const done = !this.shown(g).includes('_');
    if (done || g.miss >= 7) return H.phase('reveal', { auto: 6, view: { n: g.i + 1, of: g.words.length, msg: done ? 'The word is complete!' : 'Out of guesses!', ok: done ? 1 : 0 } });
    this.ask(H);
  },
  gallows(m) {
    const parts = ['<circle cx="150" cy="70" r="18"/>', '<path d="M150 88v52"/>', '<path d="M150 100l-24 22"/>', '<path d="M150 100l24 22"/>', '<path d="M150 140l-20 30"/>', '<path d="M150 140l20 30"/>', '<path d="M140 66h.1M160 66h.1M142 78q8 -6 16 0"/>'];
    return `<svg class="hgal" viewBox="0 0 220 210" aria-label="${m} of 7 misses"><path d="M30 196h120M60 196V20h90v32" class="pole"/>${parts.slice(0, m).join('')}</svg>`;
  },
  tv(S) {
    const g = S.g; this.fix(g); const v = S.view, wd = this.word(g), rev = S.phase === 'reveal';
    const letters = (rev ? [...wd.w] : this.shown(g)).map(c => `<span class="${c === '_' ? 'e' : ''}">${c === '_' ? '' : c.toUpperCase()}</span>`).join('');
    const wrong = g.tried.filter(c => !wd.w.includes(c)).map(c => c.toUpperCase()).join(' ');
    return `<div class="hwrap">${kicker(`Hangman · ${wd.c} · word ${v.n} of ${v.of}`)}${wd.clue ? `<p class="hclue">${esc(wd.clue)}</p>` : ''}<div class="hrow">${this.gallows(g.miss)}<div><div class="hword${wd.w.length > 9 ? ' long' : ''}">${letters}</div><p class="hwrong">${wrong ? `Not in it: <b>${wrong}</b>` : 'No misses yet'}</p></div></div><p class="pmsg big">${esc(rev ? `${v.msg} The word was ${wd.w.toUpperCase()}.` : v.msg || 'Everyone: pick a letter on your phone!')}</p></div>`;
  },
  phone(S, me, mine) {
    const g = S.g; this.fix(g); const v = S.view;
    if (S.phase === 'reveal') return lookTV(v.msg, `The word was ${this.word(g).w.toUpperCase()}.`);
    if (mine) return wait(mine.solve ? `You guessed “${mine.solve}”` : `You picked ${String(mine.l || '').toUpperCase()}`, 'Waiting for everyone…', 'check');
    const kb = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => `<div class="hkr">${[...r].map(c => `<button type="button" data-hl="${c}"${g.tried.includes(c) ? ' disabled' : ''}>${c.toUpperCase()}</button>`).join('')}</div>`).join('');
    return `<div class="pphone hphone"><h2>Pick a letter</h2>${this.word(g).clue ? `<p class="hpclue">${esc(this.word(g).clue)}</p>` : ''}<p class="hmini">${this.shown(g).map(c => c === '_' ? '_' : c.toUpperCase()).join(' ')}</p><div class="hkb">${kb}</div><form class="hsolve" id="hsolve"><input id="hsv" maxlength="20" autocomplete="off" placeholder="Know it? Type the word"><button class="go" type="submit">Solve</button></form><p class="psmall">A right solve is +1000. A wrong one is −100.</p></div>`;
  },
  bindPhone({ root, submit }) {
    const box = root.querySelector('.hphone'); if (!box) return;
    box.addEventListener('click', e => { const b = e.target.closest('[data-hl]'); if (b && !b.disabled) submit({ l: b.dataset.hl, t: Date.now() }); });
    const f = box.querySelector('#hsolve'); f.onsubmit = e => { e.preventDefault(); const s = f.querySelector('#hsv').value.trim(); if (s) submit({ solve: s, t: Date.now() }); };
  }
};

// ---------- Survey Trivia ("Riley's Trivia") ----------
// Everyone fills out a quick survey on their phone. Then the TV builds trivia questions from the answers.
// Answers are tidied (misspellings fixed, near-matches merged), and the finished survey is saved on this TV to replay later.
const SURVEY = [
  { id: 'food', ask: 'What’s your favorite food?', q: n => `What is ${n}’s favorite food?`, who: a => `Whose favorite food is ${a}?`, k: 'Pizza;Tacos;Spaghetti;Hamburger;Chicken nuggets;Mac and cheese;Sushi;Steak;Pancakes;Lasagna;Burritos;Hot dogs;Salad;Fried chicken' },
  { id: 'dessert', ask: 'What’s your favorite dessert or treat?', q: n => `What is ${n}’s favorite treat?`, who: a => `Whose favorite treat is ${a}?`, k: 'Ice cream;Chocolate chip cookies;Brownies;Cheesecake;Cupcakes;Donuts;Apple pie;Chocolate cake;Popsicles;Candy;Milkshakes;Churros' },
  { id: 'movie', ask: 'What’s your favorite movie?', q: n => `What is ${n}’s favorite movie?`, who: a => `Whose favorite movie is ${a}?`, k: 'Frozen;Toy Story;The Lion King;Star Wars;Moana;Encanto;Finding Nemo;The Incredibles;Avengers: Endgame;Spider-Man;Harry Potter;Cars;Up;Zootopia;The Princess Bride;Back to the Future' },
  { id: 'animal', ask: 'What’s your favorite animal?', q: n => `What is ${n}’s favorite animal?`, who: a => `Whose favorite animal is ${a}?`, k: 'Dog;Cat;Horse;Dolphin;Elephant;Panda;Penguin;Tiger;Lion;Giraffe;Monkey;Bunny;Sloth;Owl;Koala;Shark' },
  { id: 'color', ask: 'What’s your favorite color?', q: n => `What is ${n}’s favorite color?`, who: a => `Whose favorite color is ${a}?`, k: 'Blue;Red;Green;Purple;Pink;Yellow;Orange;Black;Teal;White;Gold' },
  { id: 'trip', ask: 'Where would you love to go on a trip?', q: n => `Where would ${n} love to go on a trip?`, who: a => `Who would love a trip to ${a}?`, k: 'Hawaii;Disneyland;Disney World;Paris;Japan;Italy;New York City;Alaska;Australia;Mexico;London;Yellowstone;The beach;Iceland' },
  { id: 'job', ask: 'What’s your dream job?', q: n => `What is ${n}’s dream job?`, who: a => `Whose dream job is ${a}?`, k: 'Teacher;Doctor;Astronaut;Veterinarian;Pilot;Chef;Artist;Engineer;YouTuber;Firefighter;Nurse;Scientist;Pro athlete;Singer;Video game designer' },
  { id: 'power', ask: 'If you could have one superpower, what would it be?', q: n => `What superpower would ${n} pick?`, who: a => `Who would pick the superpower ${a}?`, k: 'Flying;Invisibility;Super speed;Super strength;Teleporting;Reading minds;Time travel;Breathing underwater;Talking to animals;Shape-shifting' },
  { id: 'sport', ask: 'What’s your favorite sport or game to play?', q: n => `What does ${n} love to play?`, who: a => `Who loves to play ${a}?`, k: 'Soccer;Basketball;Baseball;Football;Volleyball;Tennis;Minecraft;Uno;Monopoly;Pickleball;Swimming;Chess;Tag;Hide and seek;Mario Kart' },
  { id: 'holiday', ask: 'What’s your favorite holiday?', q: n => `What is ${n}’s favorite holiday?`, who: a => `Whose favorite holiday is ${a}?`, k: 'Christmas;Halloween;Thanksgiving;Easter;Fourth of July;My birthday;New Year’s Eve;Valentine’s Day' },
  { id: 'breakfast', ask: 'What’s the best breakfast?', q: n => `What is ${n}’s favorite breakfast?`, who: a => `Who picks ${a} for breakfast?`, k: 'Pancakes;Waffles;Cereal;Eggs and bacon;French toast;Oatmeal;Cinnamon rolls;Breakfast burrito;Toast;Smoothie;Donuts' },
  { id: 'icecream', ask: 'What’s your favorite ice cream flavor?', q: n => `What is ${n}’s favorite ice cream flavor?`, who: a => `Whose favorite ice cream is ${a}?`, k: 'Chocolate;Vanilla;Cookies and cream;Mint chocolate chip;Strawberry;Cookie dough;Rocky road;Birthday cake;Moose tracks;Butter pecan' },
  { id: 'song', ask: 'What’s a song you love right now?', q: n => `Which song does ${n} love right now?`, who: a => `Who loves the song ${a}?`, k: 'Happy;Let It Go;Shake It Off;Don’t Stop Believin’;Uptown Funk;Bohemian Rhapsody;Firework;Count on Me;How Far I’ll Go;Can’t Stop the Feeling' },
  { id: 'pet', ask: 'If you could have any pet, what would it be?', q: n => `What pet would ${n} want?`, who: a => `Who would want a pet ${a}?`, k: 'Puppy;Kitten;Horse;Bunny;Parrot;Hamster;Turtle;Lizard;Goldfish;Pig;Llama;Hedgehog' }
].map(x => ({ ...x, known: x.k.split(';') }));
const SV = id => SURVEY.find(x => x.id === id);
const SURVEY_SAVE = 'gn-survey-last';
const survey = {
  id: 'survey', name: 'Survey Trivia', color: '#d9488b',
  blurb: 'Everyone answers a quick survey on their phone. Then the TV quizzes you on each other: “What is Riley’s favorite food?”',
  settings: [{ k: 'title', label: 'Name', text: 'Our Trivia', max: 32 }, { k: 'len', label: 'Survey', opts: [[5, 'Quick: 5 questions'], [8, 'Longer: 8 questions'], [0, 'Replay the last survey']], def: 5 }, { k: 'n', label: 'Questions', opts: [[10, '10'], [15, '15'], [20, '20']], def: 10 }],
  check: (C, ps) => ps.length < 2 ? 'Needs at least 2 players.' : '',
  start(H, o) {
    const title = String(o.title || '').trim().slice(0, 32) || 'Our Trivia';
    if (+o.len === 0) {
      let last = null; try { last = JSON.parse(localStorage.getItem(SURVEY_SAVE) || 'null'); } catch (e) {}
      if (last && arr(last.rows).length) { H.S.g = { title: last.title || title, qids: arr(last.qids), rows: arr(last.rows), scores: {}, i: 0, qs: [] }; return this.build(H, +o.n || 10); }
    }
    const qids = shuffle(SURVEY.map(x => x.id)).slice(0, +o.len || 5);
    H.S.g = { title, qids, rows: [], scores: {}, i: 0, qs: [], n: +o.n || 10 };
    H.phase('fill', { dur: 30 + 25 * qids.length, expect: H.online().map(p => p.uid), view: { title, qids } });
  },
  // turn the finished surveys into questions
  build(H, n) {
    const g = H.S.g, rows = arr(g.rows), here = Object.fromEntries(H.online().map(p => [String(p.name).toLowerCase(), p.uid]));
    const cand = [];
    for (const r of rows) for (const qid of arr(g.qids)) {
      const sv = SV(qid), a = obj(r.a)[qid]; if (!sv || !a) continue;
      const otherAns = rows.filter(x => x !== r).map(x => obj(x.a)[qid]).filter(Boolean);
      const wrong = [];
      for (const w of shuffle(otherAns).concat(shuffle(sv.known))) if (!near(w, a) && !wrong.some(x => near(x, w))) { wrong.push(w); if (wrong.length === 3) break; }
      if (wrong.length < 3) continue;
      // "who" questions: only when the answer is unique to this person and there are 3+ people
      const same = rows.filter(x => near(obj(x.a)[qid], a));
      const kind = rows.length >= 3 && same.length === 1 && Math.random() < .35 ? 'who' : 'what';
      if (kind === 'who') {
        const names = shuffle(rows.filter(x => x !== r).map(x => x.name)).slice(0, 3);
        const opts = shuffle([r.name, ...names]);
        cand.push({ q: sv.who(a), opts, a: opts.indexOf(r.name), about: r.name, subj: here[String(r.name).toLowerCase()] || '', kind, qid });
      } else {
        const opts = shuffle([a, ...wrong]);
        cand.push({ q: sv.q(r.name), opts, a: opts.indexOf(a), about: r.name, subj: here[String(r.name).toLowerCase()] || '', kind, qid });
      }
    }
    // spread the questions over people: take one per person in turns
    const by = {}; for (const c of shuffle(cand)) (by[c.about] = by[c.about] || []).push(c);
    const qs = []; let left = true;
    while (qs.length < n && left) { left = false; for (const k of shuffle(Object.keys(by))) { const c = by[k].shift(); if (c) { qs.push(c); left = true; if (qs.length >= n) break; } } }
    g.qs = qs; g.i = 0;
    if (!qs.length) return H.phase('empty', { auto: 8, view: { title: g.title } });
    try { localStorage.setItem(SURVEY_SAVE, JSON.stringify({ title: g.title, qids: g.qids, rows, at: Date.now() })); } catch (e) {}
    H.phase('ready', { auto: 5, view: { title: g.title, n: qs.length, people: rows.length } });
  },
  ask(H) { const g = H.S.g, q = g.qs[g.i]; H.phase('ask', { dur: T.ask, expect: others(H, q.subj), view: { title: g.title, n: g.i + 1, of: g.qs.length, q: q.q, opts: q.opts, subj: q.subj, about: q.about, kind: q.kind, t0: H.now() } }); },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'fill') {
      const known = {}; for (const qid of arr(g.qids)) known[qid] = [];
      for (const [u, v0] of Object.entries(obj(H.inputs))) {
        const v = obj(v0), name = nameOf(H.P, u), a = {};
        for (const qid of arr(g.qids)) {
          const sv = SV(qid); if (!sv) continue;
          // merge with what others already typed, then with the common answers, so "piza" and "Pizza" become one
          const t = tidy(v[qid], known[qid].concat(sv.known)); if (!t) continue;
          a[qid] = t; if (!known[qid].some(x => x === t)) known[qid].push(t);
        }
        if (Object.keys(a).length) g.rows.push({ name, a });
      }
      return this.build(H, g.n || 10);
    }
    if (S.phase === 'empty') return H.finish();
    if (S.phase === 'ready') return this.ask(H);
    if (S.phase === 'ask') {
      const q = g.qs[g.i], t0 = S.view.t0, pickers = q.opts.map(() => []), gains = {};
      for (const [u, v] of Object.entries(H.inputs)) {
        if (!v || v.a == null || !pickers[v.a] || u === q.subj) continue; pickers[v.a].push(u);
        if (v.a === q.a) { const p = speedPts(v.t, t0, T.ask); gains[u] = p; add(g, u, p); }
      }
      // the person it's about gets a bonus for each friend who knew
      const knew = Object.keys(gains).length; if (q.subj && knew) { add(g, q.subj, 100 * knew); gains[q.subj] = (gains[q.subj] || 0) + 100 * knew; }
      return H.phase('reveal', { auto: 7, view: { ...S.view, right: q.a, pickers, gains } });
    }
    if (S.phase === 'reveal') {
      if (g.i + 1 >= g.qs.length) return H.finish();
      if ((g.i + 1) % 5 === 0) return H.phase('scores', { auto: 6, view: { title: g.title } });
      g.i++; return this.ask(H);
    }
    if (S.phase === 'scores') { g.i++; return this.ask(H); }
  },
  tv(S, P) {
    const v = S.view, g = S.g || {};
    if (S.phase === 'fill') return `<div class="center">${kicker(v.title)}${big('Survey time!', 'huge')}<p class="sub">Answer the ${arr(v.qids).length} questions on your phone. Then we find out who knows who best.</p><ul class="svlist">${arr(v.qids).map(id => `<li>${esc((SV(id) || {}).ask || '')}</li>`).join('')}</ul></div>`;
    if (S.phase === 'empty') return `<div class="center">${kicker(v.title)}${big('Not enough answers yet', 'huge')}<p class="sub">Every question needs answers from at least one person. Try again with everyone answering.</p></div>`;
    if (S.phase === 'ready') return `<div class="center">${kicker(v.title)}${big(`${v.n} questions about ${v.people} of you!`, 'huge')}<p class="sub">Spelling is fixed for you. Answer fast for more points.</p></div>`;
    if (S.phase === 'ask') return `<div class="askwrap"><div class="asktop">${kicker(`${v.title} · ${v.n} of ${v.of}`)}${sayBtn()}</div>${big(v.q)}${optsTV(v.opts)}${v.subj && v.kind !== 'who' ? `<p class="sub">${esc(v.about)}, this one is about you!</p>` : ''}</div>`;
    if (S.phase === 'reveal') return `${kicker(`${v.title} · ${v.n} of ${v.of} · the answer`)}${big(v.q, 'small')}${optsTV(v.opts, { right: v.right, pickers: v.pickers, P })}${gainsList(v.gains, P, 18)}`;
    if (S.phase === 'scores') return rankTV(g.scores, P, v.title || 'Leaderboard');
  },
  phone(S, me, mine) {
    const v = S.view;
    if (S.phase === 'fill') {
      if (mine) return wait('Survey sent!', 'Waiting for everyone else…', 'check');
      const fields = arr(v.qids).map((id, k) => { const sv = SV(id); if (!sv) return ''; return `<div class="fcard"><label for="sv${k}">${esc(sv.ask)}</label><input id="sv${k}" name="${id}" maxlength="40" list="svl${k}" autocomplete="off" autocapitalize="sentences" autocorrect="on" spellcheck="true" enterkeyhint="${k < v.qids.length - 1 ? 'next' : 'send'}" placeholder="Type or pick an answer"><datalist id="svl${k}">${sv.known.map(x => `<option value="${esc(x)}">`).join('')}</datalist></div>`; }).join('');
      return `<form class="pform survey" data-form="survey"><p class="qk svt">${esc(v.title)}</p>${fields}<p class="err" role="alert"></p><button class="go big">Send my answers</button></form>`;
    }
    if (S.phase === 'ask') { if (v.subj === me) return lookTV('This one is about you!', 'Watch the TV. You get points for each friend who knows.'); return choicesPhone(v.opts, { mine, q: v.q }); }
    if (S.phase === 'reveal') {
      if (v.subj === me) { const p = obj(v.gains)[me]; return resultPhone(!!p, p, p ? 'Your friends know you!' : 'Nobody knew that one!', p ? 'They know you!' : 'A mystery!'); }
      const pts = obj(v.gains)[me]; const picked = arr(v.pickers).findIndex(a => arr(a).includes(me));
      return resultPhone(!!pts, pts, picked < 0 ? `No answer. It was ${v.opts[v.right]}.` : pts ? 'Faster right answers score more.' : `It was ${v.opts[v.right]}.`, picked < 0 ? 'Time’s up!' : '');
    }
    if (S.phase === 'ready') return lookTV(v.title, 'The questions are ready. Eyes on the TV!');
    if (S.phase === 'scores') return lookTV('Leaderboard!', standingP(S.g && S.g.scores, me));
    return lookTV();
  },
  validate(S, me, f) { if (S.phase === 'fill' && Object.values(f).filter(x => String(x).trim()).length < Math.min(3, arr(S.view.qids).length)) return 'Answer at least 3 questions, please.'; return ''; }
};

// ---------- Two Truths and a Lie ----------
// Everyone types two true things and one lie about themselves. Then the room votes on each person's lie.
const truths = {
  id: 'truths', name: 'Two Truths and a Lie', color: '#0f9d8a',
  blurb: 'Type two true things and one lie about yourself. Then everyone tries to spot each person’s lie.',
  settings: [{ k: 'n', label: 'People to guess', opts: [[99, 'Everyone'], [6, '6'], [10, '10']], def: 99 }],
  check: (C, ps) => ps.length < 3 ? 'Needs at least 3 players.' : '',
  start(H, o) { H.S.g = { order: [], sets: {}, i: 0, scores: {}, max: +o.n || 99 }; H.phase('write', { dur: 150, expect: H.online().map(p => p.uid), view: {} }); },
  ask(H) {
    const g = H.S.g, u = g.order[g.i], set = g.sets[u];
    H.phase('vote', { dur: 25, expect: others(H, u), view: { who: u, name: nameOf(H.P, u), opts: set.opts, n: g.i + 1, of: g.order.length, t0: H.now() } });
  },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'write') {
      for (const [u, v0] of Object.entries(obj(H.inputs))) {
        const v = obj(v0), t1 = tidy(v.t1), t2 = tidy(v.t2), l = tidy(v.l);
        if (!t1 || !t2 || !l) continue;
        const opts = shuffle([t1, t2, l]); g.sets[u] = { opts, lie: opts.indexOf(l) };
      }
      g.order = shuffle(Object.keys(g.sets)).slice(0, g.max); g.i = 0;
      if (!g.order.length) return H.finish();
      return this.ask(H);
    }
    if (S.phase === 'vote') {
      const u = S.view.who, set = g.sets[u], pickers = set.opts.map(() => []), gains = {}; let fooled = 0;
      for (const [p, v] of Object.entries(H.inputs)) {
        if (!v || v.a == null || !pickers[v.a] || p === u) continue; pickers[v.a].push(p);
        if (v.a === set.lie) { const pts = speedPts(v.t, S.view.t0, 25); gains[p] = pts; add(g, p, pts); } else fooled++;
      }
      if (fooled) { add(g, u, 300 * fooled); gains[u] = 300 * fooled; }
      return H.phase('reveal', { auto: 8, view: { ...S.view, right: set.lie, pickers, gains, fooled } });
    }
    if (S.phase === 'reveal') {
      if (g.i + 1 >= g.order.length) return H.finish();
      if ((g.i + 1) % 5 === 0) return H.phase('scores', { auto: 6, view: {} });
      g.i++; return this.ask(H);
    }
    if (S.phase === 'scores') { g.i++; return this.ask(H); }
  },
  tv(S, P) {
    const v = S.view;
    if (S.phase === 'write') return `<div class="center">${kicker('Two Truths and a Lie')}${big('Write two true things and one lie about yourself', 'huge')}<p class="sub">Make the lie believable! You score 300 for everyone you fool.</p></div>`;
    if (S.phase === 'vote') return `<div class="askwrap"><div class="asktop">${kicker(`${v.n} of ${v.of}`)}${sayBtn()}</div><div class="ttwho">${avatar(P[v.who], 'lg')}${big(`Which one is ${v.name}’s lie?`)}</div>${optsTV(v.opts)}</div>`;
    if (S.phase === 'reveal') return `${kicker(`${v.name}’s lie`)}${optsTV(v.opts, { right: v.right, pickers: v.pickers, P })}<p class="sub">${v.fooled ? `${esc(v.name)} fooled ${v.fooled} ${v.fooled === 1 ? 'person' : 'people'}!` : `Nobody was fooled by ${esc(v.name)}!`}</p>${gainsList(v.gains, P, 18)}`;
    if (S.phase === 'scores') return rankTV(S.g.scores, P, 'Leaderboard');
  },
  phone(S, me, mine) {
    const v = S.view;
    if (S.phase === 'write') return mine ? wait('Locked in!', 'Waiting for everyone else…', 'check') : formPhone('truths', [
      { id: 't1', name: 't1', max: 80, kick: 'True thing #1', label: 'Something true about you', ph: 'I have been to Hawaii' },
      { id: 't2', name: 't2', max: 80, kick: 'True thing #2', label: 'Another true thing', ph: 'I can play the piano' },
      { id: 'l', name: 'l', max: 80, kick: 'The lie', label: 'Something that is NOT true', ph: 'I once met a real astronaut' }], 'Send');
    if (S.phase === 'vote') { if (v.who === me) return lookTV('This one is yours!', 'Watch everyone guess. Keep a straight face!'); return choicesPhone(v.opts, { mine, q: `Which one is ${v.name}’s lie?` }); }
    if (S.phase === 'reveal') {
      if (v.who === me) { const p = obj(v.gains)[me]; return resultPhone(!!p, p, p ? `You fooled ${v.fooled}!` : 'Everyone saw through it!', p ? 'Sneaky!' : 'Busted!'); }
      const pts = obj(v.gains)[me]; return resultPhone(!!pts, pts, pts ? 'You spotted the lie!' : `The lie was “${v.opts[v.right]}”.`, pts ? 'Got it!' : 'Fooled you!');
    }
    if (S.phase === 'scores') return lookTV('Leaderboard!', standingP(S.g && S.g.scores, me));
    return lookTV();
  },
  validate(S, me, f) { if (S.phase === 'write' && (!f.t1 || !f.t2 || !f.l)) return 'Fill in all three, please.'; return ''; }
};


// ---------- Sound Mash ----------
// A judge picks a funny prompt. Everyone else picks two sounds from their hand to match it.
// The TV plays every pair, then the judge picks the best one. Sounds are in sfx/ (see sounds.js).
const MASH_PROMPTS = ['A robot learning to dance', 'Grandpa’s car on a cold morning', 'What a cat dreams about', 'A sneaky ninja who keeps tripping', 'The first day of school for a dinosaur', 'A superhero landing badly', 'What happens when you open the fridge at midnight', 'A wizard’s spell going wrong', 'The world’s worst magic trick', 'An alien ordering pizza', 'Dad trying to fix the sink', 'A snowman melting in slow motion', 'A pirate finding treasure', 'Santa getting stuck in the chimney', 'A baby’s first steps', 'A spaceship running out of gas', 'Mom finding the cookie jar empty', 'A chicken crossing a very busy road', 'A ghost who is scared of people', 'A goldfish’s exciting day', 'The dog after the vet', 'A princess sneezing', 'Your stomach during church', 'A race car that only goes backwards', 'Someone stepping on a LEGO', 'The world’s loudest library', 'A frog winning a talent show', 'Waking up on Christmas morning', 'The microwave popcorn is almost done', 'A ballerina elephant', 'A haunted video game', 'A monster under the bed who is very polite', 'A grandma on a skateboard', 'The last cookie on the plate', 'A volcano with hiccups', 'A sleepover at midnight', 'The teacher just left the room', 'A knight in squeaky armor', 'A bird learning to fly', 'A cowboy riding a tiny horse', 'A shark at the dentist', 'Morning in a house with 12 kids', 'The wifi just went out', 'A bee who lost its buzz', 'A really dramatic sneeze', 'A turtle in a race', 'What penguins do when nobody is watching', 'The family road trip, hour six', 'A genie popping out of a lamp', 'An octopus playing the drums', 'A cow learning to skateboard', 'Brushing a dragon’s teeth', 'The vacuum cleaner wakes up', 'A dog seeing snow for the first time', 'Grandma’s secret dance move', 'A rocket made of spaghetti', 'The bathtub drain at night', 'Opening a jar that won’t open', 'A dinosaur sneezing', 'Trying to be quiet at a sleepover', 'A clumsy waiter with too many plates', 'The world’s slowest race', 'A robot falling in love', 'A haunted refrigerator', 'Your little brother’s band practice', 'A mouse in a fancy restaurant', 'Opening presents too fast', 'A wizard with the hiccups', 'The fish tank at midnight', 'A baby elephant’s first bath', 'A spaceship landing in the backyard', 'Dad’s alarm clock', 'A cat chasing a laser', 'A burp in a quiet church', 'A kangaroo on a trampoline', 'Riding the world’s bumpiest bus', 'A squirrel stealing a whole pizza', 'A sneaky snack at bedtime', 'The tooth fairy dropping your tooth', 'A really bad haircut', 'A dog that thinks it’s a cat', 'A ghost trying to tell a joke', 'A volcano at a birthday party', 'Grandpa’s old car starting up', 'A pirate with a cold', 'A monster making breakfast', 'Making a smoothie with no lid', 'The first snowball fight of the year', 'A chicken laying a golden egg', 'The loudest sneeze in history', 'A snail’s big adventure', 'Stepping in a puddle in new shoes', 'Bath time for a very dirty dog', 'A tiny dragon learning to roar', 'A knight losing a sword fight', 'The time machine is broken', 'Mom stepped on a toy', 'Waking up a bear', 'A wobbly tooth finally comes out', 'The last day of summer'];
const mash = {
  id: 'mash', name: 'Sound Mash', color: '#f06d2f',
  blurb: 'A judge picks a funny prompt. Everyone else gets 6 new sounds and plays two that fit it. The TV plays them all, and the judge gives a trophy to the best one.',
  settings: [{ k: 'win', label: 'Play until', opts: [[3, 'First to 3 trophies'], [5, 'First to 5 trophies'], [0, 'Everyone judges once']], def: 3 }],
  check: (C, ps) => ps.length < 3 ? 'Needs at least 3 players.' : '',
  fix(g) { g.order = arr(g.order); g.subs = arr(g.subs); g.hands = obj(g.hands); g.scores = obj(g.scores); g.tro = obj(g.tro); g.sdeck = arr(g.sdeck); g.fresh = obj(g.fresh); },
  start(H, o) {
    const order = shuffle(H.online().map(p => p.uid));
    H.S.g = { order, i: 0, win: +o.win || 0, scores: {}, tro: {}, deck: shuffle(MASH_PROMPTS), sdeck: [], hands: {}, fresh: {}, subs: [] };
    this.pick(H);
  },
  // everyone gets 6 new sounds each round from the shuffled sound deck (no repeats until it runs out)
  deal(g, u) {
    const hand = [], got = [], first = true; // a fresh hand of 6 every round
    while (hand.length < 6) {
      if (!g.sdeck.length) g.sdeck = shuffle(SOUNDS.map(s => s.id));
      const id = g.sdeck.pop(); if (hand.includes(id)) { if (g.sdeck.every(x => hand.includes(x))) break; continue; }
      hand.push(id); got.push(id);
    }
    g.hands[u] = hand; g.fresh[u] = first ? [] : got;
  },
  judgeOf(H) {
    const g = H.S.g, on = new Set(H.online().map(p => p.uid));
    for (let k = 0; k < g.order.length; k++) { const u = g.order[(g.i + k) % g.order.length]; if (on.has(u)) return u; }
    return g.order[g.i % g.order.length];
  },
  pick(H) {
    const g = H.S.g; this.fix(g); const judge = this.judgeOf(H);
    if (g.deck.length < 2) g.deck = shuffle(MASH_PROMPTS);
    const choices = [g.deck.pop(), g.deck.pop()];
    const of = g.win ? 0 : g.order.length;
    H.phase('pick', { dur: 20, expect: [judge], view: { judge, choices, n: g.i + 1, of } });
  },
  next(H) {
    const S = H.S, g = S.g; this.fix(g);
    if (S.phase === 'pick') {
      const judge = S.view.judge, v = obj(H.inputs[judge]), prompt = S.view.choices[v.a === 0 || v.a === 1 ? v.a : Math.floor(Math.random() * 2)]; // no pick in time: a random one
      const players = others(H, judge); for (const u of players) this.deal(g, u);
      return H.phase('make', { dur: 50, expect: players, view: { judge, prompt, n: S.view.n, of: S.view.of } });
    }
    if (S.phase === 'make') {
      const subs = [];
      for (const [u, v0] of Object.entries(obj(H.inputs))) {
        const s = arr(obj(v0).s), hand = arr(g.hands[u]);
        if (s.length === 2 && s[0] !== s[1] && s.every(x => hand.includes(x))) { subs.push({ u, s }); g.hands[u] = hand.filter(x => !s.includes(x)); }
      }
      // anyone who didn't pick in time gets two random sounds from their own hand
      for (const u of Object.keys(obj(S.expect))) {
        const hand = arr(g.hands[u]); if (subs.some(x => x.u === u) || hand.length < 2 || !H.P[u] || H.P[u].online === false) continue;
        const s = shuffle(hand).slice(0, 2); subs.push({ u, s }); g.hands[u] = hand.filter(x => !s.includes(x));
      }
      g.subs = shuffle(subs);
      if (!g.subs.length) return H.phase('reveal', { auto: 6, view: { ...S.view, subs: [], win: -1, none: 1 } });
      const len = g.subs.reduce((t, x) => t + pairLen(x.s[0], x.s[1]) + 1.2, 0);
      return H.phase('play', { auto: Math.ceil(len + 2), view: { ...S.view, subs: g.subs.map(x => ({ s: x.s })) } });
    }
    if (S.phase === 'play') return H.phase('judge', { dur: 40, expect: [S.view.judge], view: { ...S.view } });
    if (S.phase === 'judge') {
      const v = obj(H.inputs[S.view.judge]); let win = v.a != null && g.subs[v.a] ? v.a : -1, auto = 0;
      if (win < 0) { win = Math.floor(Math.random() * g.subs.length); auto = 1; }
      const w = g.subs[win]; add(g, w.u, 1000); g.tro[w.u] = (g.tro[w.u] || 0) + 1;
      return H.phase('reveal', { auto: 10, view: { ...S.view, subs: g.subs.map(x => ({ s: x.s, u: x.u })), win, auto, gains: { [w.u]: 1000 }, tro: { ...g.tro } } });
    }
    if (S.phase === 'reveal') {
      g.i++;
      const top = Math.max(0, ...Object.values(g.tro));
      if ((g.win && top >= g.win) || (!g.win && g.i >= g.order.length) || g.i >= g.order.length * 8) {
        this.finale(H);
        return;
      }
      return this.pick(H);
    }
    if (S.phase === 'scores') return this.pick(H);
  },
  // the end of the game: a clear winner (or a tie) is said out loud on the TV
  finale(H) {
    const t = obj(H.S.g.tro), top = Math.max(0, ...Object.values(t)), best = Object.keys(t).filter(u => t[u] === top && top);
    H.finish(); H.S.view.kick = best.length === 1 ? 'We have a winner!' : best.length ? 'It’s a tie!' : '';
    if (best.length) H.S.view.champ = best.length > 1 ? `${best.map(u => nameOf(H.P, u)).join(' & ')} have ${pTrophies(top)} each` : `${nameOf(H.P, best[0])} wins with ${pTrophies(top)}!`;
  },
  end(H) { this.finale(H); },
  onFinal(S) {
    mashShown = S.key; const k = obj(S.view).kick; if (!k) return;
    const roll = play('drumroll', .3, .55); const said = play(k[0] === 'W' ? 'w_winner' : 'w_tie', roll + .4, 1);
    play('cheer', roll + .4 + said + .1, .8);
  },
  troTV(g, P, tro) {
    const t = obj(tro), us = arr(g.order).slice().sort((a, b) => (t[b] || 0) - (t[a] || 0));
    return `<ul class="mtro">${us.map(u => `<li>${avatar(P[u], 'sm')}<span>${esc(nameOf(P, u))}</span><b>${'🏆'.repeat(Math.min(t[u] || 0, 6)) || '<i>–</i>'}</b></li>`).join('')}</ul>`;
  },
  pairHTML(x, i, P, { win = -1, show = false } = {}) {
    return `<li id="mash${i}" data-s="${x.s[0]},${x.s[1]}" class="mpair${i === win ? ' win' : ''}" style="--ac:${ANS[i % 10].c}"><b>${ANS[i % 10].k}</b><span class="ms">${soundEmoji(x.s[0])} ${esc(soundName(x.s[0]))}</span><i>+</i><span class="ms">${soundEmoji(x.s[1])} ${esc(soundName(x.s[1]))}</span>${show && x.u ? `<em>${avatar(P[x.u], 'sm')}${esc(nameOf(P, x.u))}</em>` : ''}</li>`;
  },
  tv(S, P) {
    preloadAll();
    const v = S.view, g = S.g || {};
    if (S.phase === 'pick') return `<div class="center">${kicker(`Sound Mash · round ${v.n}${v.of ? ` of ${v.of}` : ''}${g.win ? ` · first to ${g.win} 🏆` : ''}`)}<div class="ttwho">${avatar(P[v.judge], 'lg')}${big(`${nameOf(P, v.judge)} is the judge!`, 'huge')}</div><p class="sub">${esc(nameOf(P, v.judge))}, pick a prompt on your phone.</p></div>`;
    if (S.phase === 'make') return `<div class="center">${kicker(`Judge: ${nameOf(P, v.judge)}`)}${big(v.prompt, 'huge')}<p class="sub">Everyone else: pick two sounds that fit. Tap a sound on your phone to hear it first. If time runs out, you get two random ones!</p></div>`;
    if (S.phase === 'play' || S.phase === 'judge') {
      if (S.phase === 'play' && mashShown !== S.key) { mashShown = S.key; setTimeout(() => mashShow(arr(v.subs)), 700); }
      return `${kicker(S.phase === 'play' ? 'Listen!' : `${nameOf(P, v.judge)}, pick the best one on your phone`)}${big(v.prompt, 'small')}<ol class="mpairs">${arr(v.subs).map((x, i) => this.pairHTML(x, i, P)).join('')}</ol>${S.phase === 'judge' ? '<button class="ghost say" id="mashagain">Play them again</button>' : ''}`;
    }
    if (S.phase === 'reveal') {
      if (v.none) return `<div class="center">${big('Nobody picked sounds!', 'huge')}<p class="sub">On to the next round.</p></div>`;
      const w = arr(v.subs)[v.win];
      if (w && mashShown !== S.key) { const k = mashShown = S.key; setTimeout(() => { if (mashShown === k) playPair(w.s[0], w.s[1]); }, 500); }
      return `${kicker(v.auto ? 'The judge didn’t pick, so the computer did' : `${nameOf(P, v.judge)} picked`)}${big(v.prompt, 'small')}<ol class="mpairs">${arr(v.subs).map((x, i) => this.pairHTML(x, i, P, { win: v.win, show: true })).join('')}</ol>${w ? `<p class="sub">${esc(nameOf(P, w.u))} gets a trophy! 🏆</p>` : ''}${this.troTV(g, P, v.tro || g.tro)}`;
    }
    if (S.phase === 'scores') return rankTV(g.scores, P, 'Leaderboard');
  },
  phone(S, me, mine, P) {
    const v = S.view, g = S.g || {};
    if (S.phase === 'pick') {
      if (v.judge !== me) return waitWho(P && P[v.judge], `${nameOf(P || {}, v.judge)} is the judge`, 'They’re picking a prompt…');
      return choicesPhone(arr(v.choices), { mine, q: 'You’re the judge! Pick a prompt:' });
    }
    if (S.phase === 'make') {
      if (v.judge === me) return lookTV('You’re the judge!', `Everyone is picking sounds for “${v.prompt}”.`);
      if (mine) return wait('Sounds locked in!', 'Listen on the TV soon…', 'check');
      const hand = arr(obj(g.hands)[me]);
      return `<div class="pphone mphone"><p class="qk">Pick 2 sounds for</p><h2 class="mprompt">${esc(v.prompt)}</h2><p class="psmall">Tap ▶ to hear a sound. Tap a sound’s name to pick it. Order matters!</p><div class="mhand">${hand.map(id => `<div class="mcard" data-snd="${id}"><button type="button" class="mplay" data-hear="${id}" aria-label="Hear ${esc(soundName(id))}">▶</button><button type="button" class="mpick" data-pick="${id}"><span class="me">${soundEmoji(id)}</span>${esc(soundName(id))}${arr(obj(g.fresh)[me]).includes(id) ? '<small class="mnew">NEW</small>' : ''}<em></em></button></div>`).join('')}</div><div class="mbar"><button type="button" class="ghost" id="mhearpair" disabled>Hear my pair</button><button type="button" class="go big" id="msend" disabled>Send my 2 sounds</button></div></div>`;
    }
    if (S.phase === 'play') return lookTV('Listen to the TV!', v.judge === me ? 'Pick your favorite next.' : 'Can you tell which one is yours?');
    if (S.phase === 'judge') {
      if (v.judge !== me) return lookTV('The judge is choosing…', 'Fingers crossed!');
      if (mine) return wait('Picked!', 'Look at the TV.', 'check');
      return `<div class="pphone mphone"><p class="qk">You’re the judge</p><h2 class="mprompt">${esc(v.prompt)}</h2><p class="psmall">Tap ▶ to hear a pair again on your phone. Then pick the best one.</p><div class="mhand">${arr(v.subs).map((x, i) => `<div class="mcard"><button type="button" class="mplay" data-hearpair="${x.s[0]},${x.s[1]}" aria-label="Hear pair ${ANS[i % 10].k}">▶</button><button type="button" class="mpick" data-choice="${i}" style="--ac:${ANS[i % 10].c}"><b class="mk">${ANS[i % 10].k}</b>${soundEmoji(x.s[0])} ${esc(soundName(x.s[0]))} + ${soundEmoji(x.s[1])} ${esc(soundName(x.s[1]))}</button></div>`).join('')}</div></div>`;
    }
    if (S.phase === 'reveal') { const p = obj(v.gains)[me]; return p ? resultPhone(true, p, 'Your sounds won a trophy! 🏆', 'Winner!') : lookTV(v.none ? 'Next round!' : 'See who won on the TV!'); }
    if (S.phase === 'scores') return lookTV('Leaderboard!', standingP(g.scores, me));
    return lookTV();
  },
  bindPhone({ root, submit, S }) {
    const box = root.querySelector('.mphone'); if (!box) return;
    box.querySelectorAll('[data-snd]').forEach(el => loadSound(el.dataset.snd));
    box.querySelectorAll('[data-hearpair]').forEach(el => el.dataset.hearpair.split(',').forEach(loadSound));
    let picked = [];
    const sync = () => {
      for (const c of box.querySelectorAll('.mcard[data-snd]')) { const k = picked.indexOf(c.dataset.snd); c.classList.toggle('on', k >= 0); const em = c.querySelector('em'); if (em) em.textContent = k >= 0 ? (k ? '2nd' : '1st') : ''; }
      const s = box.querySelector('#msend'), h = box.querySelector('#mhearpair'); if (s) s.disabled = picked.length !== 2; if (h) h.disabled = picked.length !== 2;
    };
    box.addEventListener('click', e => {
      const hear = e.target.closest('[data-hear]'); if (hear) { play(hear.dataset.hear); return; }
      const hp = e.target.closest('[data-hearpair]'); if (hp) { const [a, b] = hp.dataset.hearpair.split(','); playPair(a, b); return; }
      const pk = e.target.closest('[data-pick]');
      if (pk) { const id = pk.dataset.pick; const k = picked.indexOf(id); if (k >= 0) picked.splice(k, 1); else { if (picked.length === 2) picked.shift(); picked.push(id); play(id); } sync(); return; }
      if (e.target.closest('#mhearpair') && picked.length === 2) { playPair(picked[0], picked[1]); return; }
      if (e.target.closest('#msend') && picked.length === 2) submit({ s: picked.slice(), t: Date.now() });
    });
  }
};
let mashShown = '';
const pTrophies = n => `${n} ${n === 1 ? 'trophy' : 'trophies'}`;
// the TV plays each pair in turn and lights up its row
function mashShow(subs) {
  let t = 0;
  subs.forEach((x, i) => {
    setTimeout(() => { document.querySelectorAll('.mpair.now').forEach(el => el.classList.remove('now')); const el = document.getElementById('mash' + i); if (el) el.classList.add('now'); playPair(x.s[0], x.s[1]); }, t * 1000);
    t += pairLen(x.s[0], x.s[1]) + 1.2;
  });
  setTimeout(() => document.querySelectorAll('.mpair.now').forEach(el => el.classList.remove('now')), t * 1000);
}

if (typeof document !== 'undefined') document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#mashagain')) mashShow([...document.querySelectorAll('.mpair')].map(li => ({ s: (li.dataset.s || '').split(',') })).filter(x => x.s.length === 2)); });

// ---------- Memory Match ----------
// Cards lie face down on the TV, numbered. On your turn, tap two numbers on your phone. A pair = points and you go again.
const MCOLS = { 8: 8, 12: 8, 18: 9 };
const match = {
  id: 'match', name: 'Memory Match', color: '#2a9bd6',
  blurb: 'Cards lie face down on the TV. On your turn, tap two card numbers on your phone. Find a pair to score and go again!',
  settings: [{ k: 'theme', label: 'Pictures', opts: ART_OPTS, def: 'christmas' }, { k: 'pairs', label: 'Cards', opts: [[8, '16 cards'], [12, '24 cards'], [18, '36 cards']], def: 12 }],
  check: () => '',
  fix(g) { g.cards = arr(g.cards); g.got = arr(g.got); g.seen = arr(g.seen); g.order = arr(g.order); g.up = arr(g.up); g.scores = obj(g.scores); g.pairs = obj(g.pairs); },
  start(H, o) {
    const theme = ART[o.theme] ? o.theme : 'christmas', n = [8, 12, 18].includes(+o.pairs) ? +o.pairs : 12;
    const items = shuffle(artOf(theme).items.map((_, i) => i)).slice(0, n);
    const cards = shuffle(items.concat(items));
    const order = shuffle(H.online().map(p => p.uid));
    H.S.g = { theme, cards, got: cards.map(() => 0), order, turn: 0, up: [], scores: {}, pairs: {}, msg: '' };
    this.go(H);
  },
  who(H) { const g = H.S.g, on = new Set(H.online().map(p => p.uid)); for (let k = 0; k < g.order.length; k++) { const u = g.order[(g.turn + k) % g.order.length]; if (on.has(u)) { g.turn = (g.turn + k) % g.order.length; return u; } } return g.order[g.turn % g.order.length]; },
  go(H) { const g = H.S.g, who = this.who(H); H.phase('flip', { dur: 20, expect: [who], view: { who, n: g.got.filter(Boolean).length / 2 + 1, of: g.cards.length / 2 } }); },
  next(H) {
    const S = H.S, g = S.g; this.fix(g);
    if (S.phase === 'flip') {
      const who = S.view.who, free = g.cards.map((_, i) => i).filter(i => !g.got[i] && !g.up.includes(i));
      const a = obj(H.inputs[who]).a, i = free.includes(a) ? a : free[Math.floor(Math.random() * free.length)];
      g.up = g.up.concat([i]); g.seen = [...new Set(arr(g.seen).concat([i]))];
      if (g.up.length < 2) return H.phase('flip', { dur: 20, expect: [who], view: { ...S.view } });
      const [x, y] = g.up, hit = g.cards[x] === g.cards[y];
      if (hit) { g.got[x] = who; g.got[y] = who; add(g, who, 300); g.pairs[who] = (g.pairs[who] || 0) + 1; }
      return H.phase('look', { auto: hit ? 2.5 : 3, view: { who, hit: hit ? 1 : 0, gains: hit ? { [who]: 300 } : {} } });
    }
    if (S.phase === 'look') {
      const hit = S.view.hit; g.up = [];
      if (g.got.every(Boolean)) {
        const best = Math.max(...Object.values(g.pairs)), top = Object.keys(g.pairs).filter(u => g.pairs[u] === best);
        top.forEach(u => add(g, u, 500));
        H.finish(); H.S.view.champ = top.length > 1 ? `A tie! ${top.map(u => nameOf(H.P, u)).join(' & ')} found ${best} pairs each` : `${nameOf(H.P, top[0])} found the most pairs (${best})!`; return;
      }
      if (!hit) g.turn = (g.turn + 1) % g.order.length;
      return this.go(H);
    }
  },
  cardHTML(g, i, { tag = 'span', attrs = '' } = {}) {
    const up = g.up.includes(i), got = g.got[i];
    if (up || got) { HT = g.theme; return hCard(g.cards[i] * 4 + (g.cards[i] % 4), (got ? 'got ' : 'up ') + 'flip', tag, attrs); }
    return `<${tag} class="hcard back mnum"${tag === 'button' ? ' type="button"' : ''}${attrs}><b>${i + 1}</b></${tag}>`;
  },
  tv(S, P) {
    const g = S.g, v = S.view; this.fix(g);
    const cols = MCOLS[g.cards.length / 2] || 8;
    const ppl = g.order.map(u => `<li class="${u === v.who ? 'now' : ''}">${avatar(P[u], 'sm')}<span class="nm">${esc(nameOf(P, u))}</span><b>${g.pairs[u] || 0}</b></li>`).join('');
    const line = S.phase === 'look' ? (v.hit ? `${nameOf(P, v.who)} found a pair! Go again!` : 'Not a match. Remember them!') : `${nameOf(P, v.who)}’s turn: ${g.up.length ? 'pick one more card' : 'pick two cards'} on your phone`;
    return `<div class="mmwrap" style="${artVars(g.theme)}"><div class="mmboard"><p class="mmline${S.phase === 'look' && v.hit ? ' hit' : ''}">${esc(line)}</p><div class="mmgrid" style="--cols:${cols};--rows:${Math.ceil(g.cards.length / cols)}">${g.cards.map((_, i) => this.cardHTML(g, i)).join('')}</div></div><ul class="mmppl${g.order.length > 10 ? ' many' : ''}"><li class="hd">Pairs</li>${ppl}</ul></div>`;
  },
  phone(S, me, mine, P = {}) {
    const g = S.g, v = S.view; this.fix(g);
    if (S.phase === 'look') { const p = obj(v.gains)[me]; return p ? resultPhone(true, p, 'You found a pair! Go again!', 'Match!') : lookTV(v.hit ? `${nameOf(P, v.who)} found a pair!` : 'Not a match', 'Remember where they are!'); }
    if (v.who !== me) return waitWho(P[v.who], `${nameOf(P, v.who)}’s turn`, `Watch the TV and remember the cards! You have ${g.pairs[me] || 0} pairs.`);
    if (mine) return wait('Flipping…', 'Look at the TV!', 'check');
    return `<div class="pphone mmphone" style="${artVars(g.theme)}"><h2>Your turn!</h2><p class="pline">${g.up.length ? 'Pick one more card' : 'Pick two cards'}. The numbers match the TV.</p><div class="mmgrid ph" style="--cols:${g.cards.length > 24 ? 6 : 4}">${g.cards.map((_, i) => g.got[i] || g.up.includes(i) ? this.cardHTML(g, i) : this.cardHTML(g, i, { tag: 'button', attrs: ` data-choice="${i}"` })).join('')}</div></div>`;
  }
};

// ---------- Name That Idea (PsychToons study books) ----------
// A definition from the study books appears; everyone picks the idea it describes. Wrong choices come from the same chapter.
const idea = Object.assign(Object.create(trivia), {
  id: 'idea', name: 'Name That Idea', color: '#c94f97',
  blurb: 'A definition from the PsychToons study books. Everyone picks which idea it describes. Faster right answers score more.',
  settings: [{ k: 'ch', label: 'Chapter', opts: [['all', 'All chapters'], ['change', 'Discipline & Change'], ['mind', 'Learn & Think'], ['steady', 'Calm & Strength'], ['people', 'People'], ['life', 'Your Own Path']], def: 'all' }, { k: 'n', label: 'Questions', opts: [[10, '10'], [15, '15'], [20, '20']], def: 10 }],
  check: C => arr(C.ideas).length >= 8 ? '' : 'The ideas are still loading.',
  start(H, o) {
    const all = arr(H.C.ideas), pool = o.ch && o.ch !== 'all' ? all.filter(x => x.c === o.ch) : all, chs = obj(H.C.chapters);
    const qs = shuffle(pool).slice(0, +o.n || 10).map(x => {
      let wrong = shuffle(all.filter(y => y.c === x.c && y.t !== x.t)).slice(0, 3);
      if (wrong.length < 3) wrong = wrong.concat(shuffle(all.filter(y => y.t !== x.t && !wrong.includes(y))).slice(0, 3 - wrong.length));
      const opts = shuffle([x.t, ...wrong.map(y => y.t)]);
      return { q: `“${x.d}”`, opts, a: opts.indexOf(x.t), story: '', src: '', img: '', cal: null, cat: chs[x.c] || 'Name that idea', lvl: '' };
    });
    H.S.g = { qs, i: 0, scores: {} };
    this.intro(H);
  }
});

// ---------- Everyone votes (pick the next game, or one more topic, by phone vote; not on the menu) ----------
const vote = {
  id: 'vote', name: 'Everyone votes', color: '#f5a623', hidden: true, settings: [],
  blurb: 'Everyone votes on their phone. Most votes wins.',
  check: () => '',
  start(H, o) {
    const opts = arr(o.opts).slice(0, 10);
    H.S.g = { kind: o.kind, opts, then: o.then || null, scores: {} };
    H.phase('vote', { dur: 25, expect: H.online().filter(p => !p.bot).map(p => p.uid), view: { kind: o.kind, title: o.title, sub: o.sub || '', names: opts.map(x => x.name), em: opts.map(x => x.em || '') } });
  },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'vote') {
      const counts = g.opts.map(() => 0);
      for (const v of Object.values(H.inputs)) { const a = obj(v).a; if (a != null && counts[a] != null) counts[a]++; }
      const top = Math.max(...counts), tied = counts.map((c, i) => c === top ? i : -1).filter(i => i >= 0);
      return H.phase('won', { auto: 6, view: { ...S.view, counts, win: pick(tied), tie: tied.length > 1 && top > 0, none: top === 0 } });
    }
    if (S.phase === 'won') g.launch = { win: S.view.win };
  },
  tv(S) {
    const v = S.view, names = arr(v.names), em = arr(v.em), counts = arr(v.counts), won = S.phase === 'won';
    const tiles = names.map((n, i) => `<li class="vtile${won && i === v.win ? ' win' : ''}${won && i !== v.win ? ' lose' : ''}" style="--ac:${ANS[i].c}"><b>${ANS[i].k}</b>${em[i] ? `<span class="vem">${esc(em[i])}</span>` : ''}<span class="vnm">${esc(n)}</span>${won ? `<span class="vct">${counts[i] || 0} vote${counts[i] === 1 ? '' : 's'}</span>` : ''}</li>`).join('');
    if (!won) return `<div class="center vote">${kicker(v.kind === 'topic' ? 'Everyone votes · one more topic' : 'Everyone votes')}${big(v.title)}${v.sub ? `<p class="sub">${esc(v.sub)}</p>` : ''}<ul class="vtiles n${names.length}">${tiles}</ul></div>`;
    const line = v.none ? 'Nobody voted, so the TV picked' : v.tie ? 'It was a tie, so the TV picked' : 'Most votes';
    return `<div class="center vote">${kicker(line)}${big(`${em[v.win] ? em[v.win] + ' ' : ''}${names[v.win]}!`, 'huge')}<p class="sub">${v.kind === 'topic' ? 'Added to tonight’s topics. Starting the game…' : 'Starting it now…'}</p><ul class="vtiles n${names.length}">${tiles}</ul></div>`;
  },
  phone(S, me, mine) {
    const v = S.view, names = arr(v.names), em = arr(v.em);
    if (S.phase === 'vote') return choicesPhone(names.map((n, i) => (em[i] ? em[i] + ' ' : '') + n), { mine, q: v.title, kick: 'Vote! Most votes wins' });
    return lookTV(`${names[v.win]} wins the vote!`, v.kind === 'topic' ? 'It’s added to tonight’s topics.' : 'Get ready to play!');
  }
};
export const GAMES = { trivia, vote, mash, survey, truths, idea, fibs, quip, doodle, sketch, symbol, match, heaps, eights, fish, dots, four, hang, ...CARD_GAMES };
export const ORDER = ['trivia', 'survey', 'truths', 'mash', 'fibs', 'quip', 'doodle', 'sketch', 'symbol', 'idea', 'match', 'heaps', 'eights', 'fish', 'dots', 'four', 'hang', 'handfoot', 'spades', 'golf', 'war', 'lineup', 'speed'];

// ---------- Robot players ----------
// When someone plays alone (or there are too few people), the TV adds robot players.
// Each game can have bot(H, uid): what the robot sends this phase (undefined = use the default: tap a random choice).
export const BOT_NAMES = ['Robo Rex', 'Beep Bop', 'Sir Bolts'];
const BOT_FIBS = ['pickles', 'socks', 'bananas', 'spaghetti', 'penguins', 'pancakes', 'marshmallows', 'tacos', 'giraffes', 'bubble gum', 'rubber ducks', 'meatballs', 'cupcakes', 'jellybeans', 'popcorn', 'hamsters', 'waffles', 'balloons', 'noodles', 'llamas', 'Tuesday', 'purple', 'cheese', 'kazoos', 'robots'];
const BOT_QUIPS = ['Beep boop. That is a secret.', 'Ask my toaster, she knows.', 'Too many batteries', 'A very confused llama', 'Error 404: answer not found', 'Grandma, but faster', 'Spaghetti. Always spaghetti.', 'Dancing like nobody is watching', 'A sock with no partner', 'I plead the fifth sandwich', 'Whatever the dog did', 'Just add more glitter', 'A dramatic slow-motion sneeze', 'Three raccoons in a trench coat', 'The wifi password', 'A really loud whisper', 'Pancakes for dinner', 'My circuits say yes', 'Two left shoes', 'Something sticky'];
const BOT_TITLES = ['A potato with feelings', 'My robot cousin', 'A very sad noodle', 'Grandpa on vacation', 'A pizza in space', 'The world’s worst sandwich', 'A dog doing taxes', 'A happy blob', 'Bigfoot’s selfie', 'A haunted sock'];
const BOT_TRUTHS = ['I run on batteries', 'I have never eaten a vegetable', 'I can count to a million', 'I like the color silver', 'I go beep when I am happy', 'I am scared of magnets', 'I was built on a Tuesday', 'I have three screws in my elbow'];
const BOT_LIES = ['I can swim really well', 'I love taking baths', 'I have a pet cat named Rusty', 'I grew up on a farm', 'I am allergic to peanuts', 'I have been to the moon'];
const BOT_DOODLE = [[0, 1, 300, 330, 700, 330, 700, 700, 300, 700, 300, 330], [0, 1, 500, 330, 500, 200], [0, 1, 470, 190, 500, 160, 530, 190, 500, 220, 470, 190], [0, 1, 390, 430, 440, 430, 440, 480, 390, 480, 390, 430], [0, 1, 560, 430, 610, 430, 610, 480, 560, 480, 560, 430], [0, 1, 380, 590, 440, 620, 500, 590, 560, 620, 620, 590], [0, 1, 300, 480, 240, 520, 260, 560], [0, 1, 700, 480, 760, 520, 740, 560]];
export const isBot = (P, u) => !!(P[u] && P[u].bot);
// what a robot sends for the current phase, and how long it "thinks" first (seconds)
export function botMove(H, u) {
  const S = H.S, gm = GAMES[S.game]; if (!gm) return null;
  if (gm.bot) { const r = gm.bot(H, u); if (r !== undefined) return r; }
  if (S.expect && !obj(S.expect)[u]) return null;
  let html = ''; try { html = gm.phone(S, u, null, H.P) || ''; } catch (e) { return null; }
  const opts = [...html.matchAll(/<button[^>]*data-choice="(\d+)"[^>]*>/g)].filter(m => !/\sdisabled/.test(m[0])).map(m => +m[1]);
  return opts.length ? { v: { a: pick(opts), t: H.now() }, wait: 3 + Math.random() * 6 } : null;
}
const later = (v, lo = 3, hi = 9) => ({ v, wait: lo + Math.random() * (hi - lo) });
trivia.bot = function (H, u) {
  const S = H.S, g = S.g; if (S.phase !== 'ask' || !g.qs) return undefined;
  const q = g.qs[g.i]; return later({ a: Math.random() < .55 ? q.a : Math.floor(Math.random() * q.opts.length), t: H.now() }, 3, 11);
};
idea.bot = trivia.bot;
fibs.bot = function (H, u) {
  const S = H.S, g = S.g;
  if (S.phase === 'write') return later({ t: pick(BOT_FIBS) }, 6, 14);
  if (S.phase === 'vote') { const ch = arr(S.view.choices), real = ch.findIndex(c => c.real), fake = ch.map((c, i) => i).filter(i => !c.real && !arr(ch[i].by).includes(u)); return later({ a: Math.random() < .5 || !fake.length ? real : pick(fake), t: H.now() }); }
  return null;
};
quip.bot = function (H, u) {
  const S = H.S, g = S.g; if (S.phase !== 'write') return undefined;
  const v = {}; g.m.forEach((m, k) => { if (m.by.includes(u)) v['q' + k] = pick(BOT_QUIPS); });
  return Object.keys(v).length ? later(v, 8, 16) : null;
};
doodle.bot = function (H, u) {
  const S = H.S;
  // robots draw a real picture of their own prompt, and write a believable fake title (another prompt)
  if (S.phase === 'draw') return later({ s: (window.DOODLE_ART || {})[obj(S.g.prompts)[u]] || BOT_DOODLE }, 10, 20);
  if (S.phase === 'title') { if (S.view.artist === u) return null; const real = obj(S.g.prompts)[S.view.artist], fakes = arr(H.C.doodles).filter(p => p !== real); return later({ t: fakes.length && Math.random() < .8 ? pick(fakes) : pick(BOT_TITLES) }, 6, 14); }
  return undefined;
};
sketch.bot = (H, u) => H.S.phase === 'pick' && u === H.S.g.drawer ? later({ a: Math.floor(Math.random() * 3), t: H.now() }, 2, 4) : null;
sketch.botLive = function (H, u) {
  const S = H.S, g = S.g; if (obj(g.got)[u] || u === g.drawer) return null;
  const f = 1 - Math.max(0, (S.deadline - H.now()) / (S.dur * 1000));
  if (f > .3 && Math.random() < .2) return { op: 'guess', t: g.word };
  return Math.random() < .4 ? { op: 'guess', t: pick(SK_WORDS.easy) } : null;
};
survey.bot = function (H, u) {
  const S = H.S; if (S.phase !== 'fill') return undefined;
  const v = {}; for (const id of arr(S.view.qids)) { const sv = SV(id); if (sv) v[id] = pick(sv.known); }
  return later(v, 10, 20);
};
truths.bot = function (H, u) {
  const S = H.S; if (S.phase !== 'write') return undefined;
  const [t1, t2] = shuffle(BOT_TRUTHS); return later({ t1, t2, l: pick(BOT_LIES) }, 10, 20);
};
mash.bot = function (H, u) {
  const S = H.S, g = S.g; if (S.phase !== 'make') return undefined;
  const hand = arr(obj(g.hands)[u]); if (hand.length < 2) return null;
  return later({ s: shuffle(hand).slice(0, 2), t: H.now() }, 6, 14);
};
hang.bot = function (H, u) {
  const S = H.S, g = S.g; if (S.phase !== 'guess') return undefined;
  this.fix(g); const w = this.word(g).w, blanks = this.shown(g).filter(c => c === '_').length;
  if (blanks <= 2 && Math.random() < .5) return later({ solve: w, t: H.now() }, 4, 10);
  const left = [...'etaoinsrhldcumfpgwybvkxjqz'].filter(c => !g.tried.includes(c)).slice(0, 8);
  return left.length ? later({ l: pick(left), t: H.now() }, 3, 10) : null;
};
// Memory Match: the robot remembers most of the cards it has seen
match.bot = function (H, u) {
  const S = H.S, g = S.g; if (S.phase !== 'flip' || S.view.who !== u) return S.phase === 'flip' ? null : undefined;
  this.fix(g);
  const seen = arr(g.seen).filter(i => !g.got[i] && !g.up.includes(i) && Math.random() < .6);
  const free = g.cards.map((_, i) => i).filter(i => !g.got[i] && !g.up.includes(i));
  const unseen = free.filter(i => !arr(g.seen).includes(i)), any = unseen.length ? unseen : free;
  let a;
  if (g.up.length) { const twin = seen.find(i => g.cards[i] === g.cards[g.up[0]]); a = twin != null ? twin : pick(any); }
  else { const pair = seen.find(i => seen.some(j => j !== i && g.cards[j] === g.cards[i])); a = pair != null ? pair : pick(any); }
  return later({ a, t: H.now() }, 2, 4);
};
// Holiday Heaps: every couple of seconds the robot makes one good swap
heaps.botLive = function (H, u) {
  const g = H.S.g;
  if (obj(g.ready)[u]) return Math.random() < .35 ? { op: 'shout' } : null;
  return { op: 'bot' };
};
// how many players each game needs; card and team games bring their own computer player
export const BOT_MIN = { trivia: 2, idea: 2, hang: 2, survey: 2, fibs: 3, quip: 3, doodle: 3, sketch: 2, symbol: 2, truths: 3, mash: 3, match: 2, heaps: 2 };
