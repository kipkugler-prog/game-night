// Sound Mash sounds: every sound is made on the fly with the Web Audio API (no sound files).
// play(id) plays one sound now and returns how long it lasts in seconds.
let ctx = null;
function ac() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
// browsers only allow sound after a tap or click, so wake the audio on the first one
export function unlockAudio() { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); g.gain.value = 0; o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + .02); }
if (typeof document !== 'undefined') ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, unlockAudio, { passive: true }));

function out(c, vol = .5) { const g = c.createGain(); g.gain.value = vol; g.connect(c.destination); return g; }
// one tone: type, list of [time, freq] points, length, volume, and an optional low-pass filter
function tone(c, dest, t0, { type = 'sine', f = [[0, 440]], dur = .4, vol = .4, attack = .01, lp = 0, vib = 0, vibF = 6 }) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type;
  o.frequency.setValueAtTime(f[0][1], t0);
  for (const [t, v] of f.slice(1)) o.frequency.exponentialRampToValueAtTime(Math.max(20, v), t0 + t);
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  let node = o;
  if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vibF; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t0); l.stop(t0 + dur + .05); }
  if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; node.connect(fl); node = fl; }
  node.connect(g).connect(dest); o.start(t0); o.stop(t0 + dur + .05);
}
let noiseBuf = null;
function noise(c, dest, t0, { dur = .4, vol = .4, type = 'lowpass', f = [[0, 1200]], q = 1, attack = .005 }) {
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = noiseBuf; s.loop = true;
  fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f[0][1], t0);
  for (const [t, v] of f.slice(1)) fl.frequency.exponentialRampToValueAtTime(Math.max(20, v), t0 + t);
  g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  s.connect(fl).connect(g).connect(dest); s.start(t0); s.stop(t0 + dur + .05);
}
const N = n => 440 * Math.pow(2, (n - 69) / 12); // midi note to Hz

