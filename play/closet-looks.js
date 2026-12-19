/* Game Night Shelf: colors and patterns for each game (like the Chess board colors).
   On the shelf (index.html): hold a game down to pick its colors.
   In a game: the palette button (bottom right, next to music) opens the same picker.
   Every look keeps the game's own brightness, so text stays easy to read. */
(function(){
'use strict';
var KEY='closet-looks';
var GAMES={
  'big-world-trivia':['Big World Trivia','#2b88e0'],
  'two-sticks-trivia':['Two Sticks Trivia','#4d6127'],
  'learn-and-play':['Learn & Play','#fff8e1'],
  'mind-quest':['Mind Quest','#fff8e1'],
  'lightbulb':['Lightbulb','#fbf6ee'],
  'code-bot-quest':['Code Bot Quest','#0d2c1b'],
  'deutsch-doodles':['Deutsch Doodles','#fbf5e8'],
  'line-em-up':['Line \'Em Up','#f5f7fb']
};
var COLORS=[['own','Game colors',null],['red','Red','#ff4b3e'],['orange','Orange','#ff9214'],['yellow','Yellow','#ffc800'],['green','Green','#4fc40a'],['teal','Teal','#14c2a8'],['blue','Blue','#1c9cf6'],['purple','Purple','#9a6bff'],['pink','Pink','#ff5fb0'],['gray','Gray','#8b96a3'],['rainbow','Rainbow',null]];
var RAINBOW=['#ff4b3e','#ff9214','#ffc800','#4fc40a','#1c9cf6','#9a6bff','#ff5fb0'];
var PATTERNS=[['plain','Plain'],['checks','Checks'],['stripes','Stripes'],['dots','Dots'],['stars','Stars'],['waves','Waves'],['zigzag','Zigzag'],['hearts','Hearts']];

var st={games:{},customs:[]};
try{var o=JSON.parse(localStorage.getItem(KEY)||'{}');if(o&&typeof o==='object'){if(o.games)st.games=o.games;if(Array.isArray(o.customs))st.customs=o.customs.filter(function(c){return /^#[0-9a-f]{6},#[0-9a-f]{6}$/i.test(c)}).slice(0,8)}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function lookOf(id){var l=st.games[id]||{};return {c:l.c||'own',p:l.p||'plain'}}

/* ---------- color math ---------- */
function hex2rgb(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function rgb2hex(r){return '#'+r.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?'0':'')+v.toString(16)}).join('')}
function lum(r){var a=r.map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
function rgb2hsl(r){var R=r[0]/255,G=r[1]/255,B=r[2]/255,mx=Math.max(R,G,B),mn=Math.min(R,G,B),h=0,s=0,l=(mx+mn)/2,d=mx-mn;
  if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===R?(G-B)/d+(G<B?6:0):mx===G?(B-R)/d+2:(R-G)/d+4;h*=60}return [h,s,l]}
function hsl2rgb(h,s,l){function f(n){var k=(n+h/30)%12,a=s*Math.min(l,1-l);return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))}return [f(0),f(8),f(4)]}
/* same hue as `hex`, but as bright as the target luminance */
function atLum(hex,target){var h=rgb2hsl(hex2rgb(hex)),s=h[1],lo=0,hi=1,m=.5;
  if(target>.75)s=Math.min(s,.9);
  for(var i=0;i<22;i++){m=(lo+hi)/2;if(lum(hsl2rgb(h[0],s,m))<target)lo=m;else hi=m}
  return rgb2hex(hsl2rgb(h[0],s,m))}
function shift(L){return L<.4?Math.min(1,L*1.45+.025):L*.8}
function parseCss(c){var m=(c||'').match(/rgba?\(([^)]+)\)/);if(!m)return null;var p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);if(p.length>3&&p[3]===0)return null;return rgb2hex(p.slice(0,3))}

