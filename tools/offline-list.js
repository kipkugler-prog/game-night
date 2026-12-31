#!/usr/bin/env node
// Rebuilds offline-files.json, the list of files sw.js saves for offline play. Run after any change: node tools/offline-list.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f));
const walk = d => !fs.existsSync(path.join(root, d)) ? [] : fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
const files = new Set(['index.html', 'app.css', 'phone.css', 'app-install.js', 'offline.js', 'manifest.webmanifest', ...walk('appicon'), ...walk('play')]
  .filter(f => fs.existsSync(path.join(root, f))));
const follow = f => { if (files.has(f)) return; files.add(f); for (const m of read(f).toString().matchAll(/(?:from|import)\s*['"]\.\/([\w.-]+\.js)/g)) follow(m[1]); };
follow('phone.js');
const fonts = new Set();
for (const f of files) if (/\.(html|js)$/.test(f)) for (const m of read(f).toString().matchAll(/https:\/\/fonts\.googleapis\.com\/css2\?[^"'`\s)]+/g)) fonts.add(m[0].replace(/&amp;/g, '&'));
const out = { files: {}, fonts: [...fonts].sort() };
for (const f of [...files].sort()) out.files[f] = crypto.createHash('sha1').update(read(f)).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(root, 'offline-files.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out.files).length + ' files, ' + out.fonts.length + ' font links');
