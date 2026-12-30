/* Who picks the game? On the shelf page: "I'll pick" (just tap a box) or "Everyone votes".
   Everyone votes = pick 2 to 8 games, pass the device around, each person taps their favorite in secret,
   then the game with the most votes wins (a tie is broken at random). Reads the boxes on the page, so it
   works on both The Game Closet and the Game Night shelf. */
(() => {
  const KEY = 'closet-vote';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = document.createElement('style');
  css.textContent = `
.cvrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:16px}
.cvrow b{font:700 14px Rubik,sans-serif;color:var(--soft)}
.cvrow button{font:700 15px Nunito,sans-serif;color:var(--ink);background:var(--card);border:2px solid var(--line);border-radius:999px;padding:8px 16px;min-height:44px;cursor:pointer}
.cvrow button.on{background:var(--ink);border-color:var(--ink);color:var(--wall)}
.cvback{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:rgba(10,14,24,.6);backdrop-filter:blur(4px)}
.cvbox{width:min(720px,100%);max-height:calc(100vh - 32px);overflow:auto;background:var(--card);color:var(--ink);border-radius:20px;padding:22px clamp(16px,3vw,28px);box-shadow:0 30px 60px -20px rgba(0,0,0,.6);font:16px/1.45 Nunito,system-ui,sans-serif;position:relative}
.cvbox h2{font:800 clamp(24px,4vw,32px)/1.1 Rubik,sans-serif;margin:0 0 6px}
.cvbox p{margin:0 0 12px;color:var(--soft);font-weight:600}
.cvx{position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:50%;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 20px Nunito,sans-serif;cursor:pointer}
.cvgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin:8px 0 14px}
.cvgrid button{display:flex;align-items:center;gap:8px;min-height:52px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:700 15px/1.2 Nunito,sans-serif;text-align:left;cursor:pointer}
.cvgrid button i{flex:none;width:14px;height:14px;border-radius:4px;background:var(--band)}
.cvgrid button[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.cvgrid button[aria-pressed=true]::after{content:'✓';margin-left:auto;font-weight:800}
.cvgrid.big button{min-height:64px;font-size:18px}
.cvseg{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 14px}
.cvseg button{min-width:48px;min-height:44px;border-radius:999px;border:2px solid var(--line);background:var(--card);color:var(--ink);font:800 16px Nunito,sans-serif;cursor:pointer}
.cvseg button[aria-pressed=true]{background:var(--ink);color:var(--wall);border-color:var(--ink)}
.cvlbl{display:block;font:700 14px Rubik,sans-serif;color:var(--soft);margin-top:4px}
.cvgo{display:block;width:100%;min-height:56px;border:0;border-radius:14px;background:var(--ink);color:var(--wall);font:800 19px Rubik,sans-serif;cursor:pointer;text-decoration:none;text-align:center;line-height:56px}
.cvgo:disabled{opacity:.4;cursor:default}
.cvgo.alt{background:transparent;color:var(--ink);border:2px solid var(--line);margin-top:8px}
.cverr{color:#c0392b;font-weight:800;min-height:1.4em;margin:0 0 8px}
.cvbars{list-style:none;margin:10px 0 16px;padding:0;display:grid;gap:6px}
.cvbars li{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);font-weight:800}
.cvbars li.win{border-color:#e0a800;background:color-mix(in srgb,#ffd23f 22%,var(--card))}
.cvbars li span{flex:1}
.cvbars li em{font-style:normal;color:var(--soft)}
.cvwin{font:800 clamp(30px,6vw,44px)/1.05 Rubik,sans-serif;margin:4px 0 10px}`;
  document.head.appendChild(css);

  const games = () => [...document.querySelectorAll('a.box[data-id]')].map(a => ({ id: a.dataset.id, name: (a.querySelector('h3') || a).textContent.trim(), href: a.getAttribute('href'), ext: a.target === '_blank', band: (a.querySelector('h3') || {}).style ? a.querySelector('h3').style.background : '#888' }));
  let st = load(), box = null, V = null;
  const mode = () => st.mode === 'vote' ? 'vote' : 'me';

  function bar() {
    let row = document.getElementById('cvrow');
    if (!row) { row = document.createElement('div'); row.id = 'cvrow'; row.className = 'cvrow'; const top = document.querySelector('header .top') || document.querySelector('header'); if (!top) return; top.insertAdjacentElement('afterend', row); }
    row.innerHTML = `<b>Who picks the game?</b><button type="button" data-cv="me" class="${mode() === 'me' ? 'on' : ''}" aria-pressed="${mode() === 'me'}">🙋 Whoever has the screen</button><button type="button" data-cv="vote" class="${mode() === 'vote' ? 'on' : ''}" aria-pressed="${mode() === 'vote'}">🗳️ Everyone votes</button>`;
  }
  function close() { if (box) box.remove(); box = null; document.removeEventListener('keydown', key); }
  const key = e => { if (e.key === 'Escape') close(); };
  function show(html) {
    if (!box) { box = document.createElement('div'); box.className = 'cvback'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Everyone votes'); document.body.appendChild(box); document.addEventListener('keydown', key); box.addEventListener('click', onClick); }
    box.innerHTML = `<div class="cvbox"><button type="button" class="cvx" data-cvx aria-label="Close">✕</button>${html}</div>`;
    const f = box.querySelector('[data-focus]') || box.querySelector('.cvgo') || box.querySelector('.cvx'); if (f) f.focus({ preventScroll: true });
  }
  function setup() {
    const all = games(), pick = (st.pick || []).filter(id => all.some(g => g.id === id)), n = st.voters || 3;
    show(`<h2>🗳️ Everyone votes</h2><p>Pick 2 to 8 games for the vote. Then pass this screen around: each person taps their favorite in secret. Most votes wins.</p>
      <span class="cvlbl">Games in the vote (${pick.length} picked)</span><div class="cvgrid">${all.map(g => `<button type="button" data-g="${esc(g.id)}" aria-pressed="${pick.includes(g.id)}" style="--band:${esc(g.band)}"><i></i>${esc(g.name)}</button>`).join('')}</div>
      <span class="cvlbl">How many people are voting?</span><div class="cvseg">${[2, 3, 4, 5, 6, 7, 8].map(k => `<button type="button" data-n="${k}" aria-pressed="${k === n}">${k}</button>`).join('')}</div>
      <p class="cverr" id="cverr"></p><button type="button" class="cvgo" data-start ${pick.length < 2 ? 'disabled' : ''}>Start the vote</button>`);
  }
  function turn() {
    const all = games(), list = V.ids.map(id => all.find(g => g.id === id)).filter(Boolean);
    show(`<h2>Voter ${V.k + 1} of ${V.n}</h2><p>Everyone else, look away! Tap the game you want to play.</p><div class="cvgrid big">${list.map((g, i) => `<button type="button" data-vote="${i}" style="--band:${esc(g.band)}" ${i === 0 ? 'data-focus' : ''}><i></i>${esc(g.name)}</button>`).join('')}</div>`);
  }
  function pass() { show(`<h2>Thanks! Vote saved.</h2><p>Pass the screen to the next person. Voter ${V.k + 1} of ${V.n} is up.</p><button type="button" class="cvgo" data-next>I'm voter ${V.k + 1}. Show the games</button>`); }
  function result() {
    const all = games(), list = V.ids.map(id => all.find(g => g.id === id)).filter(Boolean);
    const top = Math.max(...V.counts), tied = V.counts.map((c, i) => c === top ? i : -1).filter(i => i >= 0), w = tied[Math.floor(Math.random() * tied.length)], g = list[w];
    const order = list.map((x, i) => i).sort((a, b) => V.counts[b] - V.counts[a]);
    show(`<p>${tied.length > 1 ? 'It was a tie, so the computer picked from the top games:' : 'Most votes:'}</p><div class="cvwin">🎉 ${esc(g.name)}!</div>
      <ul class="cvbars">${order.map(i => `<li class="${i === w ? 'win' : ''}"><span>${esc(list[i].name)}</span><em>${V.counts[i]} vote${V.counts[i] === 1 ? '' : 's'}</em></li>`).join('')}</ul>
      <a class="cvgo" href="${esc(g.href)}" data-id="${esc(g.id)}"${g.ext ? ' target="_blank" rel="noopener"' : ''} data-focus>Play ${esc(g.name)}</a><button type="button" class="cvgo alt" data-again>Vote again</button>`);
  }
  function onClick(e) {
    if (e.target === box || e.target.closest('[data-cvx]')) return close();
    const b = e.target.closest('button'); if (!b) { if (e.target.closest('a.cvgo')) setTimeout(close, 50); return; }
    if (b.dataset.g) { const id = b.dataset.g; st.pick = (st.pick || []).includes(id) ? st.pick.filter(x => x !== id) : (st.pick || []).concat(id); if (st.pick.length > 8) { st.pick = st.pick.filter(x => x !== id); document.getElementById('cverr').textContent = 'Up to 8 games can be in the vote.'; return; } save(st); return setup(); }
    if (b.dataset.n) { st.voters = +b.dataset.n; save(st); return setup(); }
    if (b.hasAttribute('data-start')) { const all = games(), ids = (st.pick || []).filter(id => all.some(g => g.id === id)); if (ids.length < 2) return; V = { ids, n: st.voters || 3, k: 0, counts: ids.map(() => 0) }; return turn(); }
    if (b.dataset.vote != null) { V.counts[+b.dataset.vote]++; V.k++; return V.k >= V.n ? result() : pass(); }
    if (b.hasAttribute('data-next')) return turn();
    if (b.hasAttribute('data-again')) return setup();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cv]'); if (!b) return;
    st.mode = b.dataset.cv; save(st); bar();
    if (st.mode === 'vote') setup();
  });
  // the shelf page redraws itself; keep the row in place
  const start = () => { bar(); new MutationObserver(() => { if (!document.getElementById('cvrow')) bar(); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.ClosetVote = { open: setup };
})();