/* ---------- build a background ---------- */
function svgUrl(svg){return "url('data:image/svg+xml,"+encodeURIComponent(svg)+"')"}
function pat(p,pc){
  switch(p){
    case 'checks':return 'conic-gradient('+pc+' 25%,transparent 0 50%,'+pc+' 0 75%,transparent 0) 0 0/64px 64px';
    case 'stripes':return 'repeating-linear-gradient(135deg,'+pc+' 0 20px,transparent 20px 40px)';
    case 'dots':return 'radial-gradient(circle,'+pc+' 7px,transparent 8px) 0 0/36px 36px';
    case 'stars':return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72"><g fill="'+pc+'"><path d="M18 6l3.5 7.6 8.3.9-6.2 5.6 1.8 8.2L18 24.1l-7.4 4.2 1.8-8.2-6.2-5.6 8.3-.9z"/><path transform="translate(36 36)" d="M18 6l3.5 7.6 8.3.9-6.2 5.6 1.8 8.2L18 24.1l-7.4 4.2 1.8-8.2-6.2-5.6 8.3-.9z"/></g></svg>')+' 0 0/72px 72px';
    case 'waves':return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="32"><path d="M0 16q20-14 40 0t40 0" fill="none" stroke="'+pc+'" stroke-width="7" stroke-linecap="round"/></svg>')+' 0 0/80px 32px';
    case 'zigzag':return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="28"><path d="M-2 22L12 8l12 14L36 8l14 14" fill="none" stroke="'+pc+'" stroke-width="7" stroke-linejoin="round"/></svg>')+' 0 0/48px 28px';
    case 'hearts':return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><g fill="'+pc+'"><path d="M16 26C8 20 4 16 4 11.5A5.5 5.5 0 0 1 16 9a5.5 5.5 0 0 1 12 2.5C28 16 24 20 16 26z"/><path transform="translate(32 32)" d="M16 26C8 20 4 16 4 11.5A5.5 5.5 0 0 1 16 9a5.5 5.5 0 0 1 12 2.5C28 16 24 20 16 26z"/></g></svg>')+' 0 0/64px 64px';
  }return ''}
/* base = the game's own background color (hex). Returns {color, layers[], swatch} */
function build(look,base){
  var L=lum(hex2rgb(base)),L2=shift(L),c=look.c,c1,c2,grad='';
  if(c==='own'){c1=base;c2=atLum(base,L2)}
  else if(c==='rainbow'){var rs=RAINBOW.map(function(x){return atLum(x,L)});c1=rs[0];c2=L<.4?'rgba(255,255,255,.16)':'rgba(0,0,0,.08)';
    grad='linear-gradient(135deg,'+rs.map(function(x,i){return x+' '+(i*100/7).toFixed(1)+'% '+((i+1)*100/7).toFixed(1)+'%'}).join(',')+')'}
  else if(c.charAt(0)==='#'){var two=c.split(',');c1=atLum(two[0],L);c2=atLum(two[1],L2);if(look.p==='plain')grad='linear-gradient(160deg,'+c1+','+c2+')'}
  else{var T=COLORS.filter(function(x){return x[0]===c})[0];if(!T||!T[2]){c1=base;c2=atLum(base,L2)}else{c1=atLum(T[2],L);c2=atLum(T[2],L2)}}
  var layers=[],p=pat(look.p,c2);if(p)layers.push(p);if(grad)layers.push(grad+' 0 0/100% 100%');
  return {color:c1,layers:layers,dark:L<.4}}
function bgCss(b){return (b.layers.length?b.layers.join(',')+',':'')+b.color}

/* ---------- which page are we on? ---------- */
var file=(location.pathname.split('/').pop()||'').replace(/\.html?$/,'');
var GID=GAMES[file]?file:null;
var onShelf=!GID&&/^(index)?$/.test(file)&&!!document.querySelector('#shelves');

