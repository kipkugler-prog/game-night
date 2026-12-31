// "Get the Game Night app": puts an icon on the phone or computer that opens this site in its own window.
// Chrome and Edge can install straight from the button; other browsers get the steps to do it by hand.
(() => {
  const btn = document.getElementById('getapp');
  if (!btn || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  let offer = null;
  btn.hidden = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; });
  addEventListener('appinstalled', () => { btn.hidden = true; });

  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const steps = ios
    ? ['Open this page in Safari.', 'Tap the Share button (a square with an arrow pointing up). It may be behind the ••• button.', 'Tap “Add to Home Screen”, then “Add”.']
    : /Android/.test(ua)
      ? ['Open this page in Chrome.', 'Tap the ⋮ menu at the top right.', 'Tap “Add to Home screen”, then “Install”.']
      : /Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua)
        ? ['Open the File menu at the top of the screen.', 'Choose “Add to Dock”.', 'Click “Add”.']
        : ['Open this page in Chrome or Edge.', 'Click the install button at the right end of the address bar.', 'Click “Install”.'];

  const css = document.createElement('style');
  css.textContent = `.hostlink #getapp{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:6px 16px 6px 8px;border:0;border-radius:999px;background:var(--pop);color:var(--popInk);font:700 15px/1.3 var(--fb);cursor:pointer}
.hostlink #getapp[hidden]{display:none}
#getapp img{width:30px;height:30px}
#appsteps{width:min(400px,calc(100vw - 32px));padding:22px;border:0;border-radius:22px;background:var(--card);color:var(--ink);font:600 17px/1.45 var(--fb)}
#appsteps::backdrop{background:rgba(8,9,28,.7)}
#appsteps h2{display:flex;align-items:center;gap:12px;margin:0 0 12px;font:600 22px/1.2 var(--fd)}
#appsteps img{width:48px;height:48px}
#appsteps ol{margin:0 0 18px;padding-left:24px}#appsteps li{margin:8px 0}
#appsteps button{width:100%;min-height:48px;border:0;border-radius:14px;background:var(--pop);color:var(--popInk);font:700 17px var(--fb);cursor:pointer}`;
  document.head.append(css);

  const dlg = document.createElement('dialog');
  dlg.id = 'appsteps';
  dlg.setAttribute('aria-labelledby', 'appstepsh');
  dlg.innerHTML = `<h2 id="appstepsh"><img src="appicon/icon-192.png" alt="">Get the Game Night app</h2><ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol><form method="dialog"><button>Got it</button></form>`;
  document.body.append(dlg);

  btn.onclick = async () => {
    if (!offer) return dlg.showModal();
    const o = offer; offer = null; // an offer works only once
    o.prompt();
    await o.userChoice;
  };
})();
