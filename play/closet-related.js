/* The Game Closet card on the shelf: ask "Are you related?" before opening it.
   Just a friendly question, not a lock: The Game Closet itself only opens for family who were invited in Claude. */
(() => {
  const css = document.createElement('style');
  css.textContent = `
.crback{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:16px;background:rgba(10,14,24,.6);backdrop-filter:blur(4px)}
.crbox{width:min(460px,100%);background:var(--card,#fffdf8);color:var(--ink,#1d2330);border-radius:20px;padding:24px;font:16px/1.45 Nunito,system-ui,sans-serif;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);text-align:center}
.crbox h2{font:800 28px/1.1 Rubik,sans-serif;margin:0 0 8px}
.crbox p{margin:0 0 16px;color:var(--soft,#5b6472);font-weight:600}
.crrow{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.crrow a,.crrow button{font:800 17px Nunito,sans-serif;min-height:50px;padding:10px 22px;border-radius:999px;border:2px solid var(--ink,#1d2330);background:var(--ink,#1d2330);color:var(--wall,#fff);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.crrow .alt{background:transparent;color:var(--ink,#1d2330);border-color:var(--line,#ddd)}`;
  document.head.appendChild(css);
  let box = null;
  const close = () => { if (box) box.remove(); box = null; };
  function ask(href) {
    close();
    box = document.createElement('div'); box.className = 'crback'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Are you related?');
    box.innerHTML = `<div class="crbox"><h2>Are you related?</h2><p>The Game Closet is our family's game closet. It opens for family who have been invited.</p>
      <div class="crrow"><button type="button" class="alt" data-cr="no">No</button><button type="button" data-cr="yes">Yes, I'm family</button></div></div>`;
    document.body.appendChild(box);
    box.addEventListener('click', e => {
      if (e.target === box) return close();
      const b = e.target.closest('[data-cr]'); if (!b) return;
      if (b.dataset.cr === 'no') {
        box.querySelector('.crbox').innerHTML = `<h2>No problem!</h2><p>The Game Night Closet you're on has the same games as The Game Closet, just without the family ones. Pick any box to play.</p><div class="crrow"><button type="button" data-cr="close">Back to the games</button></div>`;
      } else if (b.dataset.cr === 'yes') {
        box.querySelector('.crbox').innerHTML = `<h2>Welcome, family!</h2><p>If it says you don't have access, ask the family member who runs it to invite you, then sign in to Claude.</p><div class="crrow"><button type="button" class="alt" data-cr="close">Stay here</button><a href="${href}" target="_blank" rel="noopener" data-cr="go">Open The Game Closet ↗</a></div>`;
      } else if (b.dataset.cr === 'close') close();
      else if (b.dataset.cr === 'go') setTimeout(close, 50);
    });
    box.querySelector('[data-cr="yes"]').focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-id="game-closet"]'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); ask(a.href);
  }, true);
})();
