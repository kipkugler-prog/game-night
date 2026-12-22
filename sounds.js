// Sound Mash sounds: real recordings (CC0 / public domain, see sfx/README.md), one short mp3 each in sfx/.
// play(id) plays a sound; the TV loads every sound when Sound Mash starts so playback is instant.
let ctx = null;
function ac() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
// browsers only allow sound after a tap or click, so wake the audio on the first one
export function unlockAudio() { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(); g.gain.value = 0; o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + .02); }
if (typeof document !== 'undefined') ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, unlockAudio, { passive: true }));

// id, name, emoji, length in seconds
const DEF = [
  ["v_winner", "\"Winner!\"", "🏆", 0.64],
  ["v_youwin", "\"You win!\"", "🥇", 0.64],
  ["v_youlose", "\"You lose!\"", "👎", 0.85],
  ["v_loser", "\"Loser!\"", "😜", 0.64],
  ["v_congrats", "\"Congratulations!\"", "🎊", 1.45],
  ["v_flawless", "\"Flawless victory!\"", "💯", 1.07],
  ["v_gameover", "\"Game over!\"", "☠️", 0.88],
  ["v_tie", "\"It's a tie!\"", "🤝", 0.82],
  ["v_fight", "\"Fight!\"", "🥊", 0.62],
  ["v_prepare", "\"Prepare yourself!\"", "😤", 1.06],
  ["v_suddendeath", "\"Sudden death!\"", "⚡", 0.90],
  ["v_finalround", "\"Final round!\"", "🔔", 0.95],
  ["v_combo", "\"Combo breaker!\"", "🔨", 1.18],
  ["v_hurry", "\"Hurry up!\"", "🏃", 0.74],
  ["v_correct", "\"Correct!\"", "✅", 0.74],
  ["v_wrong", "\"Wrong!\"", "❌", 0.61],
  ["v_highscore", "\"New high score!\"", "📈", 1.07],
  ["v_levelup", "\"Level up!\"", "⬆️", 0.76],
  ["v_missionfailed", "\"Mission failed!\"", "🫡", 1.14],
  ["v_fireinthehole", "\"Fire in the hole!\"", "🧨", 1.01],
  ["v_lookout", "\"Look out!\"", "👀", 0.78],
  ["v_getdown", "\"Get down!\"", "🙇", 0.75],
  ["v_medic", "\"Medic!\"", "🩹", 0.63],
  ["v_goGoGo", "\"Go go go!\"", "🏁", 1.10],
  ["v_ready", "\"Ready?\"", "🤔", 0.73],
  ["dog", "Dog bark", "🐶", 2.04],
  ["puppy", "Sad puppy", "🥺", 2.53],
  ["cat", "Cat meow", "🐱", 1.1],
  ["purr", "Cat purr", "😻", 1.44],
  ["cow", "Cow moo", "🐮", 1.52],
  ["sheep", "Sheep baa", "🐑", 0.78],
  ["goat", "Goat", "🐐", 0.94],
  ["horse", "Horse neigh", "🐴", 1.57],
  ["pig", "Pig squeal", "🐷", 1.23],
  ["chicks", "Baby chicks", "🐣", 0.71],
  ["trot", "Horse trotting", "🏇", 2.53],
  ["gorilla", "Gorilla", "🦍", 1.54],
  ["bear", "Bear growl", "🐻", 1.07],
  ["penguin", "Penguin", "🐧", 0.5],
  ["seagull", "Seagull", "🐦", 2.53],
  ["crow", "Crow caw", "🐦‍⬛", 0.57],
  ["frog", "Frog croak", "🐸", 0.91],
  ["birds", "Birds singing", "🐤", 2.53],
  ["bug", "Buzzing bug", "🐝", 0.81],
  ["bat", "Bat squeak", "🦇", 1.41],
  ["camel", "Camel groan", "🐫", 2.53],
  ["rat", "Squeaky rat", "🐭", 0.24],
  ["roar", "Monster roar", "🦖", 2.53],
  ["howl", "Wolf howl", "🐺", 0.73],
  ["cough", "Cough cough", "😷", 0.42],
  ["burp", "Big burp", "😮", 0.71],
  ["fart", "Toot", "💨", 0.89],
  ["snore", "Snoring", "😴", 0.97],
  ["sneeze", "Big sneeze", "🤧", 1.83],
  ["evil", "Evil laugh", "😈", 2.59],
  ["laugh", "Laughing", "😂", 3.03],
  ["aww", "Awww!", "🥹", 0.55],
  ["raspberry", "Raspberry", "😝", 0.63],
  ["nomnom", "Nom nom", "😋", 0.34],
  ["crunch", "Crunch", "🥕", 1.02],
  ["gulp", "Gulp", "🥤", 0.34],
  ["cheer", "Cheering", "🙌", 1.93],
  ["applause", "Applause", "👏", 2.98],
  ["heartbeat", "Heartbeat", "💓", 1.18],
  ["whistle", "Whistle", "😗", 0.76],
  ["doorbell", "Doorbell", "🚪", 1.2],
  ["phone", "Old phone ring", "☎️", 2.53],
  ["tick", "Ticking clock", "⏰", 2.53],
  ["alarm", "Alarm clock", "⏰", 2.35],
  ["kettle", "Tea kettle", "🫖", 2.53],
  ["microwave", "Microwave ding", "🍿", 2.04],
  ["register", "Cash register", "💰", 1.93],
  ["camera", "Camera click", "📸", 1.54],
  ["typewriter", "Typewriter ding", "⌨️", 1.1],
  ["bikehorn", "Clown horn", "🤡", 0.76],
  ["carhorn", "Car horn", "🚗", 0.5],
  ["engine", "Car starting", "🔑", 1.67],
  ["heli", "Helicopter", "🚁", 2.53],
  ["train", "Train whistle", "🚂", 2.53],
  ["rocket", "Rocket launch", "🚀", 3.03],
  ["foghorn", "Foghorn", "🚢", 2.22],
  ["siren", "Siren", "🚨", 3.03],
  ["thunder", "Thunder", "⛈️", 3.03],
  ["rain", "Rain", "🌧️", 2.53],
  ["splash", "Splash", "🌊", 1.38],
  ["slime", "Slime splat", "🟢", 0.5],
  ["bubbles", "Bubbles", "🫧", 0.73],
  ["shatter", "Glass shatter", "🪟", 0.63],
  ["boom", "Bomb boom", "💣", 3.24],
  ["firework", "Firework bang", "🎆", 1.2],
  ["cannon", "Cannon", "🏴‍☠️", 1.25],
  ["cymbal", "Crash cymbal", "🥁", 1.49],
  ["drumroll", "Drum roll", "🥁", 3.03],
  ["badumtss", "Ba-dum-tss", "🤣", 2.53],
  ["wahwah", "Sad trumpet", "😢", 3.0],
  ["buzzer", "Game show buzzer", "❌", 1.36],
  ["popper", "Party popper", "🎉", 0.57],
  ["balloon", "Balloon pop", "🎈", 0.1],
  ["cork", "Cork pop", "🍾", 0.57],
  ["xylophone", "Xylophone", "🎶", 1.15],
  ["boing", "Boing", "🦘", 0.52],
  ["squeak", "Squeaky toy", "🧸", 0.71],
  ["spring", "Door spring", "🌀", 1.93],
  ["coin", "Coins", "🪙", 0.71],
  ["sparkle", "Magic sparkle", "✨", 2.04],
  ["whoosh", "Whoosh", "💨", 1.54],
  ["scratch", "Record scratch", "💿", 0.84],
  ["snap", "Finger snap", "🫰", 0.29],
  ["gong", "Gong", "🔔", 1.46],
  ["cowbell", "Cowbell", "🐄", 1.31],
  ["ufo", "UFO beam", "🛸", 2.53],
  ["laser", "Laser", "🔫", 0.47]
];
// lines the TV says by itself (never dealt to a player's hand)
const EXTRA = [["w_winner", "\"We have a winner!\"", "🏆", 1.01]];
const BY = Object.fromEntries(DEF.concat(EXTRA).map(d => [d[0], d]));
export const SOUNDS = DEF.map(([id, name, emoji, len]) => ({ id, name, emoji, len }));
export const soundName = id => (BY[id] ? BY[id][1] : id);
export const soundEmoji = id => (BY[id] ? BY[id][2] : '🔊');
const V = '20261222a', bufs = {}, loading = {};
// spoken lines (v_ and w_) are recorded by a woman (_f) and a man (_m); they take turns, so it's never the same voice twice in a row
const spoken = id => /^[vw]_/.test(id);
let lastVoice = Math.random() < .5 ? 'f' : 'm';
const nextVoice = () => (lastVoice = lastVoice === 'f' ? 'm' : 'f');
function loadFile(f) {
  const c = ac(); if (!c) return Promise.resolve(null);
  if (bufs[f]) return Promise.resolve(bufs[f]);
  return loading[f] || (loading[f] = fetch(`sfx/${f}.mp3?v=${V}`).then(r => r.arrayBuffer()).then(a => new Promise((ok, no) => c.decodeAudioData(a, ok, no))).then(b => (bufs[f] = b)).catch(() => { delete loading[f]; return null; }));
}
export function load(id) { if (!BY[id]) return Promise.resolve(null); return spoken(id) ? Promise.all([loadFile(id + '_f'), loadFile(id + '_m')]) : loadFile(id); }
export function preloadAll() { for (const id of Object.keys(BY)) load(id); }
// play a sound after delay seconds; returns its length
export function play(id, delay = 0, vol = .9) {
  const c = ac(); if (!c || !BY[id]) return 0;
  const f = spoken(id) ? `${id}_${nextVoice()}` : id;
  const go = b => { if (!b) return; const s = c.createBufferSource(), g = c.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g).connect(c.destination); s.start(c.currentTime + Math.max(0, delay)); };
  if (bufs[f]) go(bufs[f]); else { const t0 = Date.now(); loadFile(f).then(b => { delay = Math.max(0, delay - (Date.now() - t0) / 1000); go(b); }); }
  return BY[id][3];
}
export function playPair(a, b, delay = 0) { const la = play(a, delay); play(b, delay + la + .25); return la + .25 + ((BY[b] || [])[3] || 0); }
export const pairLen = (a, b) => ((BY[a] || [])[3] || 0) + .25 + ((BY[b] || [])[3] || 0);
