// Game Night's games. Each game has host logic (start/next, run only on the TV) and two views: tv() and phone().
// The TV is the referee: it writes the game state; phones only send their own answers.
import { esc, shuffle, pick, norm, arr, obj, ANS, LEVELS, imgURL, calRing, MONTHS, avatar } from './common.js?v=20261219';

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
const big = (t, cls = '') => `<h2 class="qbig ${cls}">${esc(t)}</h2>`;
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
  settings: [{ k: 'topic', label: 'Topic', opts: [['mix', 'Mix of everything'], ['joseph1', 'Stick of Joseph 1'], ['joseph2', 'Stick of Joseph 2'], ['money', 'Money Smarts'], ['world1', 'Big World: Animals & Earth'], ['world2', 'Big World: Space & Science']], def: 'mix' },
    { k: 'n', label: 'Questions', opts: [[10, '10'], [15, '15'], [20, '20']], def: 10 }, { k: 'lvl', label: 'Difficulty', opts: [['M', 'Mixed'], ['B', 'Beginner'], ['I', 'Intermediate'], ['X', 'Expert']], def: 'M' }],
  check: C => C.trivia.length >= 4 ? '' : 'The questions are still loading.',
  start(H, o) {
    const topic = H.C.trivia.filter(t => !o.topic || o.topic === 'mix' || t.cat === o.topic);
    let pool = topic.filter(t => o.lvl === 'M' || t.level === o.lvl);
    if (pool.length < 4) pool = topic.length >= 4 ? topic : H.C.trivia;
    const qs = shuffle(pool).slice(0, +o.n).map(t => {
      const opts = shuffle([t.a, ...t.w].slice(0, 4));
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

// ---------- Fake Out (write a fake answer, find the real one) ----------
const fibs = {
  id: 'fibs', name: 'Fake Out', color: '#3a6fc4',
  blurb: 'A real question from the study books or about money. Write a fake answer to fool everyone, then find the real one.',
  settings: [{ k: 'pack', label: 'Topic', opts: [['mind', 'Mind & people'], ['money', 'Money facts']], def: 'mind' }, { k: 'n', label: 'Rounds', opts: [[4, '4'], [6, '6'], [8, '8']], def: 6 }],
  check: (C, ps) => ps.length < 2 ? 'Needs at least 2 players.' : '',
  start(H, o) { const pool = obj(H.C.fibs)[o.pack] || obj(H.C.fibs).mind || []; H.S.g = { rounds: shuffle(pool).slice(0, +o.n).map(r => ({ prompt: r.prompt, a: r.a, story: r.s || '' })), i: 0, scores: {} }; this.write(H); },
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
    if (S.phase === 'write') return `${kicker(`Fake Out · ${v.n} of ${v.of}`)}<h2 class="qbig">${p}</h2><p class="sub">Type a fake answer on your phone that sounds true.</p>`;
    if (S.phase === 'vote') return `${kicker('Find the truth!')}<h2 class="qbig small">${p}</h2><ol class="choices wide${v.choices.length > 6 ? ' many' : ''}">${v.choices.map((c, i) => `<li style="--ac:${ANS[i % 10].c}"><b>${ANS[i % 10].k}</b>${esc(c.t)}</li>`).join('')}</ol>`;
    if (S.phase === 'reveal') {
      const vc = i => Object.values(obj(v.votes)).filter(x => x === i).length;
      return `${kicker(`Fake Out · ${v.n} of ${v.of} · the real answer`)}<h2 class="qbig small">${p}</h2><ol class="choices wide rev${v.choices.length > 6 ? ' many' : ''}">${v.choices.map((c, i) => `<li class="${c.real ? 'real' : ''}" style="--ac:${ANS[i % 10].c}"><b>${vc(i)}</b><span>${esc(c.t)}<small>${c.real ? 'The truth' : 'Fib by ' + arr(c.by).map(u => esc(nameOf(P, u))).join(' & ')}</small></span></li>`).join('')}</ol>${storyBox(v.story, '', '', null)}`;
    }
  },
  phone(S, me, mine) {
    const v = S.view;
    if (S.phase === 'write') return mine ? wait('Fib locked in!', 'Waiting for everyone else…', 'check') : formPhone('fib', [{ id: 't', name: 't', max: 50, kick: 'Write a fake answer', label: blanksP(v.prompt), ph: 'Something believable' }], 'Send my fib');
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
  who: (P, g, i) => g.seats[i] === 'cpu' ? 'Pinecone Pete' : nameOf(P, g.seats[i]),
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
      return `<div class="pteam${col === -1 ? '' : col ? ' red' : ' blk'}"><header><h3>${esc(this.team(P, g, t))}</h3><b>${pTeamScore(g, t)}</b></header>${g.duel ? '' : ''}<ul>${mem.map(([u, i]) => `<li class="${i === cur ? 'on' : ''}">${u === 'cpu' ? '<span class="av sm cpu" aria-hidden="true">🌲</span>' : avatar(P[u], 'sm')}<span class="nm">${esc(this.who(P, g, i))}</span><span class="pc">${g.hands[i].length} cards</span></li>`).join('')}</ul>${g.caught[t].length ? `<p class="pcaught">From passes: ${g.caught[t].map(c => pCard(c, 'xs')).join('')}</p>` : ''}</div>`;
    }).join('');
  },
  tv(S, P) {
    const g = S.g; this.fix(g); const v = S.view, cur = v.cur;
    const colorLine = g.tred[0] === -1 ? 'The first card played picks the colors.' : g.duel ? `${this.who(P, g, 0)} collects ${pColor(!g.tred[0])} cards · ${this.who(P, g, 1)} collects ${pColor(!g.tred[1])} cards` : 'Each team collects the OTHER color under its own color.';
    return `<div class="pwrap"><aside class="pside">${kicker(g.duel ? (g.rest.length ? 'Head to head · deal 1 of 2' : g.deal === 2 ? 'Head to head · deal 2 of 2' : 'Head to head') : `${g.seats.length} players · 2 teams`)}${this.teams(g, P, cur)}<p class="prule">${esc(colorLine)}</p></aside>
      <div class="pmid"><div class="pturn">${g.seats[cur] === 'cpu' ? '<span class="av lg cpu" aria-hidden="true">🌲</span>' : avatar(P[g.seats[cur]], 'lg')}<h2>${esc(this.who(P, g, cur))}’s turn</h2></div>${this.castle(g, v.last)}<p class="pmsg">${esc(v.msg || '')}</p></div></div>`;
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
const HH = () => window.HEAPS || { ITEMS: [], COLORS: [], CNAMES: [] };
const hIt = c => Math.floor(c / 4), hCo = c => c % 4;
const hName = c => (HH().ITEMS[hIt(c)] || [])[1] || '';
const hCard = (c, cls = '', tag = 'span', attrs = '') => c == null || c < 0 ? `<${tag} class="hcard back ${cls}"${attrs}></${tag}>`
  : `<${tag} class="hcard ${cls}"${attrs}${tag === 'button' ? ` type="button" aria-label="${esc(HH().CNAMES[hCo(c)] + ' ' + hName(c).toLowerCase())}"` : ''}><svg viewBox="0 0 100 100" aria-hidden="true">${(HH().ITEMS[hIt(c)] || [, , () => ''])[2](HH().COLORS[hCo(c)])}</svg><small>${esc(hName(c))}</small></${tag}>`;
const hFull = pl => pl.every(c => hIt(c) === hIt(pl[0]));
const heaps = {
  id: 'heaps', name: 'Holiday Heaps', color: '#b8302a', live: true, livePhase: 'race',
  blurb: 'A Christmas race with no turns. Swap cards with the middle to make 6 piles of 4 matching Christmas things, then tap HEAPS! first.',
  settings: [{ k: 'mid', label: 'Middle cards', opts: [['auto', 'Auto'], [4, '4'], [8, '8'], [12, '12']], def: 'auto' }],
  check: () => '',
  start(H, o) {
    const us = H.online().slice(0, 20).map(p => p.uid), n = us.length;
    const mid = o.mid === 'auto' || !o.mid ? (n <= 3 ? 4 : n <= 8 ? 8 : 12) : +o.mid;
    const items = shuffle(HH().ITEMS.map((_, i) => i)), sets = n * 6 + mid / 4;
    let deck = []; for (let k = 0; k < sets; k++) { const it = items[k % items.length]; for (let co = 0; co < 4; co++) deck.push(it * 4 + co); }
    deck = shuffle(deck);
    const piles = {}, done = {};
    for (const u of us) { piles[u] = Array.from({ length: 6 }, () => deck.splice(0, 4)); done[u] = [0, 0, 0, 0, 0, 0]; }
    const center = deck;
    for (const u of us) for (const pl of piles[u]) if (hFull(pl)) { const m = center.findIndex(c => hIt(c) !== hIt(pl[0])); [pl[3], center[m]] = [center[m], pl[3]]; }
    H.S.g = { order: us, piles, done, center, ready: {}, feed: [], scores: {}, last: -1 };
    H.phase('count', { auto: 5, view: {} });
  },
  next(H) {
    const S = H.S, g = S.g;
    if (S.phase === 'count') return H.phase('race', { view: { t0: H.now() } });
    if (S.phase === 'race') return H.finish(); // the host's Next / End button stops the race
  },
  onInput(H, u, v) {
    const g = H.S.g; if (!g.piles[u]) return false;
    const done = arr(g.done[u]), P = H.P;
    if (v.op === 'shout') {
      if (!obj(g.ready)[u]) return false;
      g.scores[u] = (g.scores[u] || 0) + 2000;
      H.finish(); H.S.view.champ = `${nameOf(P, u)} shouted HEAPS!`;
      return true;
    }
    if (v.op !== 'swap') return false;
    const p = v.p, k = v.k, m = v.m, pl = arr(g.piles[u][p]);
    if (!pl.length || done[p] || !(k >= 0 && k < 4) || !(m >= 0 && m < g.center.length) || g.center[m] !== v.c) return false;
    [pl[k], g.center[m]] = [g.center[m], pl[k]]; g.piles[u][p] = pl; g.last = m;
    if (hFull(pl)) {
      done[p] = 1; g.done[u] = done; g.scores[u] = (g.scores[u] || 0) + 500;
      const d = done.filter(Boolean).length;
      g.feed = [`${nameOf(P, u)} made a set of ${hName(pl[0]).toLowerCase()}s (${d} of 6)`, ...arr(g.feed)].slice(0, 4);
      if (d >= 6) { g.ready = { ...obj(g.ready), [u]: 1 }; g.feed = [`${nameOf(P, u)} is ready to shout HEAPS!`, ...g.feed].slice(0, 4); }
    }
    return true;
  },
  tv(S, P) {
    const g = S.g;
    if (S.phase === 'count') return `<div class="center hhcount">${kicker('Holiday Heaps')}${big('Get ready to race!', 'huge')}<ol class="hhrules"><li>Tap one of your piles on your phone to pick it up.</li><li>Tap a card in your hand, then a middle card, to swap them.</li><li>4 of the same Christmas thing finishes a pile. Colors don’t matter!</li><li>Finish all 6 piles, then tap <b>HEAPS!</b> first.</li></ol></div>`;
    const ppl = g.order.map(u => { const d = arr(g.done[u]); return `<li class="${obj(g.ready)[u] ? 'ready' : ''}">${avatar(P[u], 'sm')}<span class="nm">${esc(nameOf(P, u))}</span><span class="dots">${d.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span></li>`; }).join('');
    return `<div class="hhwrap"><div class="hhmid"><h2>The middle</h2><div class="hhrow${g.center.length > 8 ? ' many' : ''}">${g.center.map((c, i) => hCard(c, i === g.last ? 'pop' : '')).join('')}</div><ul class="hhfeed">${arr(g.feed).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><ul class="hhppl${g.order.length > 10 ? ' many' : ''}">${ppl}</ul></div>`;
  },
  loc: { key: '', held: -1, sel: null },
  phone(S, me, mine, P = {}) {
    const g = S.g; if (!g || !g.piles || !g.piles[me]) return lookTV('Watching this one', 'You joined after the race started. Cheer from the couch!');
    if (S.phase === 'count') return wait('Get ready!', 'Tap a pile to pick it up, then swap cards with the middle.', 'star');
    const L = this.loc; if (L.key !== S.key) { L.key = S.key; L.held = -1; L.sel = null; }
    const done = arr(g.done[me]); if (L.held >= 0 && done[L.held]) { L.held = -1; L.sel = null; }
    const held = L.held >= 0 ? arr(g.piles[me][L.held]) : null, want = new Set((held || []).map(hIt));
    const d = done.filter(Boolean).length;
    if (L.sel && L.sel.f === 'c' && g.center[L.sel.i] !== L.sel.c) L.sel = null;
    return `<div class="hhphone">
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

export const GAMES = { trivia, idea, fibs, quip, doodle, piles, heaps };
export const ORDER = ['trivia', 'idea', 'fibs', 'quip', 'doodle', 'piles', 'heaps'];
