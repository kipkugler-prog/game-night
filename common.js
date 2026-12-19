// Shared helpers for the TV and phone pages.
import { PACKS, TRIVIA, IDEAS, CHAPTERS, FIBS, QUIPS, DOODLES } from './content.js?v=20261219b';

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const rid = () => Math.random().toString(36).slice(2, 9);
export const clean = o => JSON.parse(JSON.stringify(o ?? null));
export const norm = s => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
export const arr = x => Array.isArray(x) ? x.filter(v => v !== undefined && v !== null) : (x && typeof x === 'object' ? Object.keys(x).sort((a, b) => a - b).map(k => x[k]) : []);
export const obj = x => (x && typeof x === 'object') ? x : {};

// 20 player colors, readable on the dark green ground
export const PCOLORS = ['#ffd23f', '#e6c3ff', '#a8f0ff', '#ff7aa8', '#5fe0b5', '#ffa94d', '#b9a3ff', '#7fd1ff', '#f6efe2', '#ff8a6b', '#c6f36b', '#ff5fd2', '#4fd3ff', '#ffb3c7', '#9be7a1', '#ffc56b', '#d0a8ff', '#7ee0d6', '#f9e46c', '#ff9e9e'];
export const ANS = [
  { c: '#e2465d', k: 'A' }, { c: '#2f7fd8', k: 'B' }, { c: '#e3a008', k: 'C' }, { c: '#25a06a', k: 'D' }, { c: '#8d5bd6', k: 'E' }, { c: '#e0702a', k: 'F' },
  { c: '#c94f97', k: 'G' }, { c: '#1f9e97', k: 'H' }, { c: '#5a6b7a', k: 'I' }, { c: '#8a5a2b', k: 'J' }
];
export const LEVELS = { B: 'Beginner', I: 'Intermediate', X: 'Expert' };
export const initials = n => String(n || '?').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?';

export function avatar(p, size = '') {
  const col = p && p.color ? p.color : '#ccc';
  return `<span class="av ${size}" style="--pc:${col}">${esc(initials(p && p.name))}</span>`;
}

// ---------- content: built into content.js (no spreadsheet) ----------
// ---------- big question decks (decks/*.json, loaded by the TV only when a game picks one) ----------
// Open decks adapt questions from Open Trivia Database (opentdb.com) and OpenTriviaQA, both CC BY-SA 4.0; Marvel, Disney & Pixar, Star Wars and Kids Corner are our own.
export const DECKS = [
  { id: 'kids', name: 'Kids Corner', color: '#f28c28', n: 216 },
  { id: 'disney', name: 'Disney & Pixar', color: '#3b6fd8', n: 106 },
  { id: 'marvel', name: 'Marvel', color: '#d32f2f', n: 72 },
  { id: 'starwars', name: 'Star Wars', color: '#222b45', n: 80 },
  { id: 'movies', name: 'Movies & TV', color: '#c2185b', n: 2600 },
  { id: 'science', name: 'Science & Nature', color: '#2e7d32', n: 2600 },
  { id: 'geo', name: 'Geography & World', color: '#1565c0', n: 2600 },
  { id: 'history', name: 'History', color: '#8d6e63', n: 1405 },
  { id: 'music', name: 'Music', color: '#7b1fa2', n: 2600 },
  { id: 'books', name: 'Books & Words', color: '#5d4037', n: 904 },
  { id: 'sports', name: 'Sports & Cars', color: '#ef6c00', n: 1959 },
  { id: 'games', name: 'Video & Board Games', color: '#00897b', n: 1114 },
  { id: 'general', name: 'General Knowledge', color: '#546e7a', n: 2600 }
];
export const DECK_IDS = new Set(DECKS.map(d => d.id));
export const DECK_TOTAL = DECKS.reduce((t, d) => t + d.n, 0);
export const DECK_CREDIT = 'Deck questions adapted from Open Trivia Database and OpenTriviaQA (CC BY-SA 4.0).';
const deckCache = {};
export async function loadDeck(id) {
  if (deckCache[id]) return deckCache[id];
  const r = await fetch(`decks/${id}.json?v=20261219b`);
  if (!r.ok) throw new Error('deck ' + id);
  const a = await r.json();
  return (deckCache[id] = a.map(t => ({ level: t.l || 'I', cat: t.d || id, q: t.q, a: t.a, w: t.w || [], fo: t.fo || 0, tf: t.tf || 0, story: '', src: '', img: '', cal: null })));
}

export async function loadContent() {
  const cats = PACKS.filter(p => p.id !== 'mix').map(p => ({ id: p.id, name: p.name, short: p.short, color: p.color, t: '#fff' })).concat(DECKS.map(d => ({ id: d.id, name: d.name, short: d.name, color: d.color, t: '#fff' })));
  return {
    note: 'Game Night', packs: PACKS, categories: cats, chapters: CHAPTERS,
    trivia: TRIVIA.map(t => ({ level: t.l, cat: t.p, q: t.q, a: t.a, w: t.w, story: t.s || '', src: t.src || '', img: '', cal: null })),
    ideas: IDEAS, fibs: FIBS, quips: QUIPS.slice(), doodles: DOODLES.slice()
  };
}

export function imgURL(v) {
  v = String(v || '').trim();
  if (!v) return '';
  // a pasted Google Drive share link: pull out the file id
  const m = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/);
  if (m) v = m[1];
  else if (/^(https?:|data:)/.test(v) || /\.(jpe?g|png|webp|gif)$/i.test(v)) return v;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(v)}=w1600`; // a Google Drive file id shared as "anyone with the link"
}

// ---------- drawing ----------
export const INK = ['#1d2a24', '#e2465d', '#2f7fd8', '#25a06a', '#e3a008', '#8d5bd6', '#8a5a2b', '#ffffff'];
export const PEN = [6, 14, 30];
// a drawing is a list of strokes; each stroke is a flat array: [inkIndex, penIndex, x1, y1, x2, y2, ...] in a 1000 x 1000 box
export function drawStrokes(cv, strokes, upto = Infinity) {
  const ctx = cv.getContext('2d'), s = cv.width / 1000;
  ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let left = upto;
  for (const st of arr(strokes)) {
    const a = arr(st); if (a.length < 4) continue;
    ctx.strokeStyle = INK[a[0]] || '#1d2a24'; ctx.lineWidth = (PEN[a[1]] || 10) * s;
    ctx.beginPath(); ctx.moveTo(a[2] * s, a[3] * s);
    if (a.length === 4) ctx.lineTo(a[2] * s + 0.1, a[3] * s);
    for (let i = 4; i < a.length; i += 2) { if (left-- <= 0) break; ctx.lineTo(a[i] * s, a[i + 1] * s); }
    ctx.stroke(); if (left <= 0) break;
  }
}
export function animateStrokes(cv, strokes, ms = 2600) {
  const total = arr(strokes).reduce((n, s) => n + Math.max(1, (arr(s).length - 2) / 2), 0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !total) { drawStrokes(cv, strokes); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / ms); drawStrokes(cv, strokes, Math.ceil(total * k)); if (k < 1 && cv.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// ---------- calendar ring for Grandma's 2027 calendar pages ----------
export function calRing(m, d) {
  const off = new Date(2027, m - 1, 1).getDay(), idx = d - 1 + off, col = idx % 7, row = Math.floor(idx / 7);
  return `left:${1.24 + 13.31 * col}%;top:${17.41 + 13.34 * row}%;width:13.31%;height:13.34%`;
}
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