/* ---------- styles ---------- */
var css='html.gcl-meas,html.gcl-meas body,html.gcl-on,html.gcl-on body{transition:none!important}'
+'#gcl-b{position:fixed;right:calc(max(14px,env(safe-area-inset-right)) + 62px);bottom:max(14px,env(safe-area-inset-bottom));z-index:30;width:52px;height:52px;border-radius:50%;border:2px solid #d9dee4;border-bottom-width:5px;background:#fff;color:#6b7280;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px -8px #0006;padding:0}'
+'#gcl-b.on{background:conic-gradient(#ff4b3e,#ffc800,#4fc40a,#1c9cf6,#9a6bff,#ff5fb0,#ff4b3e);border-color:#fff;color:#fff}#gcl-b.on svg{filter:drop-shadow(0 1px 1px #0008)}'
+'#gcl-m{position:fixed;inset:0;z-index:40;display:grid;place-items:end center;background:#0007;padding:12px}#gcl-m[hidden]{display:none}'
+'#gcl-p{width:min(460px,100%);max-height:calc(100dvh - 24px);overflow:auto;background:#fff;color:#1f2937;border:2px solid #d9dee4;border-bottom-width:5px;border-radius:22px;padding:16px;display:grid;gap:12px;box-shadow:0 18px 40px -18px #0009;font:700 15px/1.4 Nunito,system-ui,sans-serif;color-scheme:light}'
+'@media(min-width:620px){#gcl-m{place-items:center}}'
+'#gcl-p h3{margin:0;font:900 20px Nunito,system-ui,sans-serif;flex:1}#gcl-p h4{margin:2px 0 0;font:900 14px Nunito,system-ui,sans-serif;color:#6b7280;text-transform:uppercase;letter-spacing:.06em}'
+'#gcl-p .top{display:flex;align-items:center;gap:10px}#gcl-x{width:40px;height:40px;border-radius:50%;border:2px solid #d9dee4;background:#fff;font:900 22px/1 Nunito,sans-serif;color:#6b7280;cursor:pointer;padding:0}'
+'#gcl-pv{height:110px;border-radius:16px;box-shadow:inset 0 0 0 2px #0001;display:grid;place-items:center}#gcl-pv i{display:block;width:58%;height:46px;border-radius:12px;background:#fff;box-shadow:0 4px 0 #0002}#gcl-pv.dk i{background:#ffffffe6}'
+'#gcl-p .row{display:flex;flex-wrap:wrap;gap:9px}'
+'#gcl-p .sw{width:46px;height:46px;border-radius:14px;border:3px solid #fff;box-shadow:0 0 0 2px #d9dee4;cursor:pointer;padding:0;position:relative}'
+'#gcl-p .sw[aria-pressed=true]{box-shadow:0 0 0 3px #1f2937}#gcl-p .sw[aria-pressed=true]::after{content:"\\2713";position:absolute;inset:0;display:grid;place-items:center;color:#fff;font:900 20px Nunito,sans-serif;text-shadow:0 1px 2px #000a}'
+'#gcl-p .own span{position:absolute;left:50%;bottom:-3px;transform:translateX(-50%);background:#1f2937;color:#fff;font:900 10px/1 Nunito,sans-serif;padding:2px 5px;border-radius:6px}'
+'#gcl-p .swrap{position:relative;display:inline-grid}#gcl-p .swx{position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;border:2px solid #fff;background:#ff4b4b;color:#fff;font:900 13px/1 Nunito,sans-serif;display:grid;place-items:center;padding:0;cursor:pointer;z-index:1}'
+'#gcl-p .pt{min-width:72px;height:56px;border-radius:14px;border:2px solid #d9dee4;border-bottom-width:4px;cursor:pointer;display:grid;align-content:end;justify-items:center;padding:0 6px 3px;font:900 12px Nunito,sans-serif;color:#1f2937;background-color:#eef2f6}'
+'#gcl-p .pt span{background:#ffffffd9;border-radius:6px;padding:0 5px}#gcl-p .pt[aria-pressed=true]{border-color:#1f2937}'
+'#gcl-p .mk{display:flex;flex-wrap:wrap;align-items:center;gap:10px;border-top:2px solid #eef0f3;padding-top:12px}'
+'#gcl-p .cp{display:grid;justify-items:center;gap:2px;font:800 12px Nunito,sans-serif;color:#6b7280;cursor:pointer}#gcl-p .cp input{width:48px;height:42px;border:2px solid #d9dee4;border-radius:12px;padding:2px;background:#fff;cursor:pointer}'
+'#gcl-p .btn{min-height:44px;border-radius:12px;border:2px solid #46a302;border-bottom-width:4px;background:#58cc02;color:#fff;font:900 15px Nunito,system-ui,sans-serif;cursor:pointer;padding:0 16px}'
+'#gcl-p .done{width:100%;background:#1cb0f6;border-color:#1899d6}#gcl-p .ghost{background:#fff;color:#6b7280;border-color:#d9dee4}#gcl-p .btns{display:flex;gap:9px}#gcl-p .btns .btn{flex:1}'
+'@media(max-width:420px){#gcl-p .sw{width:40px;height:40px}#gcl-p .pt{min-width:64px}}';
var sEl=document.createElement('style');sEl.textContent=css;document.head.appendChild(sEl);
var paint=document.createElement('style');paint.id='gcl-paint';document.head.appendChild(paint);

