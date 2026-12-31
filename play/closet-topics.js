/* Tonight's topics on the shelf page, like the Game Night TV lobby: see and pick tonight's Guess the Symbol
   topics (and turn on "everyone votes to add one more"). Saved in the same place Guess the Symbol reads, so the
   game opens with these topics. Needs guess-symbol-data.js. */
(() => {
  const KEY = 'closet-guess-symbol';
  const GS = window.GUESS_SYMBOLS; if (!GS) return;
  const T = GS.TOPICS;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const set = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const tops = () => { const t = (get().tops || []).filter(id => T.some(x => x.id === id)); return t.length ? t : ['flags', 'signs', 'money', 'keys']; };
  if (GS.FONT_LINK && !document.querySelector('link[data-gs-font]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = GS.FONT_LINK; l.dataset.gsFont = '1'; document.head.appendChild(l); }
  const css = document.createElement('style');
  css.textContent = `
.cttop{margin-top:14px;padding:12px 14px;border-radius:16px;background:var(--card);border:2px solid var(--line);display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
.cttop h2{font:800 18px Rubik,sans-serif;margin:0}
.cttop h2 small{font:700 13px Nunito,sans-serif;color:var(--soft);margin-left:6px}
.ctchips{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 100%}
.ctchips span{display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:#2b8ad1;color:#fff;font:800 14px Nunito,sans-serif}
.ctchips span.vote{background:#ffd23f;color:#3a2a00}
.ctem{font-family:'Noto Color Emoji',sans-serif}
.ctbtn{font:800 15px Nunito,sans-serif;min-height:44px;padding:8px 16px;border-radius:999px;border:2px solid var(--ink);background:var(--ink);color:var(--wall);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.ctbtn.alt{background:var(--card);color:var(--ink);border-color:var(--line)}
.ctback{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:rgba(10,14,24,.6);backdrop-filter:blur(4px)}
.ctbox{width:min(760px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--card);color:var(--ink);border-radius:20px;padding:22px clamp(16px,3vw,28px);position:relative;font:16px/1.45 Nunito,system-ui,sans-serif;box-shadow:0 30px 60px -20px rgba(0,0,0,.6)}
.ctbox h2{font:800 clamp(24px,4vw,32px)/1.1 Rubik,sans-serif;margin:0 0 6px}
.ctbox p{margin:0 0 12px;color:var(--soft);font-weight:600}
.ctx{position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:50%;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 20px Nunito,sans-serif;cursor:pointer}
.ctgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-bottom:12px}
.ctgrid button{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 12px;border-radius:14px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 16px/1.2 Nunito,sans-serif;text-align:left;cursor:pointer;opacity:.6}
.ctgrid button .ctem{font-size:26px}
.ctgrid button small{display:block;font-size:12px;color:var(--soft)}
.ctgrid button[aria-pressed=true]{opacity:1;border-color:#2b8ad1;background:color-mix(in srgb,#2b8ad1 12%,var(--card))}
.ctgrid button[aria-pressed=true]::after{content:'✓';margin-left:auto;color:#2b8ad1;font-weight:800}
.ctvote{display:block;width:100%;text-align:left;padding:12px 14px;border-radius:14px;border:2px dashed var(--line);background:var(--card);color:var(--ink);font:800 15px Nunito,sans-serif;cursor:pointer;margin-bottom:12px}
.ctvote[aria-pressed=true]{border-style:solid;border-color:#e0a800;background:color-mix(in srgb,#ffd23f 18%,var(--card))}
.ctvote::before{content:'○ '}.ctvote[aria-pressed=true]::before{content:'✓ '}
.ctrow{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
.ctrow span{flex:1;font-weight:800;text-align:center}`;
  document.head.appendChild(css);

  function panel() {
    let el = document.getElementById('cttop');
    const anchor = document.getElementById('cvrow') || document.querySelector('header .top');
    if (!anchor) return;
    if (!el) { el = document.createElement('section'); el.id = 'cttop'; el.className = 'cttop'; el.setAttribute('aria-label', 'Tonight’s topics'); anchor.insertAdjacentElement('afterend', el); }
    const on = tops(), v = !!get().tvote;
    el.innerHTML = `<h2>Tonight’s topics<small>for Guess the Symbol</small></h2><button type="button" class="ctbtn" data-ct="open">Pick tonight’s topics</button><a class="ctbtn alt" href="guess-the-symbol.html" data-id="guess-the-symbol">Play Guess the Symbol</a>
      <div class="ctchips">${T.filter(t => on.includes(t.id)).map(t => `<span><i class="ctem" aria-hidden="true">${t.em}</i>${esc(t.name)}</span>`).join('')}${v && on.length < T.length ? '<span class="vote">🗳️ + one more, by vote</span>' : ''}</div>`;
  }
  let box = null;
  function close() { if (box) box.remove(); box = null; document.removeEventListener('keydown', key); panel(); }
  const key = e => { if (e.key === 'Escape') close(); };
  function pick() {
    const s = get(), on = new Set(tops()), v = !!s.tvote;
    if (!box) { box = document.createElement('div'); box.className = 'ctback'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Tonight’s topics'); document.body.appendChild(box); document.addEventListener('keydown', key); box.addEventListener('click', onClick); }
    box.innerHTML = `<div class="ctbox"><button type="button" class="ctx" data-ct="close" aria-label="Close">✕</button><h2>Tonight’s topics</h2><p>Guess the Symbol: tap the topics you want tonight. The game only uses the ones with a check.</p>
      <div class="ctgrid">${T.map(t => `<button type="button" data-t="${t.id}" aria-pressed="${on.has(t.id)}"><span class="ctem" aria-hidden="true">${t.em}</span><span>${esc(t.name)}<small>${t.items.length} symbols</small></span></button>`).join('')}</div>
      <button type="button" class="ctvote" data-ct="vote" aria-pressed="${v}">🗳️ Before the game starts, everyone votes to add one more topic</button>
      <div class="ctrow"><button type="button" class="ctbtn alt" data-ct="all">${on.size >= T.length ? 'Clear all' : 'Pick all'}</button><span>${on.size} of ${T.length} topics</span><button type="button" class="ctbtn" data-ct="close">Done</button></div></div>`;
  }
  function onClick(e) {
    if (e.target === box) return close();
    const b = e.target.closest('button'); if (!b) return;
    const s = get(); let on = tops();
    if (b.dataset.t) { const id = b.dataset.t; on = on.includes(id) ? on.filter(x => x !== id) : on.concat(id); if (!on.length) return; s.tops = on; set(s); pick(); box.querySelector(`[data-t="${id}"]`).focus(); return; }
    if (b.dataset.ct === 'all') { s.tops = on.length >= T.length ? [on[0]] : T.map(t => t.id); set(s); pick(); return; }
    if (b.dataset.ct === 'vote') { s.tvote = !s.tvote; set(s); pick(); box.querySelector('[data-ct="vote"]').focus(); return; }
    if (b.dataset.ct === 'close') close();
  }
  document.addEventListener('click', e => { const b = e.target.closest('#cttop [data-ct="open"]'); if (b) { if (!get().tops) { const s = get(); s.tops = tops(); set(s); } pick(); } });
  const start = () => { panel(); new MutationObserver(() => { if (!document.getElementById('cttop')) panel(); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
