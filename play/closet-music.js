/* Game Night Shelf: shared music player. Tunes are public domain or original, played with a tiny synth. */
(()=>{
if(window.ClosetMusic)return;
const SONGS={
 sunday:[
  ['Amazing Grace',84,'D4 1|G4 2|B4 .5|G4 .5|B4 2|A4 1|G4 2|E4 1|D4 2|D4 1|G4 2|B4 .5|G4 .5|B4 2|A4 1|D5 3|D5 2|B4 1|D5 2|B4 .5|G4 .5|B4 2|A4 1|G4 2|E4 1|D4 2|D4 1|G4 2|B4 .5|G4 .5|B4 2|A4 1|G4 3|- 1','-:1|G:3|G7:3|C:3|G:3|G:3|Em:3|D:3|D:3|G:3|G7:3|C:3|G:3|G:3|D:3|G:3|G:1','hymn',3],
  ['Doxology (Old Hundredth)',80,'G4 2|G4 1|F#4 1|E4 1|D4 1|G4 1|A4 1|B4 2|- 1|B4 2|B4 1|B4 1|A4 1|G4 1|C5 1|B4 1|A4 2|- 1|G4 2|A4 1|B4 1|A4 1|G4 1|E4 1|F#4 1|G4 2|- 1|D5 2|B4 1|G4 1|A4 1|C5 1|B4 1|A4 1|G4 3|- 1','G:2|D:1|C:1|G:1|Em:1|D:1|G:4|G:3|D:1|Em:1|C:1|G:1|D:4|G:2|D:1|G:1|D:1|Em:1|C:1|D:1|G:3|G:2|Em:1|G:1|D:1|Am:1|G:1|D:1|G:4','hymn',4],
  ['Joyful, Joyful (Ode to Joy)',88,'E4 1|E4 1|F4 1|G4 1|G4 1|F4 1|E4 1|D4 1|C4 1|C4 1|D4 1|E4 1|E4 1.5|D4 .5|D4 2|E4 1|E4 1|F4 1|G4 1|G4 1|F4 1|E4 1|D4 1|C4 1|C4 1|D4 1|E4 1|D4 1.5|C4 .5|C4 2|D4 1|D4 1|E4 1|C4 1|D4 1|E4 .5|F4 .5|E4 1|C4 1|D4 1|E4 .5|F4 .5|E4 1|D4 1|C4 1|D4 1|G3 2|E4 1|E4 1|F4 1|G4 1|G4 1|F4 1|E4 1|D4 1|C4 1|C4 1|D4 1|E4 1|D4 1.5|C4 .5|C4 2|- 1','C:4|G:4|C:4|G:4|C:4|G:4|C:4|G:2|C:2|G:2|C:2|G:2|C:2|G:2|C:2|C:2|G:2|C:4|G:4|C:4|G:2|C:2|C:1','hymn',4],
  ['Jesus Loves Me', 88, 'G4 1|E4 1|E4 1|D4 1|E4 1|G4 1|G4 2|A4 1|A4 1|C5 1|A4 1|A4 1|G4 1|G4 2|G4 1|E4 1|E4 1|D4 1|E4 1|G4 1|G4 2|A4 1|A4 1|G4 1|C4 1|E4 1|D4 1|C4 2|G4 2|E4 1|G4 1|A4 1|C5 3|G4 2|E4 1|C4 1|E4 1|D4 3|G4 2|E4 1|G4 1|A4 1|C5 2|A4 1|G4 1|C4 1|E4 1.5|D4 .5|C4 3|- 1', 'C:4|C:4|F:2|C:2|C:4|C:4|C:4|F:2|C:2|G:2|C:2|C:4|F:4|C:4|G:4|C:4|F:4|C:2|G:2|C:4', 'hymn', 4],
  ['When the Saints Go Marching In', 116, '- 1|C4 1|E4 1|F4 1|G4 4|- 1|C4 1|E4 1|F4 1|G4 4|- 1|C4 1|E4 1|F4 1|G4 2|E4 2|C4 2|E4 2|D4 4|- 1|E4 1|E4 1|D4 1|C4 3|C4 1|E4 2|G4 2|G4 1|F4 3|- 2|E4 1|F4 1|G4 2|E4 2|C4 2|D4 2|C4 4', 'C:4|C:4|C:4|C:4|C:4|C:4|C:4|G:4|C:4|C7:4|F:4|F:4|C:4|C:4|G7:4|C:4', 'gospel', 4]],
 xmas:[
  ['Jingle Bells',132,'E4 1|E4 1|E4 2|E4 1|E4 1|E4 2|E4 1|G4 1|C4 1.5|D4 .5|E4 4|F4 1|F4 1|F4 1.5|F4 .5|F4 1|E4 1|E4 1|E4 .5|E4 .5|E4 1|D4 1|D4 1|E4 1|D4 2|G4 2|E4 1|E4 1|E4 2|E4 1|E4 1|E4 2|E4 1|G4 1|C4 1.5|D4 .5|E4 4|F4 1|F4 1|F4 1.5|F4 .5|F4 1|E4 1|E4 1|E4 .5|E4 .5|G4 1|G4 1|F4 1|D4 1|C4 4|- 1','C:4|C:4|C:4|C:4|F:4|C:4|D7:4|G7:4|C:4|C:4|C:4|C:4|F:4|C:4|G7:4|C:4|C:1','xmas',4],
  ['Deck the Halls',120,'G4 1.5|F4 .5|E4 1|D4 1|C4 1|D4 1|E4 1|C4 1|D4 .5|E4 .5|F4 .5|D4 .5|E4 1.5|D4 .5|C4 1|B3 1|C4 2|- 1|G4 1.5|F4 .5|E4 1|D4 1|C4 1|D4 1|E4 1|C4 1|D4 .5|E4 .5|F4 .5|D4 .5|E4 1.5|D4 .5|C4 1|B3 1|C4 2|- 1','C:4|C:2|G:2|C:2|F:1|G:1|C:2|G:1|C:1|C:1|C:4|C:2|G:2|C:2|F:1|G:1|C:2|G:1|C:1|C:1','xmas',4],
  ['We Wish You a Merry Christmas',138,'G4 1|C5 1|C5 .5|D5 .5|C5 .5|B4 .5|A4 1|A4 1|A4 1|D5 1|D5 .5|E5 .5|D5 .5|C5 .5|B4 1|G4 1|G4 1|E5 1|E5 .5|F5 .5|E5 .5|D5 .5|C5 1|A4 1|G4 .5|G4 .5|A4 1|D5 1|B4 1|C5 2|- 1','-:1|C:3|F:3|D7:3|G:3|E7:3|Am:3|F:1|G7:2|C:3','xmas',3],
  ['Silent Night',96,'G4 1.5|A4 .5|G4 1|E4 3|G4 1.5|A4 .5|G4 1|E4 3|D5 2|D5 1|B4 3|C5 2|C5 1|G4 3|A4 2|A4 1|C5 1.5|B4 .5|A4 1|G4 1.5|A4 .5|G4 1|E4 3|A4 2|A4 1|C5 1.5|B4 .5|A4 1|G4 1.5|A4 .5|G4 1|E4 3|D5 2|D5 1|F5 1.5|D5 .5|B4 1|C5 3|E5 3|C5 1|G4 1|E4 1|G4 1.5|F4 .5|D4 1|C4 6|- 1','C:6|C:6|G:6|C:6|F:6|C:6|F:6|C:6|G:6|C:6|C:3|G7:3|C:6|C:1','xmas',6],
  ['Joy to the World',104,'C5 2|B4 1.5|A4 .5|G4 3|F4 1|E4 2|D4 2|C4 3|G4 1|A4 3|A4 1|B4 3|B4 1|C5 6|C5 1|C5 1|B4 1|A4 1|G4 1|G4 1.5|F4 .5|E4 1|C5 1|C5 1|B4 1|A4 1|G4 1|G4 1.5|F4 .5|E4 1|E4 1|E4 1|E4 1|E4 1|E4 .5|F4 .5|G4 3|F4 .5|E4 .5|D4 1|D4 1|D4 1|D4 .5|E4 .5|F4 3|E4 .5|D4 .5|C4 1|C5 2|A4 1|G4 1.5|F4 .5|E4 1|F4 1|E4 2|D4 2|C4 4|- 1','C:4|C:3|F:1|C:2|G:2|C:3|G:1|F:4|G:4|C:6|C:2|G:2|C:4|C:2|G:2|C:4|C:4|C:4|G7:4|G7:4|C:2|F:3|C:1|G:2|C:3|G:2|C:5','xmas',4],
  ['Hark! The Herald Angels Sing', 100, 'D4 1|G4 1|G4 1.5|F#4 .5|G4 1|B4 1|B4 1|A4 1|D5 1|D5 1|D5 1.5|C5 .5|B4 1|A4 1|B4 2|D4 1|G4 1|G4 1.5|F#4 .5|G4 1|B4 1|B4 1|A4 1|D5 1|A4 1|A4 1.5|F#4 .5|F#4 1|E4 1|D4 2|D5 1|D5 1|D5 1|G4 1|C5 1|B4 1|B4 2|D5 1|D5 1|D5 1|G4 1|C5 1|B4 1|B4 2|E5 1|E5 1|E5 1|D5 1|C5 1|B4 1|C5 2|A4 1|B4 .5|C5 .5|D5 1.5|G4 .5|G4 1|A4 1|B4 2|E5 1.5|E5 .5|E5 1|D5 1|C5 1|B4 1|C5 2|A4 1|B4 .5|C5 .5|D5 1.5|G4 .5|G4 1|A4 1|G4 2|- 1', 'G:4|Em:2|D:2|G:2|D:2|G:1|D:1|G:2|G:4|G:2|D:2|D:2|A:2|D:1|A:1|D:2|G:4|C:1|G:3|G:4|C:1|G:3|C:3|G:1|C:1|G:1|C:2|D:2|G:2|D:2|G:2|C:3|G:1|C:1|G:1|C:2|D:2|G:2|D:2|G:2|G:1', 'xmas', 4],
  ['O Come, All Ye Faithful', 96, '- 3|G4 1|G4 2|D4 1|G4 1|A4 2|D4 2|B4 1|A4 1|B4 1|C5 1|B4 2|A4 1|G4 1|G4 2|F#4 1|E4 1|F#4 1|G4 1|A4 1|B4 1|F#4 2|E4 1.5|D4 .5|D4 4|D5 2|C5 1|B4 1|C5 2|B4 2|A4 1|B4 1|G4 1|A4 1|F#4 1.5|E4 .5|D4 2|G4 1|G4 1|F#4 1|G4 1|A4 1|G4 2|D4 1|B4 1|B4 1|A4 1|B4 1|C5 1|B4 2|A4 1|B4 1|C5 1|B4 1|A4 1|G4 1|F#4 2|G4 1|C5 1|B4 1|A4 1.5|G4 .5|G4 4', '-:3|G:1|G:4|D:4|G:4|G:2|D:1|G:1|G:2|D:2|D:2|G:2|D:2|A:2|D:4|G:4|C:2|G:2|D:2|G:2|D:4|G:4|D:1|G:2|D:1|G:4|C:1|G:2|D:1|G:2|D:2|Em:1|D:2|G:1|C:1|G:1|D:2|G:4', 'xmas', 4]],
 fun:[
  ['Hall of the Mountain King',132,'B3 .5|C#4 .5|D4 .5|E4 .5|F#4 .5|D4 .5|F#4 1|F4 .5|C#4 .5|F4 1|E4 .5|C4 .5|E4 1|B3 .5|C#4 .5|D4 .5|E4 .5|F#4 .5|D4 .5|F#4 .5|B4 .5|A4 .5|F#4 .5|D4 .5|F#4 .5|A4 2|B3 .5|C#4 .5|D4 .5|E4 .5|F#4 .5|D4 .5|F#4 1|F4 .5|C#4 .5|F4 1|E4 .5|C4 .5|E4 1|B3 .5|C#4 .5|D4 .5|E4 .5|F#4 .5|D4 .5|F#4 .5|B4 .5|A4 .5|F#4 .5|D4 .5|F#4 .5|B4 2|- 1','Bm:4|C#:2|C:2|Bm:4|D:4|Bm:4|C#:2|C:2|Bm:4|F#:2|Bm:2|Bm:1','pop',4],
  ['Closet Bounce',120,'C5 .5|G4 .5|E4 .5|G4 .5|A4 .5|G4 .5|E4 1|D4 .5|E4 .5|G4 .5|A4 .5|C5 1|- .5|A4 .5|C5 .5|D5 .5|E5 .5|D5 .5|C5 .5|A4 .5|G4 1|E4 .5|G4 .5|A4 .5|G4 .5|C5 2|C5 .5|G4 .5|E4 .5|G4 .5|A4 .5|G4 .5|E4 1|D4 .5|E4 .5|G4 .5|E4 .5|D4 1|- .5|G4 .5|A4 .5|C5 .5|D5 .5|E5 .5|D5 .5|C5 .5|D5 .5|E5 .5|G5 1|E5 .5|D5 .5|C5 2|- 1','C:4|G:4|Am:4|F:4|C:4|G:4|F:4|G:2|C:2|C:1','pop',4],
  ['Galop (Can-Can)',150,'C4 1|C4 .5|D4 .5|F4 .5|E4 .5|D4 .5|G4 .5|G4 1|G4 .5|A4 .5|E4 .5|F4 .5|D4 1|D4 .5|D4 .5|F4 .5|E4 .5|D4 .5|C4 .5|C5 .5|B4 .5|A4 .5|G4 .5|F4 .5|E4 .5|D4 .5|C4 1|C4 .5|D4 .5|F4 .5|E4 .5|D4 .5|G4 .5|G4 1|G4 .5|A4 .5|E4 .5|F4 .5|D4 1|D4 .5|D4 .5|F4 .5|E4 .5|D4 .5|C4 .5|G4 .5|D4 .5|E4 .5|C4 1.5|- 1','C:4|G:4|G:4|C:4|C:4|G:4|G:2|C:3.5','pop',4],
  ['Ode to Joy (fast)',150,'E4 1|E4 1|F4 1|G4 1|G4 1|F4 1|E4 1|D4 1|C4 1|C4 1|D4 1|E4 1|E4 1.5|D4 .5|D4 2|E4 1|E4 1|F4 1|G4 1|G4 1|F4 1|E4 1|D4 1|C4 1|C4 1|D4 1|E4 1|D4 1.5|C4 .5|C4 2|- 1','C:4|G:4|C:4|G:4|C:4|G:4|C:4|G:2|C:2|C:1','pop',4],
  ['The Entertainer', 112, 'D4 .25|D#4 .25|E4 .25|C5 .5|E4 .25|C5 .5|E4 .25|C5 1.75|C5 .25|D5 .25|D#5 .25|E5 .25|C5 .25|D5 .25|E5 .5|B4 .25|D5 .5|C5 1.25|D4 .25|D#4 .25|E4 .25|C5 .5|E4 .25|C5 .5|E4 .25|C5 1.75|A4 .25|G4 .25|F#4 .25|A4 .25|C5 .25|E5 .5|D5 .25|C5 .25|A4 .25|D5 1.5|D4 .25|D#4 .25|E4 .25|C5 .5|E4 .25|C5 .5|E4 .25|C5 1.75|C5 .25|D5 .25|D#5 .25|E5 .25|C5 .25|D5 .25|E5 .5|B4 .25|D5 .5|C5 1.25|D4 .25|D#4 .25|E4 .25|C5 .5|E4 .25|C5 .5|E4 .25|C5 1.75|C5 .25|D5 .25|E5 .25|C5 .25|D5 .25|E5 .5|D5 .25|C5 2', 'C:4|C:2|G:1|C:1|C:4|D7:2|G:2|C:4|C:2|G:1|C:1|C:4|G:2|C:2', 'pop', 4],
  ['Turkish March', 120, 'B4 .25|A4 .25|G#4 .25|A4 .25|C5 1|D5 .25|C5 .25|B4 .25|C5 .25|E5 1|F5 .25|E5 .25|D#5 .25|E5 .25|B5 .25|A5 .25|G#5 .25|A5 .25|B5 .25|A5 .25|G#5 .25|A5 .25|C6 1|A5 .5|B5 .5|C6 .5|B5 .5|A5 .5|G#5 .5|A5 .5|E5 .5|F5 .5|D5 .5|C5 .5|B4 .5|A4 2', 'Am:2|Am:2|E:2|Am:2|Am:2|E:2|Dm:2|Am:2', 'pop', 4],
  ['William Tell Gallop', 140, 'G4 .25|G4 .25|G4 .5|G4 .25|G4 .25|G4 .5|G4 .25|G4 .25|C5 .5|D5 .5|E5 .5|G4 .25|G4 .25|G4 .5|G4 .25|G4 .25|G4 .5|G4 .25|G4 .25|D5 .5|B4 .5|G4 .5|G4 .25|G4 .25|G4 .5|G4 .25|G4 .25|G4 .5|G4 .25|G4 .25|C5 .5|D5 .5|E5 .5|C5 .5|G4 .5|E4 .5|G4 .5|C5 1|- 1', 'C:4|G:4|C:4|C:2|G:1|C:1', 'pop', 4]]};
const NOTE=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);const st={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]?1:0)+12*(+m[3]+1);return 440*Math.pow(2,(st-69)/12)};
const KEY='closet-music';let st={music:false,pick:'auto',spot:'',idx:0};
try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
try{const o=JSON.parse(localStorage.getItem('chess-music')||'null');if(o&&!localStorage.getItem(KEY)){st.music=!!o.music;if(o.musPick)st.pick=o.musPick;if(o.spot)st.spot=o.spot}}catch(e){}
if(!['auto','sunday','fun','xmas','spotify'].includes(st.pick))st.pick='auto';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
let AC=null,bus=null,timer=null,now='',unlocked=false;
const isSunday=()=>new Date().getDay()===0,isDec=()=>new Date().getMonth()===11;
const autoSet=()=>isSunday()?'sunday':isDec()?'xmas':'fun';
const list=()=>SONGS[st.pick==='auto'?autoSet():st.pick];
function unlock(){if(unlocked)return;unlocked=true;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const s=new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQQAAAAAAAAA');s.loop=true;s.volume=.01;const p=s.play();if(p)p.catch(()=>{});window._gcKeep=s}catch(e){}
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume();const b=AC.createBuffer(1,1,22050),src=AC.createBufferSource();src.buffer=b;src.connect(AC.destination);src.start(0)}catch(e){}}
function relax(){unlocked=false;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}try{if(window._gcKeep){window._gcKeep.pause();window._gcKeep=null}}catch(e){}try{if(AC&&AC.state==='running'&&!bus)AC.suspend()}catch(e){}}
function stop(){gen++;clearTimeout(timer);timer=null;if(bus){const g=bus;try{g.gain.setTargetAtTime(0,AC.currentTime,.08)}catch(e){}setTimeout(()=>{try{g.disconnect()}catch(e){}},400);bus=null}}
const SAMP={};let loading=null;const SNAMES=[];for(const o of [2,3,4,5,6])for(const [n,st] of [['C',0],['Eb',3],['Gb',6],['A',9]])SNAMES.push([n+o,st+12*(o+1)]);
function loadPiano(){if(loading)return loading;loading=Promise.all(SNAMES.map(([n,m])=>fetch('music/piano/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(buf=>{SAMP[m]=buf}).catch(()=>{})));return loading}
const midiOf=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]?1:0)+12*(+m[3]+1)};
let verb=null;function reverb(){if(verb)return verb;const len=AC.sampleRate*2.2,ir=AC.createBuffer(2,len,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}verb=AC.createConvolver();verb.buffer=ir;verb.connect(AC.destination);return verb}
function note(m,t,d,vol,out){const keys=Object.keys(SAMP).map(Number);if(!keys.length)return;let k=keys[0];for(const x of keys)if(Math.abs(x-m)<Math.abs(k-m))k=x;
  const src=AC.createBufferSource(),g=AC.createGain();src.buffer=SAMP[k];src.playbackRate.value=Math.pow(2,(m-k)/12);
  g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t+d+.05,.35);src.connect(g);g.connect(out);src.start(t);src.stop(t+d+2.2)}