var ICON='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.4 0 2-1 2-2 0-.6-.3-1-.6-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.2-4-7.5-9-7.5z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="7.5" cy="11" r="1.5" fill="#ff4b3e"/><circle cx="10" cy="7" r="1.5" fill="#ffc800"/><circle cx="14.5" cy="7" r="1.5" fill="#1c9cf6"/><circle cx="17" cy="10.5" r="1.5" fill="#9a6bff"/></svg>';

/* ---------- painting a game page ---------- */
var baseHex=null,busy=false;
function measure(){
  var root=document.documentElement,had=root.classList.contains('gcl-on');
  root.classList.add('gcl-meas');if(had)root.classList.remove('gcl-on');
  var c=parseCss(getComputedStyle(document.body).backgroundColor)||parseCss(getComputedStyle(root).backgroundColor)||(GID&&GAMES[GID][1])||'#ffffff';
  if(had)root.classList.add('gcl-on');root.classList.remove('gcl-meas');
  return c}
function applyGame(){
  if(!GID||!document.body)return;
  busy=true;
  var look=lookOf(GID),root=document.documentElement,btn=document.getElementById('gcl-b');
  if(btn)btn.classList.toggle('on',!(look.c==='own'&&look.p==='plain'));
  if(look.c==='own'&&look.p==='plain'){root.classList.remove('gcl-on');paint.textContent='';busy=false;return}
  baseHex=measure();
  var b=build(look,baseHex);
  paint.textContent='html.gcl-on,html.gcl-on body{--bg:'+b.color+'!important}html.gcl-on{background:'+b.color+'!important}'
    +'html.gcl-on body{background:'+bgCss(b)+'!important}';
  root.classList.add('gcl-on');
  if(mo)mo.takeRecords();
  busy=false}
var mo=null;
function watch(){
  if(!window.MutationObserver)return;
  var t=null;
  mo=new MutationObserver(function(){if(busy)return;clearTimeout(t);t=setTimeout(applyGame,30)});
  var opt={attributes:true,attributeFilter:['class','data-theme','data-tint','style']};
  mo.observe(document.documentElement,opt);mo.observe(document.body,opt);
  if(window.matchMedia){var mq=matchMedia('(prefers-color-scheme: dark)');(mq.addEventListener?mq.addEventListener('change',applyGame):mq.addListener&&mq.addListener(applyGame))}
}

/* ---------- the picker ---------- */
var modal,curId=null,draft=null;
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
function baseFor(id){return id===GID&&baseHex?baseHex:(id===GID?measure():GAMES[id][1])}
function swatchBg(key){
  if(key==='rainbow')return 'linear-gradient(135deg,'+RAINBOW.join(',')+')';
  if(key.charAt(0)==='#'){var t=key.split(',');return 'linear-gradient(135deg,'+t[0]+' 50%,'+t[1]+' 50%)'}
  var T=COLORS.filter(function(x){return x[0]===key})[0];return T&&T[2]?T[2]:'#fff'}