// each sound: id, name, emoji, length, and how to make it
const DEF = [
  ['boing', 'Boing', '🦘', 1, (c, d, t) => tone(c, d, t, { f: [[0, 120], [.08, 420], [.9, 160]], dur: 1, vol: .5, vib: 40, vibF: 14 })],
  ['whistleup', 'Slide whistle up', '⬆️', 1.1, (c, d, t) => tone(c, d, t, { f: [[0, 380], [1, 1700]], dur: 1.05, vol: .35, vib: 12, vibF: 7 })],
  ['whistledown', 'Slide whistle down', '⬇️', 1.1, (c, d, t) => tone(c, d, t, { f: [[0, 1700], [1, 300]], dur: 1.05, vol: .35, vib: 12, vibF: 7 })],
  ['laser', 'Laser blaster', '🔫', .9, (c, d, t) => { for (let i = 0; i < 3; i++) tone(c, d, t + i * .28, { type: 'square', f: [[0, 1800], [.22, 120]], dur: .25, vol: .18 }); }],
  ['pop', 'Pop!', '🎈', .4, (c, d, t) => { noise(c, d, t, { dur: .08, vol: .6, type: 'highpass', f: [[0, 1500]] }); tone(c, d, t, { f: [[0, 900], [.1, 300]], dur: .12, vol: .3 }); }],
  ['honk', 'Clown horn', '🤡', 1, (c, d, t) => { for (let i = 0; i < 2; i++) tone(c, d, t + i * .42, { type: 'sawtooth', f: [[0, 330], [.3, 300]], dur: .34, vol: .3, lp: 1400, attack: .02 }); }],
  ['siren', 'Siren', '🚨', 2, (c, d, t) => tone(c, d, t, { f: [[0, 650]], dur: 2, vol: .28, vib: 220, vibF: 1.6, type: 'triangle' })],
  ['drumroll', 'Drum roll + crash', '🥁', 2, (c, d, t) => { for (let i = 0; i < 26; i++) noise(c, d, t + i * .055, { dur: .05, vol: .25 + i * .01, f: [[0, 900]] }); noise(c, d, t + 1.45, { dur: .55, vol: .45, type: 'highpass', f: [[0, 5000]] }); }],
  ['ding', 'Ding!', '🛎️', 1.2, (c, d, t) => { tone(c, d, t, { f: [[0, 1760]], dur: 1.2, vol: .3 }); tone(c, d, t, { f: [[0, 2640]], dur: .8, vol: .12 }); }],
  ['sadtrombone', 'Sad trombone', '😢', 2.1, (c, d, t) => { [N(62), N(61), N(60), N(59)].forEach((f, i) => tone(c, d, t + i * .45, { type: 'sawtooth', f: [[0, f], [i === 3 ? .8 : .4, i === 3 ? f * .97 : f]], dur: i === 3 ? .9 : .42, vol: .22, lp: 1200, vib: i === 3 ? 6 : 0, vibF: 5, attack: .05 })); }],
  ['fanfare', 'Ta-da!', '🎺', 1.3, (c, d, t) => { [N(72), N(76), N(79), N(84)].forEach((f, i) => tone(c, d, t + i * .12, { type: 'square', f: [[0, f]], dur: i === 3 ? .9 : .12, vol: .14, lp: 3000 })); }],
  ['burp', 'Big burp', '😮', 1, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 95], [.3, 70], [.8, 60]], dur: .85, vol: .45, lp: 600, vib: 18, vibF: 23, attack: .04 })],
  ['splat', 'Splat', '🍅', .6, (c, d, t) => noise(c, d, t, { dur: .5, vol: .7, f: [[0, 2500], [.4, 150]] })],
  ['whoosh', 'Whoosh', '💨', 1, (c, d, t) => noise(c, d, t, { dur: .9, vol: .45, type: 'bandpass', q: 3, f: [[0, 300], [.45, 2600], [.9, 400]], attack: .3 })],
  ['thunder', 'Thunder', '⛈️', 2.4, (c, d, t) => { noise(c, d, t, { dur: .3, vol: .7, f: [[0, 3000]] }); noise(c, d, t + .1, { dur: 2.3, vol: .8, f: [[0, 400], [2.2, 60]], attack: .2 }); }],
  ['heartbeat', 'Heartbeat', '💓', 2, (c, d, t) => { for (let i = 0; i < 3; i++) { tone(c, d, t + i * .65, { f: [[0, 70], [.12, 45]], dur: .14, vol: .8 }); tone(c, d, t + i * .65 + .2, { f: [[0, 60], [.12, 40]], dur: .14, vol: .6 }); } }],
  ['ticktock', 'Tick tock', '⏰', 2, (c, d, t) => { for (let i = 0; i < 6; i++) noise(c, d, t + i * .33, { dur: .04, vol: .6, type: 'bandpass', q: 8, f: [[0, i % 2 ? 2200 : 3200]] }); }],
  ['alarm', 'Alarm clock', '⏰', 1.6, (c, d, t) => { for (let i = 0; i < 8; i++) tone(c, d, t + i * .2, { type: 'square', f: [[0, 2100]], dur: .1, vol: .1 }); }],
  ['robot', 'Robot beeps', '🤖', 1.6, (c, d, t) => { const ns = [600, 900, 450, 1200, 750, 500, 1000]; ns.forEach((f, i) => tone(c, d, t + i * .21, { type: 'square', f: [[0, f]], dur: .16, vol: .12, lp: 2500 })); }],
  ['twang', 'Twang!', '🪃', 1.2, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 160]], dur: 1.2, vol: .3, lp: 1800, vib: 25, vibF: 9 })],
  ['squeak', 'Squeaky toy', '🐭', .7, (c, d, t) => { tone(c, d, t, { f: [[0, 1400], [.12, 2600]], dur: .16, vol: .25 }); tone(c, d, t + .3, { f: [[0, 1500], [.12, 2800]], dur: .16, vol: .25 }); }],
  ['zap', 'Zap!', '⚡', .6, (c, d, t) => { tone(c, d, t, { type: 'sawtooth', f: [[0, 2400], [.5, 60]], dur: .5, vol: .25 }); noise(c, d, t, { dur: .3, vol: .3, type: 'highpass', f: [[0, 3000]] }); }],
  ['rain', 'Rain shower', '🌧️', 2.2, (c, d, t) => { noise(c, d, t, { dur: 2.2, vol: .35, type: 'highpass', f: [[0, 2500]], attack: .4 }); for (let i = 0; i < 14; i++) noise(c, d, t + Math.random() * 2, { dur: .03, vol: .3, type: 'bandpass', q: 5, f: [[0, 3000 + Math.random() * 3000]] }); }],
  ['bubbles', 'Bubbles', '🫧', 1.4, (c, d, t) => { for (let i = 0; i < 7; i++) tone(c, d, t + i * .18 + Math.random() * .05, { f: [[0, 300 + Math.random() * 300], [.1, 900 + Math.random() * 500]], dur: .12, vol: .25 }); }],
  ['knock', 'Knock knock', '🚪', 1.4, (c, d, t) => { [0, .2, .7, .9].forEach(x => { noise(c, d, t + x, { dur: .1, vol: .8, f: [[0, 500]] }); tone(c, d, t + x, { f: [[0, 160], [.08, 90]], dur: .1, vol: .5 }); }); }],
  ['cuckoo', 'Cuckoo clock', '🐦', 1.8, (c, d, t) => { for (let i = 0; i < 2; i++) { tone(c, d, t + i * .8, { f: [[0, N(79)]], dur: .3, vol: .3 }); tone(c, d, t + i * .8 + .32, { f: [[0, N(75)]], dur: .4, vol: .3 }); } }],
  ['sparkle', 'Magic sparkle', '✨', 1.4, (c, d, t) => { for (let i = 0; i < 10; i++) tone(c, d, t + i * .11, { f: [[0, N(84 + [0, 4, 7, 12, 16][i % 5])]], dur: .5, vol: .12 }); }],
  ['gameover', 'Game over', '👾', 1.5, (c, d, t) => { [N(67), N(63), N(60), N(55)].forEach((f, i) => tone(c, d, t + i * .3, { type: 'square', f: [[0, f]], dur: i === 3 ? .6 : .26, vol: .14, lp: 3000 })); }],
  ['coin', 'Coin', '🪙', .7, (c, d, t) => { tone(c, d, t, { type: 'square', f: [[0, N(83)]], dur: .08, vol: .14 }); tone(c, d, t + .08, { type: 'square', f: [[0, N(88)]], dur: .5, vol: .14 }); }],
  ['jump', 'Jump', '🦗', .5, (c, d, t) => tone(c, d, t, { type: 'square', f: [[0, 250], [.3, 900]], dur: .35, vol: .14, lp: 3000 })],
  ['crash', 'Crash!', '💥', 1.6, (c, d, t) => { noise(c, d, t, { dur: 1.5, vol: .8, type: 'highpass', f: [[0, 1200]] }); for (let i = 0; i < 6; i++) noise(c, d, t + .05 + Math.random() * .6, { dur: .15, vol: .5, type: 'bandpass', q: 6, f: [[0, 2000 + Math.random() * 4000]] }); }],
  ['yawn', 'Big yawn', '🥱', 1.8, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 300], [.6, 520], [1.7, 180]], dur: 1.75, vol: .25, lp: 900, attack: .3 })],
  ['duck', 'Duck quack', '🦆', 1, (c, d, t) => { for (let i = 0; i < 2; i++) tone(c, d, t + i * .4, { type: 'sawtooth', f: [[0, 520], [.2, 380]], dur: .22, vol: .3, lp: 1600, vib: 30, vibF: 40 }); }],
  ['cowbell', 'Cowbell', '🔔', 1.2, (c, d, t) => { for (let i = 0; i < 3; i++) { tone(c, d, t + i * .35, { type: 'square', f: [[0, 560]], dur: .3, vol: .1, lp: 2500 }); tone(c, d, t + i * .35, { type: 'square', f: [[0, 845]], dur: .3, vol: .08, lp: 2500 }); } }],
  ['fart', 'Whoopee cushion', '💨', 1.1, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 140], [.5, 90], [1, 70]], dur: 1, vol: .45, lp: 500, vib: 30, vibF: 32, attack: .03 })],
  ['dog', 'Dog bark', '🐶', 1, (c, d, t) => { for (let i = 0; i < 2; i++) { tone(c, d, t + i * .4, { type: 'sawtooth', f: [[0, 420], [.12, 260]], dur: .16, vol: .35, lp: 1500 }); noise(c, d, t + i * .4, { dur: .14, vol: .25, type: 'bandpass', q: 2, f: [[0, 900]] }); } }],
  ['cat', 'Cat meow', '🐱', 1.1, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 500], [.35, 950], [1, 600]], dur: 1, vol: .22, lp: 2200, attack: .1, vib: 10, vibF: 6 })],
  ['cow', 'Cow moo', '🐮', 1.6, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 150], [.5, 175], [1.5, 110]], dur: 1.55, vol: .35, lp: 700, attack: .2 })],
  ['rooster', 'Rooster', '🐓', 1.8, (c, d, t) => { [[0, 700, 900, .25], [.3, 900, 1100, .25], [.6, 1100, 1300, .3], [.95, 1300, 700, .8]].forEach(([x, a, b, l]) => tone(c, d, t + x, { type: 'sawtooth', f: [[0, a], [l, b]], dur: l, vol: .18, lp: 2600, vib: 20, vibF: 18 })); }],
  ['owl', 'Owl hoot', '🦉', 1.6, (c, d, t) => { [0, .45, .7].forEach((x, i) => tone(c, d, t + x, { f: [[0, 420], [.2, 380]], dur: i ? .22 : .35, vol: .35, attack: .05 })); }],
  ['bee', 'Buzzing bee', '🐝', 1.6, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 220], [.8, 260], [1.5, 200]], dur: 1.55, vol: .14, lp: 1800, vib: 30, vibF: 3 })],
  ['monkey', 'Silly monkey', '🐒', 1.3, (c, d, t) => { for (let i = 0; i < 5; i++) tone(c, d, t + i * .22, { type: 'square', f: [[0, 900], [.15, 1500]], dur: .18, vol: .1, lp: 2500 }); }],
  ['frog', 'Frog ribbit', '🐸', 1, (c, d, t) => { for (let i = 0; i < 2; i++) tone(c, d, t + i * .4, { type: 'square', f: [[0, 180], [.18, 260]], dur: .2, vol: .2, lp: 900, vib: 50, vibF: 60 }); }],
  ['elephant', 'Elephant', '🐘', 1.5, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 400], [.3, 900], [1.4, 700]], dur: 1.45, vol: .25, lp: 2400, vib: 60, vibF: 9, attack: .1 })],
  ['ghost', 'Spooky ghost', '👻', 2, (c, d, t) => tone(c, d, t, { f: [[0, 500], [.7, 800], [1.9, 350]], dur: 1.95, vol: .3, vib: 30, vibF: 5, attack: .4 })],
  ['evil', 'Evil laugh', '😈', 1.8, (c, d, t) => { for (let i = 0; i < 6; i++) tone(c, d, t + i * .26, { type: 'sawtooth', f: [[0, 160 - i * 8], [.2, 120 - i * 8]], dur: .22, vol: .3, lp: 900 }); }],
  ['giggle', 'Giggle', '🤭', 1.2, (c, d, t) => { for (let i = 0; i < 6; i++) tone(c, d, t + i * .16, { type: 'triangle', f: [[0, 900 + i * 40], [.1, 700]], dur: .12, vol: .22 }); }],
  ['ouch', 'Ouch!', '🤕', .7, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 600], [.1, 900], [.6, 300]], dur: .62, vol: .25, lp: 2000 })],
  ['bonk', 'Bonk!', '🔨', .5, (c, d, t) => { tone(c, d, t, { f: [[0, 700], [.3, 200]], dur: .35, vol: .5 }); noise(c, d, t, { dur: .06, vol: .5, f: [[0, 3000]] }); }],
  ['spring', 'Spring', '🌀', 1.1, (c, d, t) => tone(c, d, t, { type: 'triangle', f: [[0, 200], [1, 260]], dur: 1.05, vol: .35, vib: 120, vibF: 18 })],
  ['blub', 'Underwater', '🐠', 1.8, (c, d, t) => { for (let i = 0; i < 9; i++) tone(c, d, t + i * .19, { f: [[0, 150 + Math.random() * 120], [.15, 300 + Math.random() * 200]], dur: .16, vol: .3, lp: 700 }); }],
  ['engine', 'Car engine', '🚗', 2, (c, d, t) => tone(c, d, t, { type: 'sawtooth', f: [[0, 50], [.6, 70], [1.4, 140], [1.9, 90]], dur: 1.95, vol: .35, lp: 600, vib: 12, vibF: 25, attack: .1 })],
  ['train', 'Train whistle', '🚂', 1.6, (c, d, t) => { [N(74), N(77), N(81)].forEach(f => tone(c, d, t, { type: 'triangle', f: [[0, f]], dur: 1.5, vol: .14, attack: .08 })); noise(c, d, t, { dur: 1.5, vol: .12, type: 'bandpass', q: 2, f: [[0, 2000]] }); }],
  ['ufo', 'UFO', '🛸', 2, (c, d, t) => tone(c, d, t, { f: [[0, 900]], dur: 2, vol: .2, vib: 500, vibF: 9, type: 'triangle' })],
  ['powerup', 'Power up', '🍄', 1, (c, d, t) => { for (let i = 0; i < 8; i++) tone(c, d, t + i * .08, { type: 'square', f: [[0, N(60 + i * 3)]], dur: .1, vol: .12, lp: 3500 }); }],
  ['clap', 'Applause', '👏', 2, (c, d, t) => { for (let i = 0; i < 40; i++) noise(c, d, t + Math.random() * 1.8, { dur: .04, vol: .35, type: 'bandpass', q: 1.5, f: [[0, 1200 + Math.random() * 1500]] }); }],
  ['boo', 'Crowd says aww', '😩', 1.6, (c, d, t) => { [180, 200, 230, 260].forEach(f => tone(c, d, t, { type: 'sawtooth', f: [[0, f * 1.3], [1.5, f]], dur: 1.55, vol: .08, lp: 900, attack: .2 })); }],
  ['piano', 'Spooky piano', '🎹', 1.6, (c, d, t) => { [N(48), N(51), N(54), N(57)].forEach((f, i) => tone(c, d, t + i * .3, { type: 'triangle', f: [[0, f]], dur: .9, vol: .3 })); }],
  ['xylo', 'Xylophone', '🎶', 1.2, (c, d, t) => { [N(72), N(74), N(76), N(77), N(79), N(81)].forEach((f, i) => tone(c, d, t + i * .12, { f: [[0, f]], dur: .3, vol: .25 })); }],
  ['gong', 'Gong', '🥇', 2.4, (c, d, t) => { [110, 163, 247, 330].forEach((f, i) => tone(c, d, t, { f: [[0, f], [2.3, f * .98]], dur: 2.35, vol: .22 / (i + 1), attack: .02 })); noise(c, d, t, { dur: .2, vol: .3, f: [[0, 2000]] }); }],
  ['snore', 'Snoring', '😴', 2.4, (c, d, t) => { for (let i = 0; i < 2; i++) { noise(c, d, t + i * 1.2, { dur: .7, vol: .4, type: 'bandpass', q: 3, f: [[0, 200], [.6, 350]], attack: .25 }); tone(c, d, t + i * 1.2 + .75, { f: [[0, 900], [.3, 1300]], dur: .32, vol: .1 }); } }],
  ['chomp', 'Chomp chomp', '😋', 1.2, (c, d, t) => { for (let i = 0; i < 4; i++) noise(c, d, t + i * .28, { dur: .12, vol: .6, f: [[0, 700], [.1, 200]] }); }],
  ['slurp', 'Slurp', '🥤', 1.1, (c, d, t) => noise(c, d, t, { dur: 1, vol: .4, type: 'bandpass', q: 9, f: [[0, 300], [1, 1800]], attack: .05 })],
  ['sneeze', 'Big sneeze', '🤧', 1.4, (c, d, t) => { tone(c, d, t, { type: 'sawtooth', f: [[0, 400], [.7, 700]], dur: .75, vol: .15, lp: 1500, attack: .3 }); noise(c, d, t + .8, { dur: .5, vol: .8, type: 'highpass', f: [[0, 1800]] }); }],
];
export const SOUNDS = DEF.map(([id, name, emoji, len]) => ({ id, name, emoji, len }));
const BY = Object.fromEntries(DEF.map(x => [x[0], x]));
export const soundName = id => (BY[id] ? BY[id][1] : id);
export const soundEmoji = id => (BY[id] ? BY[id][2] : '🔊');
export function play(id, delay = 0, vol = .9) {
  const c = ac(), s = BY[id]; if (!c || !s) return s ? s[3] : 0;
  try { s[4](c, out(c, vol), c.currentTime + .03 + delay); } catch (e) {}
  return s[3];
}
// play two sounds one after the other; returns the total length in seconds
export function playPair(a, b, delay = 0) {
  const la = (BY[a] || [])[3] || 0; play(a, delay); play(b, delay + la + .25); return la + .25 + ((BY[b] || [])[3] || 0);
}
export const pairLen = (a, b) => ((BY[a] || [])[3] || 0) + .25 + ((BY[b] || [])[3] || 0);
