/* Card table kit for the Game Night Shelf's card games (Speed, Crazy Eights, Go Fish, War, Solitaire).
   Loads after qg.js. Draws its own original playing cards as SVG, a green felt table,
   and a small "fly" helper that slides a card from one spot to another. */
(function () {
'use strict';

const CSS = `
.felt{position:relative;background:radial-gradient(ellipse at 50% 38%,#2f8c58,#1e6d42 62%,#165536);border-radius:14px;padding:clamp(10px,2.4vw,18px);box-shadow:inset 0 0 0 3px rgba(0,0,0,.14),inset 0 0 44px rgba(0,0,0,.28);color:#f1fff5;--cw:clamp(46px,12.5vw,76px);touch-action:manipulation}
.felt .tag{font:700 13px Nunito,system-ui,sans-serif;color:#d6f5e0;letter-spacing:.02em}
.cd{position:relative;flex:none;display:block;width:var(--cw);aspect-ratio:5/7;border-radius:calc(var(--cw) * .09);background:#fffdf8;box-shadow:0 1px 0 rgba(0,0,0,.28),0 4px 10px -4px rgba(0,0,0,.5);user-select:none;-webkit-user-select:none;transition:transform .15s,box-shadow .15s;color:#1d2330}
.cd svg{display:block;width:100%;height:100%;pointer-events:none}
.cd.back::before{content:"";position:absolute;inset:6.5%;border-radius:calc(var(--cw) * .05);background-color:#1f4fa8;background-image:radial-gradient(circle at 50% 50%,#ffd23f 0 9%,transparent 10%),repeating-linear-gradient(45deg,rgba(255,255,255,.2) 0 2px,transparent 2px 9px),repeating-linear-gradient(-45deg,rgba(255,255,255,.2) 0 2px,transparent 2px 9px);box-shadow:inset 0 0 0 2px rgba(255,255,255,.55)}
button.cd{border:0;padding:0;margin:0;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent}
button.cd:disabled{cursor:default}
button.cd:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.cd.sel{transform:translateY(-16%);box-shadow:0 0 0 3px #ffd23f,0 12px 18px -6px rgba(0,0,0,.55)}
.cd.ok{box-shadow:0 0 0 3px #8ff0b4,0 4px 12px -2px rgba(143,240,180,.7)}
.cd.no{animation:cdshake .32s}
.cd.pop{animation:cdpop .28s ease-out}
.slot{position:relative;flex:none;width:var(--cw);aspect-ratio:5/7;border-radius:calc(var(--cw) * .09);border:2px dashed rgba(255,255,255,.38);display:grid;place-items:center;color:rgba(255,255,255,.55);font:800 calc(var(--cw) * .32)/1 Nunito,system-ui,sans-serif}
button.slot{background:transparent;cursor:pointer;padding:0}
.stack{position:relative;flex:none;width:var(--cw);aspect-ratio:5/7}
.stack>.cd,.stack>.slot{position:absolute;inset:0;width:100%}
.cnt{position:absolute;right:-6px;bottom:-8px;z-index:3;min-width:24px;height:24px;padding:0 6px;border-radius:12px;background:#1c1c1e;color:#fff;font:800 13px/24px Nunito,system-ui,sans-serif;text-align:center;box-shadow:0 2px 4px rgba(0,0,0,.35)}
.fan{display:flex;justify-content:center;flex-wrap:nowrap;padding-top:calc(var(--cw) * .2)}
.fan>.cd+.cd{margin-left:calc(var(--cw) * var(--ov,-.45))}
.say{min-height:1.4em;text-align:center;font:700 16px Nunito,system-ui,sans-serif;color:#f1fff5;margin:0}
.teachbtn{justify-self:start;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid #1d7a46;background:#e6f6ec;color:#155c34;font:800 16px Nunito,system-ui,sans-serif;cursor:pointer}
.teachbtn:hover{background:#d4f0de}
.tch{position:fixed;inset:0;z-index:2147483100;display:grid;place-items:center;padding:14px;background:rgba(10,24,18,.6)}
.tch .box{width:min(100%,520px);max-height:calc(100vh - 28px);overflow:auto;background:#fffdf8;color:#1d2330;border-radius:18px;padding:18px 18px 16px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);display:grid;gap:12px}
.tch .hd{display:flex;justify-content:space-between;align-items:center;gap:10px}
.tch .hd b{font:700 14px Nunito,sans-serif;color:#5a6476}
.tch .x{border:0;background:none;font:700 15px Nunito,sans-serif;color:#5a6476;cursor:pointer;min-height:40px;padding:0 6px;text-decoration:underline}
.tch h2{font:400 32px/1.05 'Patrick Hand',cursive;margin:0}
.tch .show{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:8px;padding:14px 10px;border-radius:14px;background:radial-gradient(ellipse at 50% 40%,#2f8c58,#1e6d42 70%);--cw:clamp(46px,13vw,64px);min-height:calc(var(--cw) * 1.4 + 28px)}
.tch .sym{font:400 34px/1 'Patrick Hand',cursive;color:#fff;padding:0 2px}
.tch .sym.no{color:#ffb4a8}.tch .sym.yes{color:#9ff0bd}
.tch p{margin:0;font-size:17px;line-height:1.5}
.tch .dots{display:flex;justify-content:center;gap:6px}
.tch .dots i{width:9px;height:9px;border-radius:50%;background:#d5dce7}.tch .dots i.on{background:#1d7a46}
.tch .nav{display:flex;gap:10px}
.tch .nav button{flex:1;min-height:48px;border-radius:12px;border:1px solid #d5dce7;background:#fff;color:#1d2330;font:800 17px Nunito,sans-serif;cursor:pointer}
.tch .nav button.go{background:#1d7a46;border-color:#1d7a46;color:#fff}
.tch .nav button:disabled{opacity:.4;cursor:default}
@keyframes cdshake{0%,100%{translate:0}25%{translate:-6px 0}75%{translate:6px 0}}
@keyframes cdpop{0%{scale:.7}70%{scale:1.08}100%{scale:1}}
@media(prefers-reduced-motion:reduce){.cd{transition:none}.cd.no,.cd.pop{animation:none}}
`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

const RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RNAME = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King'];
const RPLURAL = ['', 'Aces', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens', 'Jacks', 'Queens', 'Kings'];
const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
const SCOL = ['#1d2330', '#d23a2e', '#d23a2e', '#1d2330'];
const red = c => c.s === 1 || c.s === 2;

/* suit shapes drawn on a 100x100 square */
const SHAPE = [
  'M50 4C40 22 8 40 8 62c0 16 18 26 34 15l-5 19h26l-5-19c16 11 34 1 34-15 0-22-32-40-42-58z',
  'M50 93C22 72 5 55 5 33 5 17 17 6 31 6c9 0 16 5 19 13 3-8 10-13 19-13 14 0 26 11 26 27 0 22-17 39-45 60z',
  'M50 3l38 47-38 47-38-47z',
  ['M30 27a20 20 0 1 0 40 0a20 20 0 1 0-40 0z', 'M7 59a20 20 0 1 0 40 0a20 20 0 1 0-40 0z', 'M53 59a20 20 0 1 0 40 0a20 20 0 1 0-40 0z', 'M44 40h12l7 56H37z']
];
const suit = (s, x, y, size, flip) => `<g fill="${SCOL[s]}" transform="translate(${x} ${y})${flip ? ' rotate(180)' : ''} scale(${size / 100}) translate(-50 -50)">${[].concat(SHAPE[s]).map(d => `<path d="${d}"/>`).join('')}</g>`;

/* pip spots on a 100x140 card */
const L = 32, C = 50, R = 68;
const PIPS = {
  2: [[C, 30], [C, 110]], 3: [[C, 30], [C, 70], [C, 110]],
  4: [[L, 30], [R, 30], [L, 110], [R, 110]], 5: [[L, 30], [R, 30], [C, 70], [L, 110], [R, 110]],
  6: [[L, 30], [R, 30], [L, 70], [R, 70], [L, 110], [R, 110]],
  7: [[L, 30], [R, 30], [C, 50], [L, 70], [R, 70], [L, 110], [R, 110]],
  8: [[L, 30], [R, 30], [C, 50], [L, 70], [R, 70], [C, 90], [L, 110], [R, 110]],
  9: [[L, 28], [R, 28], [L, 56], [R, 56], [C, 70], [L, 84], [R, 84], [L, 112], [R, 112]],
  10: [[L, 28], [R, 28], [C, 42], [L, 56], [R, 56], [L, 84], [R, 84], [C, 98], [L, 112], [R, 112]]
};
const FACE = { 11: ['#2f6fd0', '#dce9ff'], 12: ['#c2378a', '#ffe1f1'], 13: ['#c98a00', '#fff1c7'] };

function faceSVG(c) {
  const col = SCOL[c.s], rk = RANKS[c.r];
  const idx = `<text x="12" y="23" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="${c.r === 10 ? 17 : 20}" letter-spacing="${c.r === 10 ? -1.5 : 0}" fill="${col}">${rk}</text>${suit(c.s, 12, 33, 12)}`;
  let mid = '';
  if (c.r === 1) mid = suit(c.s, 50, 72, c.s === 0 ? 50 : 40);
  else if (c.r <= 10) mid = PIPS[c.r].map(([x, y]) => suit(c.s, x, y, 19, y > 72 && c.s !== 2)).join('');
  else {
    const [ring, fill] = FACE[c.r];
    const crown = c.r === 13 ? `<path d="M36 44l4-14 10 9 10-9 4 14z" fill="${ring}"/>` : c.r === 12 ? `<path d="M40 43q10-16 20 0z" fill="${ring}"/><circle cx="50" cy="31" r="4" fill="${ring}"/>` : `<path d="M42 44q8-18 18-12q-6 4-8 12z" fill="${ring}"/>`;
    mid = `<rect x="22" y="22" width="56" height="96" rx="7" fill="${fill}" stroke="${ring}" stroke-width="2.5"/>${crown}<text x="50" y="88" text-anchor="middle" font-family="'Patrick Hand',Nunito,cursive" font-size="50" fill="${col}">${rk}</text>${suit(c.s, 50, 104, 16)}`;
  }
  return `<svg viewBox="0 0 100 140" aria-hidden="true">${idx}<g transform="rotate(180 50 70)">${idx}</g>${mid}</svg>`;
}

const label = c => `${RNAME[c.r]} of ${SUITS[c.s]}`;
/* html(card, {btn, cls, attrs}) gives a card element; html(null) gives a face-down card */
function html(c, o = {}) {
  const tag = o.btn ? 'button' : 'div', cls = 'cd' + (c ? '' : ' back') + (o.cls ? ' ' + o.cls : '');
  const aria = o.btn ? ` type="button" aria-label="${c ? label(c) : (o.label || 'Face-down card')}"` : c ? ` role="img" aria-label="${label(c)}"` : ' aria-hidden="true"';
  return `<${tag} class="${cls}"${aria}${o.attrs || ''}>${c ? faceSVG(c) : ''}</${tag}>`;
}

function deck() { const d = []; for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) d.push({ r, s, id: RANKS[r] + 'SHDC'[s] }); return d; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* slide a copy of a card from one element's spot to another's */
function fly(from, to, c, ms = 260) {
  return new Promise(res => {
    if (!from || !to || calm() || document.hidden) { res(); return; }
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    if (!a.width || !b.width) { res(); return; }
    const w = document.createElement('div'); w.innerHTML = html(c); const el = w.firstElementChild;
    el.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;--cw:${a.width}px;margin:0;z-index:9999;pointer-events:none;transform-origin:0 0`;
    document.body.appendChild(el);
    const an = el.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${b.width / a.width})` }], { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)' });
    let done = false; const fin = () => { if (done) return; done = true; el.remove(); res(); };
    an.onfinish = fin; setTimeout(fin, ms + 200);
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));


/* "Teach me how to play": a step-by-step walkthrough with example cards.
   steps: [{t: title, p: text, show: ['7H', '→', '8S*', 'back', ...]}]; '*' lights a card up, 'X'/'✓' are marks */
function parse(tok) {
  const m = /^(10|[2-9AJQK])([SHDC])(\*?)$/.exec(tok);
  if (m) return html({ r: RANKS.indexOf(m[1]), s: 'SHDC'.indexOf(m[2]) }, { cls: m[3] ? 'ok' : '' });
  if (tok === 'back') return html(null);
  return `<span class="sym${tok === 'X' ? ' no' : tok === '✓' ? ' yes' : ''}">${tok === 'X' ? '✗' : tok}</span>`;
}
function teach(o) {
  const KEY = 'closet-teach-' + o.key;
  const h1 = document.querySelector('.main h1');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'teachbtn'; btn.innerHTML = '<span aria-hidden="true">🎓</span> Teach me how to play';
  h1.insertAdjacentElement('afterend', btn);
  let i = 0, el = null, back = null;
  const close = () => { if (!el) return; el.remove(); el = null; try { localStorage.setItem(KEY, '1'); } catch (e) {} if (back) back.focus({ preventScroll: true }); if (o.onClose) o.onClose(); };
  const render = () => {
    const st = o.steps[i], last = i === o.steps.length - 1;
    el.innerHTML = `<div class="box" role="dialog" aria-modal="true" aria-labelledby="tchT"><div class="hd"><b>How to play ${o.title} · ${i + 1} of ${o.steps.length}</b><button class="x" type="button" data-a="x">Skip</button></div>
      <h2 id="tchT">${st.t}</h2>${st.show ? `<div class="show">${st.show.map(parse).join('')}</div>` : ''}<p>${st.p}</p>
      <div class="dots" aria-hidden="true">${o.steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
      <div class="nav"><button type="button" data-a="b"${i ? '' : ' disabled'}>Back</button><button type="button" class="go" data-a="n">${last ? "Let's play!" : 'Next'}</button></div></div>`;
    el.querySelector('[data-a="n"]').focus({ preventScroll: true });
  };
  const open = () => {
    if (el) return; back = document.activeElement; i = 0;
    el = document.createElement('div'); el.className = 'tch'; document.body.appendChild(el);
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]'); if (!a) { if (e.target === el) close(); return; }
      if (a.dataset.a === 'x') close(); else if (a.dataset.a === 'b' && i) { i--; render(); } else if (a.dataset.a === 'n') { if (i === o.steps.length - 1) close(); else { i++; render(); } }
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight' && i < o.steps.length - 1) { i++; render(); } if (e.key === 'ArrowLeft' && i) { i--; render(); } });
    if (o.onOpen) o.onOpen();
    render();
  };
  btn.addEventListener('click', open);
  let seen = false; try { seen = !!localStorage.getItem(KEY); } catch (e) {}
  if (!seen) setTimeout(open, 350);
  return { open, close };
}

window.CK = { teach, RANKS, RNAME, RPLURAL, SUITS, red, label, html, deck, shuffle, fly, wait, suit, SHAPE, SCOL };
})();