function draw(){
  var id=curId,look=draft,base=baseFor(id),p=modal.querySelector('#gcl-p');
  var cols=COLORS.map(function(c){return '<button class="sw'+(c[0]==='own'?' own':'')+'" data-c="'+c[0]+'" title="'+c[1]+'" aria-label="'+c[1]+'" aria-pressed="'+(look.c===c[0])+'" style="background:'+(c[0]==='own'?base:swatchBg(c[0]))+'">'+(c[0]==='own'?'<span>Own</span>':'')+'</button>'}).join('')
    +st.customs.map(function(k){return '<span class="swrap"><button class="sw" data-c="'+k+'" title="Your colors" aria-label="Your colors" aria-pressed="'+(look.c===k)+'" style="background:'+swatchBg(k)+'"></button><button class="swx" data-x="'+k+'" aria-label="Remove these colors">&times;</button></span>'}).join('');
  var pats=PATTERNS.map(function(q){var b=build({c:look.c,p:q[0]},base);return '<button class="pt" data-p="'+q[0]+'" aria-pressed="'+(look.p===q[0])+'" style="background:'+bgCss(b)+'"><span>'+q[1]+'</span></button>'}).join('');
  var b=build(look,base);
  p.innerHTML='<div class="top"><h3>Colors for '+GAMES[id][0]+'</h3><button id="gcl-x" aria-label="Close">&times;</button></div>'
    +'<div id="gcl-pv" class="'+(b.dark?'dk':'')+'" style="background:'+bgCss(b)+'"><i></i></div>'
    +'<h4>Color</h4><div class="row" role="group" aria-label="Colors">'+cols+'</div>'
    +'<h4>Pattern</h4><div class="row" role="group" aria-label="Patterns">'+pats+'</div>'
    +'<div class="mk"><b style="flex-basis:100%;font:900 15px Nunito,sans-serif">Make your own</b><label class="cp"><input type="color" id="gcl-c1" value="#ffd23f"><span>Color 1</span></label><label class="cp"><input type="color" id="gcl-c2" value="#ff5fb0"><span>Color 2</span></label><button class="btn" id="gcl-add">Use my colors</button></div>'
    +'<div class="btns"><button class="btn ghost" id="gcl-reset">Game’s own look</button><button class="btn done" id="gcl-done">Done</button></div>'
    +'<p style="margin:0;font:700 12px Nunito,sans-serif;color:#6b7280">Colors keep the game just as bright as before, so words stay easy to read.</p>'}
function commit(){
  if(draft.c==='own'&&draft.p==='plain')delete st.games[curId];else st.games[curId]={c:draft.c,p:draft.p};
  save();if(curId===GID)applyGame();if(onShelf)markShelf()}
function open(id){
  if(!GAMES[id])return;
  curId=id;draft=lookOf(id);
  if(!modal){
    modal=el('<div id="gcl-m" hidden role="dialog" aria-modal="true" aria-label="Pick colors"><div id="gcl-p"></div></div>');
    document.body.appendChild(modal);
    modal.addEventListener('click',function(e){
      if(e.target===modal||e.target.closest('#gcl-x')||e.target.closest('#gcl-done')){close();return}
      var x=e.target.closest('[data-x]');if(x){st.customs=st.customs.filter(function(k){return k!==x.dataset.x});if(draft.c===x.dataset.x)draft.c='own';save();commit();draw();return}
      var c=e.target.closest('[data-c]');if(c){draft.c=c.dataset.c;commit();draw();return}
      var q=e.target.closest('[data-p]');if(q){draft.p=q.dataset.p;commit();draw();return}
      if(e.target.closest('#gcl-reset')){draft={c:'own',p:'plain'};commit();draw();return}
      if(e.target.closest('#gcl-add')){var k=(modal.querySelector('#gcl-c1').value+','+modal.querySelector('#gcl-c2').value).toLowerCase();
        if(st.customs.indexOf(k)<0){st.customs.push(k);if(st.customs.length>8)st.customs.shift()}draft.c=k;commit();draw()}
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal&&!modal.hidden)close()});
  }
  draw();modal.hidden=false;var x=modal.querySelector('#gcl-done');if(x)x.focus()}