const CQ={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10]};
const chordOf=c=>{const m=/^([A-G])([#b]?)(m7|m|7)?$/.exec(c);if(!m)return null;const r={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return{r,q:CQ[m[3]||'']}};
const hz=m=>440*Math.pow(2,(m-69)/12);
let NOISE=null;const noise=()=>{if(NOISE)return NOISE;const n=AC.sampleRate;NOISE=AC.createBuffer(1,n,n);const d=NOISE.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISE};
function hit(t,type,out,v){const src=AC.createBufferSource();src.buffer=noise();const f=AC.createBiquadFilter(),g=AC.createGain();
  const dur={bell:.13,hat:.05,ohat:.22,snare:.2,clap:.16}[type];
  f.type=type==='snare'||type==='clap'?'bandpass':'highpass';f.frequency.value={bell:7000,hat:9000,ohat:7500,snare:1900,clap:1300}[type];if(f.type==='bandpass')f.Q.value=.8;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(f);f.connect(g);g.connect(out);src.start(t,Math.random()*.5);src.stop(t+dur+.05)}
function kick(t,out,v){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g);g.connect(out);o.start(t);o.stop(t+.42)}
function riser(t,d,out){const src=AC.createBufferSource();src.buffer=noise();src.loop=true;const f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(400,t);f.frequency.exponentialRampToValueAtTime(9000,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.25,t+d);g.gain.setValueAtTime(0,t+d);src.connect(f);f.connect(g);g.connect(out);src.start(t);src.stop(t+d+.05)}
function choir(ms,t,d,out,v){const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.5);g.gain.setTargetAtTime(0,t+d-.1,.3);g.connect(out);
  const F=[[730,1.0],[1090,.5],[2440,.25]];const fs=F.map(([f,a])=>{const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=6;const ga=AC.createGain();ga.gain.value=a*3;b.connect(ga);ga.connect(g);return b});
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=5.2;lg.gain.value=9;lfo.connect(lg);lfo.start(t);lfo.stop(t+d+1.5);
  for(const m of ms)for(const det of [-9,0,8]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=det;lg.connect(o.detune);for(const b of fs)o.connect(b);o.start(t);o.stop(t+d+1.5)}}
function chime(m,t,out,v){for(const [r,a,dc] of [[1,1,2.2],[2.76,.5,1.2],[5.4,.25,.6]]){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=hz(m)*r;g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0005,t+dc);o.connect(g);g.connect(out);o.start(t);o.stop(t+dc+.05)}}
function synth(m,t,d,out,v,bright){const o=AC.createOscillator(),o2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o2.type='square';o.frequency.value=hz(m);o2.frequency.value=hz(m);o2.detune.value=7;
  f.type='lowpass';f.Q.value=4;f.frequency.setValueAtTime(bright,t);f.frequency.exponentialRampToValueAtTime(Math.max(300,bright*.35),t+Math.min(d,.4));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setTargetAtTime(v*.6,t+.05,.1);g.gain.setTargetAtTime(0,t+d*.95,.04);o.connect(f);o2.connect(f);f.connect(g);g.connect(out);o.start(t);o2.start(t);o.stop(t+d+.3);o2.stop(t+d+.3)}
