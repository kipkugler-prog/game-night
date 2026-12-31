// Saves the game shelf on this device so it works without internet (see sw.js).
// The shelf page always saves. The join page only saves inside the installed app, so party guests don't download it all.
(() => {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  const here = document.currentScript, shelf = here.dataset.page === 'shelf';
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const note = document.getElementById('offline-note'), say = t => { if (note) { note.textContent = t; note.hidden = !t; } };
  const DONE = 'gn-offline-ready', get = () => { try { return localStorage.getItem(DONE); } catch (_) { return null; } };
  const READY = '✓ Saved on this device. These games work without internet.';
  if (get()) say(navigator.onLine ? READY : 'You’re offline. These games still work.');
  navigator.serviceWorker.addEventListener('message', e => {
    const m = e.data || {};
    if (m.saved) { try { localStorage.setItem(DONE, '1'); } catch (_) {} say(READY); dispatchEvent(new Event('gn-saved')); }
    else if (get()) return;
    else if (m.saved === false) say('Not fully saved for offline yet. Open this page again with internet to finish.');
    else if ('left' in m) say(`Saving games for offline play… ${m.left} files to go`);
  });
  // on a phone hotspot (picked in the shelf's vacation panel) nothing is downloaded and saved copies are used first
  const hotspot = () => { try { return JSON.parse(localStorage.getItem('game-closet') || '{}').trip === 'hotspot'; } catch (_) { return false; } };
  const tellTrip = async () => (await navigator.serviceWorker.ready).active.postMessage({ lite: hotspot() });
  addEventListener('gn-trip', tellTrip);
  // the shelf's "Save the games" button (vacation panel)
  addEventListener('gn-save', async () => {
    if (!navigator.onLine) return say('You need internet to save the games. Try again on Wi-Fi.');
    say('Saving games for offline play…');
    (await navigator.serviceWorker.ready).active.postMessage('save');
  });
  addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register(new URL('sw.js', here.src), { updateViaCache: 'none' });
      const r = await navigator.serviceWorker.ready;
      if (shelf) await tellTrip();
      if ((shelf || app) && !hotspot() && navigator.onLine && !navigator.connection?.saveData) {
        if (!get()) say('Saving games for offline play…');
        r.active.postMessage('save');
      }
    } catch (_) { /* no offline copy; the site still works online */ }
  });
})();