function close(){if(modal)modal.hidden=true}

/* ---------- the shelf: hold a game down ---------- */
function toast(msg){var t=document.getElementById('gcl-t');if(!t){t=el('<div id="gcl-t" role="status" style="position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:41;background:#1f2937;color:#fff;font:800 15px Nunito,system-ui,sans-serif;padding:10px 16px;border-radius:14px;box-shadow:0 10px 24px -10px #000a;max-width:calc(100vw - 32px);text-align:center"></div>');document.body.appendChild(t)}
  t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(function(){t.hidden=true},2600)}
function markShelf(){
  var boxes=document.querySelectorAll('#shelves a.box[data-id]');
  for(var i=0;i<boxes.length;i++){var a=boxes[i],id=a.dataset.id,lid=a.querySelector('.lid'),dot=a.querySelector('.gcl-dot');
    if(!GAMES[id]||!lid)continue;
    var l=st.games[id];
    if(l&&!dot){dot=el('<span class="gcl-dot" title="Has its own colors" style="position:absolute;top:8px;right:8px;z-index:3;width:26px;height:26px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px #0005"></span>');lid.style.position=lid.style.position||'relative';lid.appendChild(dot)}
    if(!l&&dot)dot.remove();
    if(l&&dot)dot.style.background=bgCss(build(l,GAMES[id][1]))}}
function shelf(){
  var s2=document.createElement('style');
  s2.textContent='#shelves a.box{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}#shelves a.box.gcl-hold{transform:scale(.96);transition:transform .45s}'
    +'.gcl-tip{text-align:center;font:800 14px Nunito,system-ui,sans-serif;opacity:.8;margin:6px 0 0}';
  document.head.appendChild(s2);
  var tm=null,sx=0,sy=0,box=null,fired=false;
  function cancel(){clearTimeout(tm);tm=null;if(box)box.classList.remove('gcl-hold');box=null}
  document.addEventListener('pointerdown',function(e){
    var a=e.target.closest&&e.target.closest('#shelves a.box[data-id]');if(!a||(e.button&&e.button!==0))return;
    fired=false;box=a;sx=e.clientX;sy=e.clientY;a.classList.add('gcl-hold');
    tm=setTimeout(function(){fired=true;var id=a.dataset.id;cancel();
      if(navigator.vibrate)try{navigator.vibrate(15)}catch(_){}
      if(GAMES[id])open(id);else toast(id==='chess'?'Chess has its own colors: open it and tap the paint button.':'Quick games keep their own colors.')},500)},true);
  document.addEventListener('pointermove',function(e){if(tm&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))cancel()},true);
  ['pointerup','pointercancel','dragstart'].forEach(function(n){document.addEventListener(n,function(){if(tm)cancel()},true)});
  document.addEventListener('click',function(e){if(fired){e.preventDefault();e.stopImmediatePropagation();fired=false}},true);
  document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('#shelves a.box[data-id]'))e.preventDefault()},true);
  var sh=document.getElementById('shelves');
  if(sh&&!document.querySelector('.gcl-tip')){var tip=el('<p class="gcl-tip">Tip: hold down a game to pick its colors and pattern.</p>');sh.parentNode.insertBefore(tip,sh)}
  if(sh&&window.MutationObserver)new MutationObserver(markShelf).observe(sh,{childList:true});
  markShelf()}

function init(){
  if(GID){
    var b=el('<button id="gcl-b" type="button" aria-label="Colors and patterns" title="Colors and patterns">'+ICON+'</button>');
    document.body.appendChild(b);b.addEventListener('click',function(){open(GID)});
    applyGame();watch();
  } else if(onShelf) shelf();
}
window.ClosetLooks={open:open,apply:applyGame,games:GAMES};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
