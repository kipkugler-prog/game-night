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
  ["v_youwin", "\"You win!\"", "🥇", 0.99],
  ["v_youlose", "\"You lose!\"", "👎", 1.36],
  ["v_congrats", "\"Congratulations!\"", "🎊", 1.51],
  ["v_gameover", "\"Game over!\"", "☠️", 1.36],
  ["v_tie", "\"It's a tie!\"", "🤝", 0.99],
  ["v_finalround", "\"Final round!\"", "🔔", 1.12],
  ["v_hurry", "\"Hurry up!\"", "🏃", 0.7],
  ["v_correct", "\"Correct!\"", "✅", 0.65],
  ["v_wrong", "\"Wrong!\"", "❌", 0.69],
  ["v_highscore", "\"New high score!\"", "📈", 1.21],
  ["v_levelup", "\"Level up!\"", "⬆️", 0.8],
  ["v_missionfailed", "\"Mission failed!\"", "🫡", 1.22],
  ["v_fireinthehole", "\"Fire in the hole!\"", "🧨", 1.32],
  ["v_lookout", "\"Look out!\"", "👀", 0.63],
  ["v_getdown", "\"Get down!\"", "🙇", 0.84],
  ["v_medic", "\"Medic!\"", "🩹", 0.64],
  ["v_goGoGo", "\"Go go go!\"", "🏁", 1.21],
  ["v_ready", "\"Ready?\"", "🤔", 0.68],
  ["v_timeover", "\"Time over!\"", "⌛", 1.22],
  ["v_mission", "\"Mission completed!\"", "🎯", 1.3],
  ["v_powerup", "\"Power up!\"", "💪", 0.78],
  ["v_backup", "\"Call for backup!\"", "📞", 1.0],
  ["v_coverme", "\"Cover me!\"", "🛡️", 0.59],
  ["v_watchback", "\"Watch my back!\"", "🫣", 0.86],
  ["dog", "Dog bark", "🐶", 1.02],
  ["puppy", "Sad puppy", "🥺", 2.53],
  ["cat", "Cat meow", "🐱", 0.71],
  ["purr", "Cat purr", "😻", 1.44],
  ["cow", "Cow moo", "🐮", 1.86],
  ["sheep", "Sheep baa", "🐑", 2.53],
  ["goat", "Baby goat", "🐐", 0.94],
  ["horse", "Pony neigh", "🐴", 1.57],
  ["pig", "Pig oink", "🐷", 2.3],
  ["chicks", "Baby chicks", "🐣", 0.71],
  ["trot", "Horse trotting", "🏇", 2.53],
  ["bear", "Bear growl", "🐻", 1.07],
  ["seagull", "Seagull", "🐦", 2.53],
  ["crow", "Crow caw", "🐦‍⬛", 2.51],
  ["frog", "Frog croak", "🐸", 3.0],
  ["birds", "Birds chirping", "🐤", 1.89],
  ["bug", "Buzzing bug", "🐝", 3.0],
  ["camel", "Camel groan", "🐫", 2.53],
  ["roar", "Monster roar", "🦖", 2.53],
  ["cough", "Cough cough", "😷", 1.22],
  ["burp", "Big burp", "😮", 0.71],
  ["fart", "Toot", "💨", 0.89],
  ["snore", "Snoring", "😴", 1.74],
  ["sneeze", "Big sneeze", "🤧", 0.61],
  ["evil", "Evil laugh", "😈", 2.59],
  ["laugh", "Laughing", "😂", 1.89],
  ["aww", "Awww!", "🥹", 0.55],
  ["raspberry", "Raspberry", "😝", 0.63],
  ["crunch", "Crunch", "🥕", 1.02],
  ["gulp", "Slurp", "🥤", 1.65],
  ["cheer", "Cheering", "🙌", 1.93],
  ["applause", "Applause", "👏", 1.86],
  ["heartbeat", "Heartbeat", "💓", 1.18],
  ["whistle", "Whistle", "😗", 0.76],
  ["doorbell", "Doorbell", "🚪", 1.2],
  ["phone", "Old phone ring", "☎️", 2.53],
  ["tick", "Ticking clock", "🕰️", 3.0],
  ["alarm", "Alarm clock", "⏰", 2.41],
  ["kettle", "Tea kettle", "🫖", 2.53],
  ["microwave", "Microwave ding", "🍿", 2.04],
  ["register", "Cash register", "💰", 1.93],
  ["camera", "Camera click", "📸", 1.54],
  ["typewriter", "Typewriter ding", "⌨️", 1.1],
  ["bikehorn", "Clown horn", "🤡", 0.76],
  ["carhorn", "Car horn", "🚗", 1.58],
  ["engine", "Car engine", "🏎️", 2.8],
  ["heli", "Helicopter", "🚁", 3.0],
  ["train", "Train going by", "🚂", 3.0],
  ["rocket", "Rocket launch", "🚀", 3.03],
  ["foghorn", "Foghorn", "🚢", 2.22],
  ["siren", "Siren", "🚨", 2.91],
  ["thunder", "Thunder", "⛈️", 3.0],
  ["rain", "Rain", "🌧️", 2.25],
  ["splash", "Splash", "🌊", 1.38],
  ["slime", "Slime splat", "🟢", 0.5],
  ["bubbles", "Bubbles", "🫧", 0.73],
  ["shatter", "Glass breaking", "🪟", 1.53],
  ["boom", "Bomb boom", "💣", 3.24],
  ["firework", "Fireworks", "🎆", 0.94],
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
  ["laser", "Laser", "🔫", 0.47],
  ["rooster", "Rooster crowing", "🐓", 1.61],
  ["hen", "Chicken clucking", "🐔", 1.37],
  ["baby", "Baby hiccups", "👶", 3.0],
  ["toilet", "Toilet flush", "🚽", 3.0],
  ["vacuum", "Vacuum cleaner", "🧹", 3.0],
  ["knock", "Knock knock", "✊", 1.1],
  ["creak", "Creaky door", "🚪", 2.6],
  ["steps", "Squishy footsteps", "👣", 3.0],
  ["chainsaw", "Chainsaw", "🪚", 3.0],
  ["typing", "Typing", "💻", 2.65],
  ["can", "Opening a can", "🥫", 0.81],
  ["pour", "Pouring water", "💧", 2.63],
  ["bells", "Church bells", "⛪", 3.0],
  ["brush", "Brushing teeth", "🪥", 3.0],
  ["saw", "Sawing wood", "🪵", 2.51],
  ["drip", "Water drip", "🚰", 0.79],
  ["waves", "Ocean wave", "🌊", 2.65],
  ["crickets", "Crickets", "🦗", 3.0]
];
// lines the TV says by itself (never dealt to a player's hand)
const EXTRA = [["w_winner", "\"We have a winner!\"", "🏆", 1.17], ["w_tie", "\"It's a tie!\"", "🤝", 0.99]];
const BY = Object.fromEntries(DEF.concat(EXTRA).map(d => [d[0], d]));
export const SOUNDS = DEF.map(([id, name, emoji, len]) => ({ id, name, emoji, len }));
export const soundName = id => (BY[id] ? BY[id][1] : id);
export const soundEmoji = id => (BY[id] ? BY[id][2] : '🔊');
const V = '20261231b', bufs = {}, loading = {};
// spoken lines (v_) are recorded by a woman (_f) and a man (_m); they take turns, so it's never the same voice twice in a row
// (w_ lines are the game's host)
const spoken = id => /^v_/.test(id);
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
