/* Tonight's topics on the shelf page, like the Game Night TV lobby: see and pick tonight's topics for
   Game Night Trivia (the TV's trivia topics) and Guess the Symbol, and turn on "everyone votes to add one more".
   Saved in the same place each game reads, so the games open with these topics.
   Needs gn-trivia/topics.js and/or guess-symbol-data.js loaded first. */
(() => {
  const GROUPS = [];
  if (window.GN_TRIVIA) GROUPS.push({ id: 'trivia', key: 'closet-gn-trivia', name: 'Game Night Trivia', href: 'game-night-trivia.html', unit: 'questions', def: ['kids', 'world1', 'science', 'geo'],
    T: window.GN_TRIVIA.TOPICS.map(t => ({ id: t.id, name: t.name, em: t.em, color: t.color, n: t.n })) });
  if (window.GUESS_SYMBOLS) GROUPS.push({ id: 'symbol', key: 'closet-guess-symbol', name: 'Guess the Symbol', href: 'guess-the-symbol.html', unit: 'symbols', def: ['flags', 'signs', 'money', 'keys'],
    T: window.GUESS_SYMBOLS.TOPICS.map(t => ({ id: t.id, name: t.name, em: t.em, color: '#2b8ad1', n: t.items.length })) });
  if (!GROUPS.length) return;
  const GS = window.GUESS_SYMBOLS;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = g => { try { return JSON.parse(localStorage.getItem(g.key) || '{}') || {}; } catch (e) { return {}; } };
  const set = (g, v) => { try { localStorage.setItem(g.key, JSON.stringify(v)); } catch (e) {} };
  const tops = g => { const t = (get(g).tops || []).filter(id => g.T.some(x => x.id === id)); return t.length ? t : g.def.slice(); };
  if (GS && GS.FONT_LINK && !document.querySelector('link[data-gs-font]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = GS.FONT_LINK; l.dataset.gsFont = '1'; document.head.appendChild(l); }
  const css = document.createElement('style');
  css.textContent = `
.cttop{margin-top:14px;padding:12px 14px;border-radius:16px;background:var(--card);border:2px solid var(--line);display:grid;gap:10px}
.cthead{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.cttop h2{font:800 18px Rubik,sans-serif;margin:0}
.cttop h2 small{font:700 13px Nunito,sans-serif;color:var(--soft);margin-left:6px}
.ctgame{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.ctgame h3{font:800 14px Nunito,sans-serif;margin:0;color:var(--soft);min-width:140px}
.ctchips{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 300px}
.ctchips span{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:var(--cc,#2b8ad1);color:#fff;font:800 14px Nunito,sans-serif}
.ctchips span.vote{background:#ffd23f;color:#3a2a00}
.ctem{font-family:'Noto Color Emoji',sans-serif;font-style:normal}
.ctbtn{font:800 15px Nunito,sans-serif;min-height:44px;padding:8px 16px;border-radius:999px;border:2px solid var(--ink);background:var(--ink);color:var(--wall);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.ctbtn.alt{background:var(--card);color:var(--ink);border-color:var(--line)}
.ctbtn.sm{min-height:40px;padding:6px 14px;font-size:14px}
.ctback{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:rgba(10,14,24,.6);backdrop-filter:blur(4px)}
.ctbox{width:min(800px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--card);color:var(--ink);border-radius:20px;padding:22px clamp(16px,3vw,28px);position:relative;font:16px/1.45 Nunito,system-ui,sans-serif;box-shadow:0 30px 60px -20px rgba(0,0,0,.6)}
.ctbox h2{font:800 clamp(24px,4vw,32px)/1.1 Rubik,sans-serif;margin:0 0 6px}
.ctbox h3{font:800 20px Rubik,sans-serif;margin:16px 0 4px}
.ctbox p{margin:0 0 10px;color:var(--soft);font-weight:600}
.ctx{position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:50%;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 20px Nunito,sans-serif;cursor:pointer}
.ctgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-bottom:10px}
.ctgrid button{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 12px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 16px/1.2 Nunito,sans-serif;text-align:left;cursor:pointer;opacity:.6}
.ctgrid button .ctem{font-size:26px}
.ctgrid button small{display:block;font-size:12px;color:var(--soft)}
.ctgrid button[aria-pressed=true]{opacity:1;border-color:var(--cc);background:color-mix(in srgb,var(--cc) 12%,var(--card))}
.ctgrid button[aria-pressed=true]::after{content:'✓';margin-left:auto;color:var(--cc);font-weight:800}
.ctvote{display:block;width:100%;text-align:left;padding:12px 14px;border-radius:14px;border:2px dashed var(--line);background:var(--card);color:var(--ink);font:800 15px Nunito,sans-serif;cursor:pointer;margin-bottom:8px}
.ctvote[aria-pressed=true]{border-style:solid;border-color:#e0a800;background:color-mix(in srgb,#ffd23f 18%,var(--card))}
.ctvote::before{content:'○ '}.ctvote[aria-pressed=true]::before{content:'✓ '}
.ctrow{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.ctrow span{flex:1;font-weight:800}
.ctfoot{position:sticky;bottom:-22px;background:var(--card);padding:12px 0 4px;display:flex;justify-content:flex-end;border-top:2px solid var(--line);margin-top:12px}`;
  document.head.appendChild(css);

  function panel() {
    let el = document.getElementById('cttop');
    const anchor = document.getElementById('cvrow') || document.querySelector('header .top');
    if (!anchor) return;
    if (!el) { el = document.createElement('section'); el.id = 'cttop'; el.className = 'cttop'; el.setAttribute('aria-label', 'Tonight’s topics'); anchor.insertAdjacentElement('afterend', el); }
    el.innerHTML = `<div class="cthead"><h2>Tonight’s topics<small>the same topics as Game Night TV</small></h2><button type="button" class="ctbtn" data-ct="open">Pick tonight’s topics</button></div>` +
      GROUPS.map(g => { const on = tops(g), v = !!get(g).tvote;
        return `<div class="ctgame"><h3>${esc(g.name)}</h3><div class="ctchips">${g.T.filter(t => on.includes(t.id)).map(t => `<span style="--cc:${t.color}"><i class="ctem" aria-hidden="true">${t.em}</i>${esc(t.name)}</span>`).join('')}${v && on.length < g.T.length ? '<span class="vote">🗳️ + one more, by vote</span>' : ''}</div><a class="ctbtn alt sm" href="${g.href}" data-id="${g.href.replace('.html', '')}">Play ${esc(g.name)}</a></div>`; }).join('');
  }
  let box = null;
  function close() { if (box) box.remove(); box = null; document.removeEventListener('keydown', key); panel(); }
  const key = e => { if (e.key === 'Escape') close(); };
  function pick() {
    if (!box) { box = document.createElement('div'); box.className = 'ctback'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Tonight’s topics'); document.body.appendChild(box); document.addEventListener('keydown', key); box.addEventListener('click', onClick); }
    const sc = box.querySelector('.ctbox'), top = sc ? sc.scrollTop : 0;
    box.innerHTML = `<div class="ctbox"><button type="button" class="ctx" data-ct="close" aria-label="Close">✕</button><h2>Tonight’s topics</h2><p>Tap the topics you want tonight. Each game only uses the ones with a check.</p>` +
      GROUPS.map(g => { const on = new Set(tops(g)), v = !!get(g).tvote;
        return `<h3>${esc(g.name)}</h3><div class="ctgrid">${g.T.map(t => `<button type="button" data-g="${g.id}" data-t="${t.id}" style="--cc:${t.color}" aria-pressed="${on.has(t.id)}"><span class="ctem" aria-hidden="true">${t.em}</span><span>${esc(t.name)}<small>${t.n.toLocaleString()} ${g.unit}</small></span></button>`).join('')}</div>
        <button type="button" class="ctvote" data-g="${g.id}" data-ct="vote" aria-pressed="${v}">🗳️ Before ${esc(g.name)} starts, everyone votes to add one more topic</button>
        <div class="ctrow"><button type="button" class="ctbtn alt sm" data-g="${g.id}" data-ct="all">${on.size >= g.T.length ? 'Clear all' : 'Pick all'}</button><span>${on.size} of ${g.T.length} topics</span></div>`; }).join('') +
      `<div class="ctfoot"><button type="button" class="ctbtn" data-ct="close">Done</button></div></div>`;
    box.querySelector('.ctbox').scrollTop = top;
  }
  function onClick(e) {
    if (e.target === box) return close();
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ct === 'close') return close();
    const g = GROUPS.find(x => x.id === b.dataset.g); if (!g) return;
    const s = get(g); let on = tops(g);
    const refocus = sel => { pick(); const f = box.querySelector(sel); if (f) f.focus({ preventScroll: true }); };
    if (b.dataset.t) { const id = b.dataset.t; on = on.includes(id) ? on.filter(x => x !== id) : on.concat(id); if (!on.length) return; s.tops = on; set(g, s); return refocus(`[data-g="${g.id}"][data-t="${id}"]`); }
    if (b.dataset.ct === 'all') { s.tops = on.length >= g.T.length ? [on[0]] : g.T.map(t => t.id); set(g, s); return refocus(`[data-g="${g.id}"][data-ct="all"]`); }
    if (b.dataset.ct === 'vote') { s.tvote = !s.tvote; set(g, s); return refocus(`[data-g="${g.id}"][data-ct="vote"]`); }
  }
  document.addEventListener('click', e => { const b = e.target.closest('#cttop [data-ct="open"]'); if (b) { GROUPS.forEach(g => { if (!get(g).tops) { const s = get(g); s.tops = tops(g); set(g, s); } }); pick(); } });
  const start = () => { panel(); new MutationObserver(() => { if (!document.getElementById('cttop')) panel(); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