function bass(m,t,d,out,v){const o=AC.createOscillator(),s2=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';s2.type='sine';o.frequency.value=hz(m);s2.frequency.value=hz(m-12);f.type='lowpass';f.frequency.value=380;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.setTargetAtTime(0,t+d*.85,.03);o.connect(f);s2.connect(g);f.connect(g);g.connect(out);o.start(t);s2.start(t);o.stop(t+d+.2);s2.stop(t+d+.2)}
let gen=0;
function play(){stop();if(!st.music||st.pick==='spotify')return;unlock();if(!AC)return;const my=++gen;
  if(!Object.keys(SAMP).length){now='';const nw=document.getElementById('gcm-now');if(nw)nw.textContent='Loading the instruments…';loadPiano().then(()=>{if(my===gen&&st.music)play()});return}
  const L=list(),[name,bpm,score,chords,style,meter]=L[st.idx%L.length];now=name;draw();
  const g0=AC.createGain(),cmp=AC.createDynamicsCompressor();cmp.threshold.value=-14;cmp.ratio.value=4;cmp.connect(AC.destination);g0.gain.value=.5;g0.connect(cmp);const wet=AC.createGain();wet.gain.value=style==='pop'?.12:.4;g0.connect(wet);wet.connect(reverb());bus=g0;
  const calm=name==='Silent Night',pop=style==='pop',beat=60/(style==='hymn'?bpm*.9:calm?bpm*.85:bpm),t0=AC.currentTime+.3;
  let mel=score.split('|').map(x=>{const [n,b]=x.split(' ');return[n,+b]}),chs=chords.split('|').map(x=>{const [c,b]=x.split(':');return[chordOf(c),+b]});
  let len=mel.reduce((a,x)=>a+x[1],0);
  if(pop&&len<32){const k=Math.ceil(32/len);mel=[].concat(...Array(k).fill(mel));chs=[].concat(...Array(k).fill(chs));len*=k}
  const CT=[];{let c=0;for(const [C,nb] of chs){CT.push([c,c+nb,C]);c+=nb}}
  const chordAt=b=>{for(const x of CT)if(b>=x[0]-1e-6&&b<x[1]-1e-6)return x[2];return null};
  const lastC=(()=>{for(let i=CT.length-1;i>=0;i--)if(CT[i][2])return CT[i][2];return chordOf('C')})(),firstC=CT.find(x=>x[2])[2];
  const voic=(C,tr)=>C.q.map(x=>{let m=55+((C.r+tr+x)%12+12)%12;if(m>66)m-=12;return m});
  const rootOf=(C,tr)=>36+((C.r+tr)%12+12)%12;
  const P=(m,t,d,v)=>note(m,t,d,v*(.88+Math.random()*.2),g0);
  const pcs=(C,tr)=>C.q.map(x=>((C.r+tr+x)%12+12)%12);
  const below=(m,C,tr)=>{const p=pcs(C,tr);for(let k=3;k<10;k++)if(p.includes(((m-k)%12+12)%12))return m-k;return null};
  const above=(m,C,tr,n)=>{const p=pcs(C,tr),out=[];for(let x=m+1;out.length<n&&x<m+30;x++)if(p.includes(x%12))out.push(x);return out};
  const at=(tm,fn)=>{const ms=(tm-AC.currentTime-2)*1000;if(ms<=0)fn();else setTimeout(()=>{if(my===gen)fn()},ms)};
  const roll=(C,tr,t,d,v)=>{const r=rootOf(C,tr),ms=[r,r+12].concat(voic(C,tr).map(x=>x+12),voic(C,tr).map(x=>x+24));ms.forEach((m,i)=>P(m,t+i*.055,d,v*(i<2?.8:.55)))};
  // ---------- piano verse: v=1 simple, 2 fancy, 3 big ----------
  function verse(start,v,tr,lh){let b=0;const sv=calm?.7:1;
    for(const [n,bb] of mel){const t=start+b*beat,d=bb*beat;if(n!=='-'){const m=midiOf(n)+tr,C=chordAt(b),top=v===1?m:m+12;
        P(top,t,d,(v===3?1:.92)*sv);if(v===3&&!calm)P(m,t,d,.6);
        if(C&&bb>=1){const h=below(top,C,tr);if(h)P(h,t,d,.38*sv);if(v===3&&h){const h2=below(h,C,tr);if(h2)P(h2,t,d,.3*sv)}}
        if(v>1&&bb>=1&&Math.random()<.35)P(top-(Math.random()<.5?1:2),t-.07,.06,.3*sv);
        if(v>1&&C&&bb>=2){const run=above(top,C,tr,Math.min(8,Math.round((bb-1)*4)));run.forEach((x,i)=>P(x,t+beat+i*beat/4,beat/3,(.18+.02*i)*sv))}
        if(style==='xmas'&&!calm)chime(top+12,t,g0,v===1?.03:.045)}
      b+=bb}
    for(const [cb,ce,C] of CT){if(!C)continue;const ts=start+cb*beat,nb=ce-cb,d=nb*beat,r=rootOf(C,tr),tn=voic(C,tr),third=tn[1]-tn[0]+((tn[1]<tn[0])?12:0);
      choir(tn.concat(tn[0]+12),ts,d,g0,(calm?.03:style==='hymn'?.04:.035)+(v-1)*.012);
      if(lh==='roll'){if(v===1)for(let k=0;k<nb;k++){const arp=[r+12,tn[1]+12,tn[2]+12,tn[0]+12];P(arp[k%4],ts+k*beat,beat*.95,.22)}
        else{const pat=[r,r+7,r+12,r+12+third,r+19,r+12+third,r+12,r+7];for(let k=0;k<nb*2;k++)P(pat[k%8],ts+k*beat/2,beat*.9,.2);if(v===3)P(r,ts,d,.45)}
        if(style==='hymn'&&!calm)chime(tn[0]+24,ts,g0,.04)}
      else for(let k=0;k<nb;k++){const pos=(cb+k)%meter,tt=ts+k*beat,soft=v===1?.75:1;
        if(pos===0||(meter===4&&pos===2)){const bn=pos===0?r:r+7;P(bn,tt,beat*.9,.48*soft);if(v===3)P(bn+12,tt,beat*.9,.3)}
        else for(const m of tn)P(m+12,tt,beat*.45,.2*soft);
        if(v>1&&k===nb-1&&nb>=2)P(r+(Math.random()<.5?-1:2),tt+beat/2,beat/2,.3)}
      if(style==='xmas'&&!calm&&v>1)for(let k=0;k<nb*2;k++)hit(ts+k*beat/2,'bell',g0,(k%2?.05:.1)*(v===3?1.2:1))}
    return start+len*beat}
  function gliss(t,tr,d){const sc=[0,2,4,5,7,9,11,12,14,16,17,19,21,23,24],r=60+((lastC.r+tr)%12+12)%12-12;sc.forEach((x,i)=>P(r+x,t+i*d/sc.length,d/sc.length*1.5,.22+.02*i))}
  // ---------- pop pass (synths + drums) ----------
  function pass(start,mode,tr){let t=start;
    for(const [n,b] of mel){const d=b*beat;if(n!=='-'){const m=midiOf(n)+tr;
        synth(m+12,t,d,g0,mode==='build'?.11:.16,mode==='build'?1400+((t-start)/(len*beat))*2600:5200);
        if(mode!=='build')synth(m,t,d,g0,.07,2400);if(mode==='drop2'){const C=chordAt((t-start)/beat),h=C&&below(m+12,C,tr);if(h)synth(h,t,d,g0,.06,3600)}}
      t+=d}
    for(const [cb,ce,C] of CT){const ts=start+cb*beat,nb=ce-cb,d=nb*beat;
      if(C){const root=rootOf(C,tr),tones=voic(C,tr);
        for(let k=0;k<nb*2;k++){const tt=ts+k*beat/2;if(mode!=='build'||k%2===0)bass(root+(k%4===3?12:0),tt,beat*.45,g0,mode==='build'?.25:.5)}
        if(mode!=='build')for(let k=0;k<nb;k++){const pos=(cb+k)%meter;if(pos===1||pos===3)for(const m of tones)synth(m+12,ts+k*beat+beat/2,beat*.35,g0,.05,3000)}
        else choir(tones,ts,d,g0,.02)}
      for(let k=0;k<nb*2;k++){const tt=ts+k*beat/2,bp=cb+k/2,pos=bp%meter,on=k%2===0,lastBar=bp>=len-meter;
        if(mode==='build'){if(on)kick(tt,g0,.35+.35*(bp/len));hit(tt,'hat',g0,.04);if(lastBar){hit(tt,'snare',g0,.15+.1*(bp/len));hit(tt+beat/4,'snare',g0,.18)}}
        else{hit(tt,on?'hat':'ohat',g0,on?.08:.06);if(on&&(pos===0||pos===2))kick(tt,g0,.85);if(on&&(pos===1||pos===3)){hit(tt,'snare',g0,.3);hit(tt,'clap',g0,.2)}}}}
    return start+len*beat}
  let end;const S=len*beat;
  if(pop){const a=t0,b=a+S,c=b+beat,d=c+S,e=d+S;
    pass(a,'build',0);riser(b-meter*beat,meter*beat,g0);
    at(c,()=>pass(c,'drop',0));
    at(d,()=>{verse(d,2,0,'roll');riser(e-meter*beat,meter*beat,g0)});
    at(e+beat,()=>pass(e+beat,'drop2',2));
    end=e+beat+S}
  else{const lh=(style==='hymn'||calm)?'roll':'stride',KC=calm?1:2,a=t0+2*beat,b=a+S,c=b+S,d=c+beat;
    roll(firstC,0,t0,2*beat,.5);
    verse(a,1,0,lh);
    at(b,()=>verse(b,2,0,lh));
    at(c,()=>{gliss(c,KC,beat);verse(d,3,KC,lh)});
    const f=d+S;at(f,()=>{roll(lastC,KC,f,beat*4,.7);chime(rootOf(lastC,KC)+36,f,g0,.06)});
    end=f+beat*4}
  timer=setTimeout(()=>{if(my!==gen)return;st.idx++;save();play()},(end-AC.currentTime+1.4)*1000)}
const css=`#gcm-b{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:30;width:52px;height:52px;border-radius:50%;border:2px solid #d9dee4;border-bottom-width:5px;background:#fff;color:#6b7280;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px -8px #0006;padding:0}
#gcm-b{background:var(--sb,#fff);border-color:var(--sd,#d9dee4);color:var(--sc,#6b7280)}#gcm-b.on{background:var(--sb,#a37bff);border-color:var(--sd,#7a4fe0);color:var(--sc,#fff)}#gcm-b.sea{background:var(--sb)}#gcm-b.sea:not(.on){opacity:.85}#gcm-b .dot{fill:var(--sx,transparent)}
#gcm-b.on svg{animation:gcm-bob 1.2s ease-in-out infinite}@keyframes gcm-bob{50%{transform:translateY(-2px) rotate(-6deg)}}
@media(prefers-reduced-motion:reduce){#gcm-b.on svg{animation:none}}
#gcm-p{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(max(14px,env(safe-area-inset-bottom)) + 64px);z-index:31;width:min(340px,calc(100vw - 28px));max-height:calc(100vh - 100px);overflow:auto;background:#fff;color:#1f2937;border:2px solid #d9dee4;border-bottom-width:5px;border-radius:18px;padding:14px;display:grid;gap:10px;box-shadow:0 18px 40px -18px #0007;font:700 15px/1.4 Nunito,system-ui,sans-serif}
#gcm-p[hidden]{display:none}
#gcm-p h3{margin:0;font:900 18px Nunito,system-ui,sans-serif}
#gcm-p .r{display:flex;gap:8px}#gcm-ctl button{font-size:22px}#gcm-ctl #gcm-on{flex:1.6;font-size:15px}
#gcm-p button,#gcm-p a.g{flex:1;min-height:44px;border-radius:12px;border:2px solid #d9dee4;border-bottom-width:4px;background:#fff;color:#1f7fc2;font:900 14px Nunito,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;text-decoration:none;padding:0 8px}
#gcm-p button.p{background:#58cc02;border-color:#46a302;color:#fff}
#gcm-p a.g{background:#1db954;border-color:#15883e;color:#fff}
#gcm-p a.g[hidden],#gcm-p [hidden]{display:none}
#gcm-p .s{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:6px}
#gcm-p .s button{color:#6b7280;font-size:13px}
#gcm-p .s button[aria-pressed=true]{border-color:#a37bff;color:#7a4fe0;background:#f3edff}
#gcm-p p{margin:0;text-align:center;color:#6b7280;font-size:14px}
#gcm-p input{flex:1;min-width:0;min-height:44px;border:2px solid #d9dee4;border-radius:12px;padding:0 10px;font:700 16px Nunito,system-ui,sans-serif}
#gcm-p small{text-align:center;color:#6b7280}#gcm-p small.cr{font-size:11px;opacity:.7}#gcm-p small:empty{display:none}`;
const PICKS=[['auto','Auto'],['sunday','Sunday Morning'],['fun','Weekday Jams'],['xmas','Christmas'],['spotify','My Spotify']];
function season(){const d=new Date(),m=d.getMonth(),day=d.getDate();
  if(m===11)return['Christmas','repeating-linear-gradient(135deg,#d62828 0 8px,#e94b4b 8px 16px)','#1f7a3a','#fff','#fff'];
  if(m===9)return['Halloween','linear-gradient(160deg,#ff8c1a,#f26b00)','#5b2a86','#3b1460','#7b3fb0'];
  if(m===10)return['Fall','linear-gradient(160deg,#e9a03b,#c2611f)','#7a3e12','#fff7e0','#ffd36b'];
  if(m===1&&day<=15)return['Valentine','linear-gradient(160deg,#ff6fa5,#e8336d)','#b3124a','#fff','#ffd1e1'];
  if(m===2)return['Spring green','linear-gradient(160deg,#4cc46a,#1f9a45)','#136b2e','#fff','#ffd84a'];
  if(m===3)return['Spring','linear-gradient(160deg,#ffd1ec,#c9b6ff)','#9b7be0','#5a3fa8','#ffe27a'];
  if(m===6&&day<=7)return['Fourth of July','repeating-linear-gradient(135deg,#e63946 0 7px,#ffffff 7px 14px)','#1e3a8a','#1e3a8a','#e63946'];
  if(m>=5&&m<=7)return['Summer','linear-gradient(160deg,#ffd84a,#2ec4b6)','#159488','#0b4f4a','#fff'];
  if(m===0||m===1)return['Winter','linear-gradient(160deg,#dff3ff,#9fd3f7)','#5aa7d9','#1d5f8c','#fff'];
  return null}
function build(){const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
  const b=document.createElement('button');b.id='gcm-b';b.type='button';b.setAttribute('aria-label','Music');b.setAttribute('aria-expanded','false');
  const S=season();if(S){b.classList.add('sea');b.style.setProperty('--sb',S[1]);b.style.setProperty('--sd',S[2]);b.style.setProperty('--sc',S[3]);b.style.setProperty('--sx',S[4]);b.title=S[0]+' music'}
  b.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/><circle class="dot" cx="6.5" cy="18" r="1.1"/><circle class="dot" cx="17.5" cy="16" r="1.1"/></svg>';
  const p=document.createElement('div');p.id='gcm-p';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','Music');
  p.innerHTML='<h3>Music</h3><div class="r" id="gcm-ctl"><button id="gcm-pv" aria-label="Previous song">⏮</button><button class="p" id="gcm-on" aria-label="Play or pause"></button><button id="gcm-nx" aria-label="Next song">⏭</button></div><div class="s" id="gcm-s">'+PICKS.map(([k,n])=>'<button data-m="'+k+'">'+n+'</button>').join('')+'</div><p id="gcm-now"></p><div class="r" id="gcm-row"><input id="gcm-in" type="search" placeholder="Type a song, album or playlist" aria-label="Search Spotify" enterkeyhint="search"></div><a class="g" id="gcm-go" href="https://open.spotify.com/search" target="_blank" rel="noopener">Play it on Spotify</a><small id="gcm-msg"></small><small class="cr">Piano sound: FluidR3 GM soundfont (CC BY 3.0).</small>';
  document.body.append(b,p);
  b.onclick=()=>{p.hidden=!p.hidden;b.setAttribute('aria-expanded',!p.hidden)};
  p.querySelector('#gcm-on').onclick=()=>{unlock();st.music=!st.music;save();st.music?play():stop();draw()};
  p.querySelector('#gcm-nx').onclick=()=>{unlock();st.idx++;st.music=true;save();play()};
  p.querySelector('#gcm-pv').onclick=()=>{unlock();const n=list().length;st.idx=((st.idx-1)%n+n)%n;st.music=true;save();play()};
  p.querySelector('#gcm-s').onclick=e=>{const x=e.target.closest('[data-m]');if(!x)return;st.pick=x.dataset.m;st.idx=0;save();if(st.music)play();else stop();draw()};
  const inp=p.querySelector('#gcm-in'),go=p.querySelector('#gcm-go');
  const upd=()=>{const v=inp.value.trim();st.spot=v;save();go.href=v?'https://open.spotify.com/search/'+encodeURIComponent(v):'https://open.spotify.com/search'};
  inp.addEventListener('input',upd);go.addEventListener('pointerdown',upd);go.addEventListener('click',upd);inp.addEventListener('keydown',e=>{if(e.key==='Enter'){upd();go.click()}});
  draw()}
function draw(){const b=document.getElementById('gcm-b');if(!b)return;const $=id=>document.getElementById(id),sp=st.pick==='spotify';if(sp||!st.music)relax();
  b.classList.toggle('on',st.music&&!sp);$('gcm-on').textContent=st.music?'⏸ Pause':'▶ Play';$('gcm-ctl').hidden=sp;
  for(const x of $('gcm-s').children)x.setAttribute('aria-pressed',x.dataset.m===st.pick);
  const A={sunday:'Today is Sunday, so Auto plays Sunday Morning.',xmas:'It’s December, so Auto plays Christmas (and Sunday Morning on Sundays).',fun:'Auto plays Weekday Jams today, and Sunday Morning on Sundays.'};
  $('gcm-now').textContent=sp?'Type what you want to hear, then tap Play it on Spotify. Spotify opens with it, and the music keeps playing when you come back.':st.music&&now?'Now playing: '+now:(st.pick==='auto'?A[autoSet()]:'Music plays across every game in the Closet.');
  $('gcm-row').hidden=!sp;$('gcm-go').hidden=!sp;const v=/^https:/.test(st.spot||'')?'':(st.spot||'');if(document.activeElement!==$('gcm-in'))$('gcm-in').value=v;$('gcm-go').href=v?'https://open.spotify.com/search/'+encodeURIComponent(v):'https://open.spotify.com/search'}
const start=()=>{build();if(st.music){const go=()=>{removeEventListener('pointerdown',go,true);if(st.music&&!bus)play()};addEventListener('pointerdown',go,true)}};
if(document.body)start();else addEventListener('DOMContentLoaded',start);
window.ClosetMusic={play,stop,state:st};
})();
