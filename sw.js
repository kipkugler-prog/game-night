// Lets the game shelf (play/) and the Game Night home page open with no internet.
// offline-files.json lists every file with a fingerprint (made by tools/offline-list.js). Pages ask for a "save",
// which downloads only what is new or changed. Online, pages always come from the website first, so updates show right away.
// The TV games are left alone: they need the internet to talk to the phones.
const FILES = 'gn-files', FONTS = 'gn-fonts', LIST = 'offline-files.json';
const BASE = new URL('./', self.location).href;
const isFont = u => /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
// one saved copy per file: drop ?v=... and treat a folder as its index.html
const keyOf = u => { const k = u.origin + u.pathname; return k.endsWith('/') ? k + 'index.html' : k; };
let known = null;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function savedList() {
  if (known) return known;
  const r = await (await caches.open(FILES)).match(BASE + LIST);
  return known = r ? await r.json() : { files: {}, fonts: [] };
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.headers.has('range')) return;
  const u = new URL(e.request.url);
  if (isFont(u)) return e.respondWith(font(e.request.url));
  if (!u.href.startsWith(BASE) || u.pathname.endsWith('/' + LIST) || u.pathname.endsWith('/tv.html')) return;
  e.respondWith(page(e, u));
});

async function page(e, u) {
  const key = keyOf(u), c = await caches.open(FILES), rel = key.slice(BASE.length);
  const shelf = rel.startsWith('play/');
  if (shelf && await isLite()) { const s = await c.match(key); if (s) return s; }
  // "no-cache" asks the website if the file changed, so an old browser copy never replaces a newer saved one
  const live = (shelf ? fetch(u.href, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (shelf && r.redirected) return Response.redirect(r.url);
    if (shelf && r.status === 200) { const copy = r.clone(); e.waitUntil(c.put(key, copy).catch(() => {})); }
    return r;
  });
  // shelf games also fall back when the connection hangs; the join page waits so it never mixes old and new code
  const slow = shelf ? new Promise(ok => setTimeout(async () => { const s = await c.match(key); if (s) ok(s); }, 5000)) : null;
  try { return await (slow ? Promise.race([live, slow]) : live); }
  catch (err) { const s = await c.match(key); if (s) { live.catch(() => {}); return s; } throw err; }
}

async function font(url) {
  const c = await caches.open(FONTS), s = await c.match(url);
  if (s) return s;
  const r = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (r.ok) c.put(url, r.clone()).catch(() => {});
  return r;
}

// "lite" = the person is on a phone hotspot: play from the saved copies and leave the internet alone
let lite = null;
const isLite = async () => lite ??= !!(await (await caches.open(FILES)).match(BASE + 'lite'));
async function setLite(on) {
  lite = on; const c = await caches.open(FILES);
  return on ? c.put(BASE + 'lite', new Response('1')) : c.delete(BASE + 'lite');
}

let saving = null;
self.addEventListener('message', e => {
  if (e.data && 'lite' in Object(e.data)) return e.waitUntil(setLite(e.data.lite));
  if (e.data !== 'save') return;
  saving ||= save().finally(() => { saving = null; });
  e.waitUntil(saving.then(() => tell({ saved: true }), () => tell({ saved: false })));
});
const tell = async m => { for (const w of await self.clients.matchAll({ includeUncontrolled: true })) w.postMessage(m); };

async function save() {
  const c = await caches.open(FILES);
  const r = await fetch(BASE + LIST, { cache: 'no-cache' });
  if (!r.ok) throw new Error('no list');
  const next = await r.clone().json(), old = await savedList();
  const have = new Set((await c.keys()).map(q => q.url));
  const todo = Object.keys(next.files).filter(f => old.files[f] !== next.files[f] || !have.has(BASE + f));
  let done = 0, bad = 0;
  const work = async () => {
    for (let f; (f = todo.pop());) {
      try { const x = await fetch(BASE + f, { cache: 'no-cache' }); if (!x.ok) throw 0; await c.put(BASE + f, x); } catch (_) { bad++; }
      if (++done % 10 === 0) tell({ left: todo.length });
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
  for (const f in old.files) if (!(f in next.files)) await c.delete(BASE + f);
  await saveFonts(next.fonts);
  if (bad) throw new Error('some files failed');
  await c.put(BASE + LIST, r); known = next;
}

// Text fonts: English letters only. Symbol fonts: all of it. Emoji: the phone's own are fine offline.
async function saveFonts(urls) {
  for (const url of urls) try {
    const css = await (await font(url)).clone().text();
    const want = css.split('@font-face').map((b, i, a) => ({ b, tag: (a[i - 1] || '').match(/\/\* ([\w-]+|\[\d+\]) \*\/\s*$/)?.[1] }))
      .filter(x => /url\(/.test(x.b) && !/Noto Color Emoji/.test(x.b) && (!x.tag || ['latin', 'music', 'math', 'symbols'].includes(x.tag)));
    for (const x of want) await font(x.b.match(/url\(([^)]+)\)/)[1].replace(/['"]/g, ''));
  } catch (_) { /* a missing font never blocks a game */ }
}
