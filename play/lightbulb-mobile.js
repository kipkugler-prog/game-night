/* Lightbulb phone diagrams: rebuilds each study-book diagram as a tall, phone-sized layout. Specs live in lightbulb-mobile.js (window.LBM). */
(function () {
  const PAL = {r:'#b0412b', g:'#1f7a55', b:'#2c63a6', y:'#c7881a', p:'#7350a8', k:'#6b6670', t:'#14857a', o:'#d4661c'};
  const col = c => PAL[c] || c || PAL.k;
  const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function smooth(pts) {
    if (pts.length < 3) return 'M' + pts.map(p => p.join(' ')).join('L');
    let d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function chart(o) {
    const W = 340, H = o.h || 250, X0 = 30, X1 = 330, Y0 = 12, Y1 = H - 34;
    const sx = x => X0 + (X1 - X0) * x / 100, sy = y => Y1 - (Y1 - Y0) * y / 100;
    let g = `<line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y1}" stroke="#3a3540" stroke-width="1.5"/><line x1="${X0}" y1="${Y1}" x2="${X1}" y2="${Y1}" stroke="#3a3540" stroke-width="1.5"/>`;
    (o.bands || []).forEach(b => { g += `<rect x="${sx(b[0])}" y="${Y0}" width="${sx(b[1]) - sx(b[0])}" height="${Y1 - Y0}" fill="${col(b[2])}" opacity=".1"/>` + (b[3] ? `<text x="${(sx(b[0]) + sx(b[1])) / 2}" y="${Y0 + 14}" text-anchor="middle" font-size="12" font-weight="800" fill="${col(b[2])}">${e(b[3])}</text>` : ''); });
    (o.hl || []).forEach(h => { g += `<line x1="${X0}" x2="${X1}" y1="${sy(h[0])}" y2="${sy(h[0])}" stroke="${col(h[1])}" stroke-dasharray="4 4" stroke-width="1.5"/>` + (h[2] ? `<text x="${X1}" y="${sy(h[0]) - 5}" text-anchor="end" font-size="12" font-weight="800" fill="${col(h[1])}">${e(h[2])}</text>` : ''); });
    (o.vl || []).forEach(v => { g += `<line y1="${Y0}" y2="${Y1}" x1="${sx(v[0])}" x2="${sx(v[0])}" stroke="${col(v[1])}" stroke-dasharray="4 4" stroke-width="1.5"/>` + (v[2] ? `<text x="${sx(v[0]) + 4}" y="${Y0 + 12}" font-size="12" font-weight="800" fill="${col(v[1])}">${e(v[2])}</text>` : ''); });
    (o.ser || []).forEach(s => {
      const pts = s.p.map(p => [sx(p[0]), sy(p[1])]);
      g += `<path d="${s.s === 0 ? 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') : smooth(pts)}" fill="none" stroke="${col(s.c)}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" ${s.d ? 'stroke-dasharray="7 6"' : ''}/>`;
      if (s.dots) pts.forEach(p => g += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${col(s.c)}"/>`);
    });
    (o.ann || []).forEach(a => { const x = sx(a[0]), y = sy(a[1]); const anc = a[0] > 70 ? 'end' : a[0] < 25 ? 'start' : 'middle';
      g += `<circle cx="${x}" cy="${y}" r="4" fill="${col(a[3])}"/><text x="${x + (anc === 'start' ? 6 : anc === 'end' ? -6 : 0)}" y="${y + (a[4] || -9)}" text-anchor="${anc}" font-size="12.5" font-weight="800" fill="${col(a[3])}">${e(a[2])}</text>`; });
    const xt = o.xt || [];
    xt.forEach((t, i) => { const pos = Array.isArray(t) ? t[0] : (xt.length === 1 ? 50 : i * 100 / (xt.length - 1)), lab = Array.isArray(t) ? t[1] : t;
      g += `<text x="${sx(pos)}" y="${Y1 + 16}" text-anchor="${pos <= 2 ? 'start' : pos >= 98 ? 'end' : 'middle'}" font-size="12" fill="#5d5866" font-weight="700">${e(lab)}</text>`; });
    if (o.x) g += `<text x="${(X0 + X1) / 2}" y="${H - 2}" text-anchor="middle" font-size="12.5" fill="#3a3540" font-weight="800">${e(o.x)}</text>`;
    if (o.y) g += `<text transform="translate(16 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle" font-size="12.5" fill="#3a3540" font-weight="800">${e(o.y)}</text>`;
    const leg = (o.ser || []).filter(s => s.n).map(s => `<span><i style="border-top:3.5px ${s.d ? 'dashed' : 'solid'} ${col(s.c)}"></i>${e(s.n)}</span>`).join('');
    return `${leg ? `<div class="lbm-leg">${leg}</div>` : ''}<svg viewBox="0 0 ${W} ${H}" class="lbm-chart" role="img" aria-label="${e(o.alt || 'chart')}">${g}</svg>`;
  }
  const B = {
    pairs: (h, c, rows) => `<div class="lbm-pairh"><span style="background:${col(c[0])}">${e(h[0])}</span><span style="background:${col(c[1])}">${e(h[1])}</span></div>` +
      rows.map((r, i) => `<div class="lbm-pair" style="--i:${i}"><div class="a" style="--k:${col(c[0])}">${e(r[0])}</div><div class="arr">↓</div><div class="b" style="--k:${col(c[1])}">${e(r[1])}</div></div>`).join(''),
    cols: cs => cs.map(c => `<div class="lbm-col" style="--k:${col(c.c)}"><div class="h">${e(c.h)}</div>${c.s ? `<div class="s">${e(c.s)}</div>` : ''}<ul>${(c.i || []).map(x => `<li>${e(x)}</li>`).join('')}</ul></div>`).join(''),
    flow: (items, loop, c) => `<div class="lbm-flow" style="--k:${col(c)}">${items.map((it, i) => `<div class="st" style="--i:${i}${it[2] ? ';--k:' + col(it[2]) : ''}"><span class="n">${items.length === 1 ? '★' : i + 1}</span><div><b>${e(it[0])}</b>${it[1] ? `<p>${e(it[1])}</p>` : ''}</div></div>${i < items.length - 1 ? '<div class="ar">↓</div>' : ''}`).join('')}${loop ? `<div class="loop">↺ ${e(typeof loop === 'string' ? loop : 'and round again')}</div>` : ''}</div>`,
    boxes: items => `<div class="lbm-boxes">${items.map((it, i) => `<div class="bx" style="--k:${col(it[2])};--i:${i}"><b>${e(it[0])}</b>${it[1] ? `<p>${e(it[1])}</p>` : ''}${it[3] ? `<p class="x">${e(it[3])}</p>` : ''}</div>`).join('')}</div>`,
    chart: o => chart(o),
    bars: o => { const mx = o.max || Math.max(...o.i.map(x => x[1])); return `<div class="lbm-bars">${o.i.map((x, i) => `<div class="br" style="--i:${i}"><div class="l"><span>${e(x[0])}</span><b>${e(x[3] != null ? x[3] : x[1] + (o.u || ''))}</b></div><div class="t"><i style="width:${Math.max(2, x[1] / mx * 100)}%;background:${col(x[2] || o.c)}"></i></div></div>`).join('')}</div>`; },
    spec: o => `<div class="lbm-spec"><div class="ends"><span style="color:${col(o.lc || 'r')}">${e(o.l)}</span><span style="color:${col(o.rc || 'g')}">${e(o.r)}</span></div><div class="line" style="background:linear-gradient(90deg,${col(o.lc || 'r')},${col(o.mc || 'y')},${col(o.rc || 'g')})"></div>${(o.p || []).map((p, i) => `<div class="pt" style="--i:${i}"><span class="dot" style="left:${p[0]}%"></span><b>${e(p[1])}</b>${p[2] ? ` <span>${e(p[2])}</span>` : ''}</div>`).join('')}</div>`,
    table: o => `<div class="lbm-table">${o.r.map((r, i) => `<div class="tr" style="--i:${i}">${r.map((c, j) => `<div class="${j === 0 ? 'th' : 'td'}">${o.h && j ? `<small>${e(o.h[j])}</small>` : ''}${e(c)}</div>`).join('')}</div>`).join('')}</div>`,
    p: (t, c) => `<p class="lbm-p" style="--k:${col(c)}">${e(t)}</p>`,
    h: t => `<div class="lbm-sub">${e(t)}</div>`,
  };
  function render(f) {
    const d = (window.LBM || {})[f]; if (!d) return '';
    const body = d.b.map(b => B[b[0]] ? B[b[0]](...b.slice(1)) : '').join('');
    return `<div class="lbm">${d.t ? `<div class="lbm-t">${e(d.t)}</div>` : ''}${d.s ? `<div class="lbm-s">${e(d.s)}</div>` : ''}${body}${d.n ? `<div class="lbm-n">${e(d.n)}</div>` : ''}</div>`;
  }
  window.LBMrender = render;
})();
Object.assign(window.LBM = window.LBM || {}, {
'change-T01-toll-signal.webp': {t:'Effort as a toll, or effort as a signal', s:'What reliably follows effort decides how starting feels next time.', b:[
 ['pairs', ['Effort as a toll','Effort as a signal'], ['r','g'], [
  ['Praise arrives only for the outcome, weeks later','A small reward lands seconds after the act: a check mark, "I showed up"'],
  ['Sessions end with "that was awful, I\'m behind"','Sessions end on a small finished piece'],
  ['The treat comes after the work, if at all','The treat lives at the doorway: a drink or album only at the task'],
  ['Temptations are in reach and must be resisted','Temptations were removed the night before'],
  ['Starting predicts strain, so the brain flinches','Starting predicts something good, so the argument fades']]]]},
'change-T01-streak-vs-return.webp': {t:'What a missed day actually does', s:'Habit strength climbs slowly and barely notices one miss. A streak counter resets to zero.', b:[
 ['chart', {x:'Days of practice (about 12 weeks)', y:'Automaticity', xt:['0','3 wk','6 wk','9 wk','12 wk'], ser:[
  {n:'Habit strength', c:'g', p:[[0,0],[5,16],[10,28],[15,38],[20,47],[25,54],[30,60],[35,65],[40,69],[44,71.5],[45.5,70],[47,71],[48,74],[55,76],[62,77.5],[67,78.5],[69,77],[71,79],[80,80],[100,81]]},
  {n:'Streak count', c:'r', d:1, s:0, p:[[0,2],[44,43],[45,0],[70,24],[71,0],[100,29]]}],
  ann:[[71,0,'missed days','r',-8]]}]],
 n:'Based on Lally et al. (2010): a median of about 66 days to plateau (range 18 to 254). A single missed day did not really change the curve.'},
'change-T01-wanting-liking.webp': {t:'Wanting and liking come apart', s:'Repetition makes the pull louder while the pleasure stays flat or fades.', b:[
 ['chart', {x:'Repetitions over months and years', y:'Strength', xt:['first uses','habit','compulsion'], ser:[
  {n:'"Wanting" (pull, cues, craving)', c:'r', p:[[0,18],[15,22],[30,30],[50,45],[70,62],[100,92]]},
  {n:'"Liking" (actual pleasure)', c:'g', d:1, p:[[0,62],[10,57],[30,51],[50,45],[70,39],[100,31]]}], ann:[[44,47,'they cross','k',-12]]}],
 ['p','Wanting and liking are separate systems in the brain. Repetition can grow the wanting while the liking stays flat.','r']],
 n:'Robinson & Berridge (1993). The shapes are an illustration, not data.'},
'change-T01-crystallization.webp': {t:'From scattered complaints to a decision', s:'The path from Baumeister\'s "crystallization of discontent."', b:[
 ['flow', [['Scattered complaints','Sunday dread, a cold relationship, quiet envy. Each one gets its own excuse.'],
  ['A small trigger','A comment, a look, an old photo. Nothing new, just the last straw.'],
  ['They connect','The complaints link into one pattern you can\'t unsee.'],
  ['Act within 24 hours','Tell someone, cancel, book, delete: one mark in the real world.'],
  ['Follow through','Small daily actions at a size you will finish. The days do the changing.'],
  ['A new direction','Discontent becomes a compass instead of a malfunction.']], 0, 'g']],
 n:'From interviews with people who changed (Baumeister, 1994; Miller & C\'de Baca, 1994). Follow-through: Hudson et al. (2019).'},
});
Object.assign(window.LBM, {
'change-T02-four-recovery.webp': {s:'Sonnentag and Fritz (2007). Each part of rest has a counterfeit that looks like rest but isn\'t.', b:[
 ['boxes', [['Detachment','Real: your mind leaves work, not just your body.','g','Fake: drafting tomorrow\'s email at dinner; scrolling other people\'s output.'],
  ['Relaxation','Real: low activation, your system comes down.','b','Fake: tense shows, news and games, or the Sunday collapse your body forces on you.'],
  ['Mastery','Real: something mildly hard, unmeasured and not for work, where you get a little better.','y','Fake: believing any effort ruins rest.'],
  ['Control','Real: you choose what happens in your free time.','p','Fake: evenings run by messages, weekends by plans made in March.']]],
 ['p','Detachment, switching off from work in your head, is the one most closely linked to lower fatigue and better well-being.','g']]},
'change-T02-two-process.webp': {s:'Sleep pressure builds while you are awake and drains while you sleep. The body clock opens a window for sleep at night.', b:[
 ['chart', {x:'Two days, from 7 a.m. on day one', y:'Level', xt:[[0,'7 am'],[33,'11 pm'],[50,'7 am'],[83,'11 pm'],[100,'7 am']], ser:[
  {n:'Sleep pressure', c:'r', s:0, p:[[0,12],[5,26],[10,38],[15,48],[20,56],[25,63],[30,67],[33,70],[35,48],[38,30],[42,20],[46,14],[49,12],[50,8],[55,26],[60,38],[65,48],[70,56],[75,63],[80,67],[83,70],[85,48],[88,30],[92,20],[96,14],[99,12],[100,8]]},
  {n:'Body clock alertness', c:'b', d:1, p:[[0,26],[10,58],[20,78],[27,72],[35,45],[45,20],[50,22],[60,58],[70,78],[77,72],[85,45],[95,20],[100,26]]}],
  bands:[[33,50,'b','sleep'],[83,100,'b','sleep']]}],
 ['p','Sleep is deepest when pressure is high and the clock\'s alertness signal is low. Going to bed before pressure has built, or staying in bed after it has drained, spreads the same sleep thinner.','b']],
 n:'Model: Borbély (1982). The shapes are an illustration, not measurements.'},
'change-T03-sabotage-loop.webp': {s:'How success gets undone when it contradicts an old self-view. In the middle sits the old verdict.', b:[
 ['flow', [['Success arrives','The job, the relationship or the plan starts working.','g'],
  ['It clashes with the verdict','The old self-view says you are someone who almost makes it.','y'],
  ['A quick correction','A careless email, a picked fight, a stall at the finish line.','r'],
  ['The verdict is confirmed','"I knew it." The old view feels true again.','r']], 'back to the start: the loop repeats', 'b'],
 ['p','Way out: keep handing the self-view facts it can\'t argue with (a written record of what you finished), and set deadlines far from the finish line.','g']],
 n:'People do seek confirmation of how they see themselves (Swann); the loop itself is the video\'s model.'},
'change-T03-counterfeits.webp': {s:'What feels like confidence but produces no attempt.', b:[
 ['pairs', ['Counterfeit','Working version'], ['r','g'], [
  ['The finished picture: vividly living the success in your head (it lowers effort)','Picture it, then name the main obstacle and an if-then plan (mental contrasting)'],
  ['The unspent belief: certain you could, never tested','Spend it within seven days on a real attempt'],
  ['The comparison delusion: "I\'m better than the people doing this"','Belief in your capacity to learn, humble about the odds'],
  ['A huge, distant margin ("one of the greats")','A thin, near margin you can test this month']]]],
 n:'The finished-picture finding is from Gabriele Oettingen\'s research.'},
'change-T03-planning-fallacy.webp': {s:'Buehler, Griffin & Ross (1994): students estimating when they would finish their theses.', b:[
 ['bars', {u:' days', i:[['Predicted finish',34,'k'],['Their own worst case',49,'y'],['Actual finish',55,'r']]}],
 ['p','Fewer than a third finished by their predicted date. Fix: estimate from how long similar work actually took (reference class forecasting).','r']],
 n:'Averages, rounded.'},
'change-T03-traps-exits.webp': {s:'Why the flat, restless feeling after overstimulation lasts, and what lets it pass.', b:[
 ['pairs', ['Trap','Exit'], ['r','g'], [
  ['The top-up: answering flatness with something stronger, which raises the ceiling again','Lower the ceiling: drop the single most intense source for one week'],
  ['The unbroken stream: autoplay and constant input adapt into a flat hum','Put the breaks back: gaps make the next thing land fresh (Nelson & Meyvis)'],
  ['The waiting room: waiting to feel like it before doing anything','Move first, feel later: a ten-minute ordinary activity (behavioral activation)']]]]},
'change-T04-u-shape.webp': {s:'Motivation is high near the start, high again near the finish, and lowest around halfway.', b:[
 ['chart', {x:'Progress toward the goal', y:'Motivation', xt:['Start','Middle','Finish'], ser:[
  {n:'Motivation across a goal', c:'b', p:[[0,88],[15,66],[30,46],[45,34],[50,33],[60,36],[75,52],[90,74],[100,88]]}], ann:[[50,33,'the slump','r',18]]}],
 ['boxes', [['Fixes for the middle','Write the boring version · never start at zero · use four-week blocks · same place and time · write the number down','g']]]],
 n:'Bonezzi, Brendl & De Angelis (2011). The curve shape is illustrative.'},
'change-T04-urge-timeline.webp': {s:'An urge is built in stages. Two moments are winnable; the last one rarely is.', b:[
 ['flow', [['Calm hours: win here','Set rules tonight while calm: phone outside the bedroom, a blocker, one trusted person.','g'],
  ['The spark: win here','In the first minute, give your eyes and hands an absorbing task for three minutes.','g'],
  ['The elaboration','Replaying and adding detail. Each pass makes the wanting sharper.','y'],
  ['The hot moment','A different judge is in charge. This is where people usually try, and usually lose.','r']]]],
 n:'Elaborated intrusion theory (Kavanagh, Andrade & May, 2005) and the hot-cold empathy gap (Loewenstein).'},
});
Object.assign(window.LBM, {
'change-T04-run-or-walk.webp': {s:'Two kinds of quitting, and one question that tells them apart.', b:[
 ['pairs', ['Avoidant quitting','Strategic quitting'], ['r','g'], [
  ['Driven by fear, difficulty or judgment','Driven by evidence and reflection'],
  ['Happens at the first resistance, often before a breakthrough','Happens after testing and weighing the costs'],
  ['Feels like panic or escape','Feels calm, like a conscious choice'],
  ['Response: slow down, stay, and do the hard thing','Response: quit well, with closure, the lesson and a better story']]]]},
'change-T05-proof-loop.webp': {s:'Ambition and inaction feed each other. Small finished proof breaks the cycle.', b:[
 ['pairs', ['The stuck loop','The proof loop'], ['r','g'], [
  ['Inspiration: the whole vision feels huge and important','Pick one piece so small it feels almost embarrassing to count'],
  ['You sit down and feel the full gap between here and there','You only face a ten-minute task with a clear finish'],
  ['The gap crushes you; you close the laptop','You finish it, however rough'],
  ['"Tomorrow, when I\'m more ready"','Evidence: "I can start and follow through." Do it again tomorrow']]]]},
'change-T05-urgency.webp': {s:'The same delay can have different causes, and different fixes.', b:[
 ['cols', [{h:'Anxious procrastinator', c:'y', i:['Delays out of fear of failure, judgment or imperfection','Often still struggles when the deadline comes','Helps: lower the fear (smaller steps, self-compassion)']},
  {h:'Productive procrastinator', c:'b', i:['Delays because the brain can\'t engage until pressure arrives','Does fast, strong work once the deadline is close','Helps: artificial urgency, an activation ritual, and planning the final push']}]]]},
'change-T05-peaks.webp': {s:'Hartshorne & Germine (2015), nearly 50,000 people: roughly the age each ability peaks.', b:[
 ['bars', {max:70, i:[['Raw processing speed',19,'r','19 · late teens'],['Working memory',31,'y','31 · early 30s'],['Reading other people\'s emotions',48,'b','48 · 40s to 50s'],['Vocabulary and knowledge',68,'g','68 · near 70']]}],
 ['p','Speed leaves early, but understanding keeps arriving. A late bloomer\'s strengths are the slow-ripening ones.','g']]},
'change-T05-open-loops.webp': {s:'Every unfinished item pulls a little attention (the Zeigarnik effect).', b:[
 ['boxes', [['Open loops','Dishes in the sink, mail on the counter, a half-done task: each one keeps tugging at your mind.','r'],
  ['Under 60 seconds? Do it now','Keys in the bowl, coat on the hook, mug rinsed. Tiny fixes never pile up.','g'],
  ['A nightly reset','Ten minutes on one space for tomorrow\'s you: a calm kitchen at 7 a.m.','g'],
  ['A plan for bigger tasks','Write the next step down. A written plan quiets a loop you can\'t close tonight.','g']]],
 ['p','Use order as a tool you choose. If cleaning becomes your only way of handling hard feelings, add other outlets too.','y']]},
'change-T06-safety-first.webp': {s:'Focus follows when the nervous system feels safe enough to stop scanning.', b:[
 ['flow', [['Background threats','A dreaded meeting, unpaid bills, unfinished tasks, the news.','r'],['The brain keeps scanning','The salience network asks, "Is it safe to stop watching?" and answers no.','y'],['Shallow, scattered attention','Phone, email, tidying the desk. Not laziness: vigilance.','y']]],
 ['h','Three signals of safety'],
 ['boxes', [['Body first','In for 4, hold for 4, out for 6. A longer exhale shifts you toward calm.','g'],['Contain the worries','Two minutes writing everything that\'s bothering you, to deal with later.','g'],['Anchor a place','One chair, playlist or pair of headphones used only for focused work.','g']]],
 ['flow', [['Settled, deep focus','Calm alertness: the brain feels safe enough to stop scanning and start working.','b']]],
 ['p','When your mind wanders, ask: "What threat is my nervous system detecting right now?"','b']]},
'change-T06-framing.webp': {s:'The same task, framed two ways. The brain responds to rewards it can picture.', b:[
 ['pairs', ['Cost frame','Payoff frame'], ['k','g'], [
  ['"I need to work on my business plan."','"In two hours I\'ll have the system that lets me quit in six months."'],
  ['Vague, effortful, far away','1. Picture the specific moment the work pays off'],
  ['The brain sees only cost','2. Name the emotion you will feel then'],
  ['Feeds and games win the comparison','3. Connect today\'s task to that moment'],
  ['Reward yourself with the phone afterward','End by savoring "I did what I said I would do"']]]]},
'change-T06-micro-wins.webp': {s:'Shrink the distance so the brain can see the payoff.', b:[
 ['bars', {c:'g', max:100, i:[['One terrible paragraph',12,'g','small win'],['Two paragraphs',24,'g','small win'],['A page',40,'g','small win'],['A chapter draft',65,'g','small win'],['A finished book',100,'b','the goal']]}],
 ['p','A goal months away is too far for the brain to anticipate. Each visible step gives a win it can see, and each one is evidence of who you are becoming.','g']]},
'change-T06-batman.webp': {s:'Both picture a bigger future self. Only one does the work now.', b:[
 ['pairs', ['Toxic','Strategic'], ['r','g'], [
  ['Believes you already are that person, without the work','Believes in the future self enough to do uncomfortable work today'],
  ['Asks, "Why hasn\'t the world noticed me yet?"','Asks, "What would future me do right now?"'],
  ['Ignores evidence and avoids tests','Collects evidence of each aligned action'],
  ['Holds the fantasy all day instead of acting','Wears the identity like a performance suit, when needed']]]]},
'change-T07-potential.webp': {s:'Potential stays safe as long as it is never tested.', b:[
 ['pairs', ['Protecting it','Testing it'], ['k','g'], [
  ['Waiting for the right moment','Picking a date this week'],
  ['Preparing and researching for years','Doing a rough version of the real thing'],
  ['Daydreaming the finished result','Getting real feedback, good and bad'],
  ['"I could if I wanted to"','"Here is what I learned when I tried"']]]]},
'change-T07-three-layers.webp': {s:'Each is a real need. Meet it earlier, and sleep can come back.', b:[
 ['pairs', ['What the night gives','An earlier way to get it'], ['p','g'], [
  ['Autonomy: an hour nobody else has claimed','Protect 30 to 60 minutes in the early evening that are only yours'],
  ['Quiet without interruption','Short low-input breaks during the day: a walk, a closed door'],
  ['The midnight self: curious and creative','A daytime appointment for the creative project']]]]},
'change-T07-clutter-sources.webp': {s:'Clutter is a snapshot of a season, not a verdict on character.', b:[
 ['boxes', [['The home you grew up in','Full felt normal, nobody taught a system, or strict tidiness made mess feel like freedom.','y','First step: one simple system for what piles up most.'],
  ['How your brain starts tasks','Trouble starting tasks, common with ADHD, anxiety or depression.','b','First step: five minutes on one surface, with a timer.'],
  ['A heavy season of life','A demanding job, a new baby, a sick parent.','p','First step: drop the shame and pick the one surface you see most.']]],
 ['p','If starting tasks is hard everywhere, or throwing things out causes intense distress, a doctor or therapist can help.','k']]},
});
Object.assign(window.LBM, {
'life-T01-two-clocks.webp': {s:'Time judged while living it and time judged looking back can disagree.', b:[
 ['pairs', ['While living it','Looking back'], ['b','g'], [
  ['An ordinary work week drags','It shrinks to almost nothing'],
  ['A week somewhere new flies by','It feels like a month'],
  ['A watched hour of waiting crawls','It vanishes: nothing was kept'],
  ['Dinner with your mind elsewhere passes','Barely saved; you were not really there']]]]},
'life-T01-cold-water.webp': {s:'Kahneman et al. (1993): one hand in 14 °C water; the extra 30 seconds were about 1 °C warmer. Which trial would you repeat?', b:[
 ['bars', {max:100, i:[['Short trial: 60 s',31,'k','31% chose to repeat'],['Long trial: 60 s + 30 s a bit warmer',69,'b','69% chose to repeat']]}],
 ['p','About 69% chose more total pain because it ended better: the remembering self weighs the peak and the end, not the length.','b']],
 n:'Percentages approximate.'},
'life-T02-swap-test.webp': {s:'People treat moral traits as the most essential part of who someone is (Strohminger & Nichols).', b:[
 ['cols', [{h:'Survives the swap: free to change', c:'k', i:['Your music taste','Your job or career','Your city','Your style','A favorite memory']},
  {h:'Fails the swap: your core', c:'g', s:'Holds in every room', i:['Honesty','Kindness','Loyalty to the people you love','Fairness']}]],
 ['p','Ask of each trait: if a pill changed this, would I still be me? Volume can change from room to room; the core holds everywhere. Your own lists will differ.','g']]},
'life-T02-buried-traits.webp': {s:'What didn\'t fit your self-image leaks out untrained until you give it a role.', b:[
 ['table', {h:['','When it leaks','Its job, once named'], r:[['The right to be displeased','Laughing at the dig, replaying it for days','Tells you a line was crossed; you choose the words'],['The right to come first','Yes to every "quick favor," then quiet bitterness','Protects the hours where your real work happens'],['The wish to be above (envy)','Blurry goals so nobody sees you want to win','A compass pointing at what you want'],['The right to disappoint','Years in the dead project to avoid one hard talk','Ends what is finished, kindly and plainly']]}],
 ['p','Aim for the middle of the curve: too little assertiveness limits what you get done as much as too much harms relationships (Ames & Flynn, 2007).','g']]},
'life-T02-family-mobile.webp': {s:'A strained family can face the strain or put it somewhere. Bending one member keeps the rest balanced, like a hanging mobile.', b:[
 ['boxes', [['Hidden strain nobody names','It has to go somewhere.','r']]],
 ['boxes', [['Parent','hangs straight','k'],['Parent','hangs straight','k'],['Sibling','hangs straight','k'],['Sibling','hangs straight','k'],['The black sheep','bent to carry the strain','r']]],
 ['p','The "problem" child expresses the family\'s hidden problems rather than causing them. Blaming one person lowers everyone else\'s anxiety, so the role keeps getting handed to the same child (Bowen).','b']]},
'life-T03-three-meanings.webp': {s:'Each part of meaning can be missing on its own, and each has its own fix.', b:[
 ['table', {h:['','The question','When it\'s missing','What helps'], r:[['Coherence','Does my life make sense?','Your history sounds like a list of accidents.','Write out the last two years and look for what repeats.'],['Purpose','Where am I going?','Busy and competent, but none of it points anywhere.','Develop one interest on purpose; shape the work you have.'],['Significance','Does my existence matter?','"Anyone could do this. They\'d replace me by Thursday."','Improve one specific person\'s situation this week.']]}],
 ['p','Most people who feel lost are missing one part, not all three (drawing on Martela and Steger).','g']]},
'life-T03-supervisor.webp': {s:'Pleasure turns into a job when a quiet supervisor grades every good moment.', b:[
 ['pairs', ['The trap','The way out'], ['r','g'], [
  ['The check-in: "Is this it? Shouldn\'t I feel more?"','Grade it tomorrow: return to one detail you can taste, hear or see'],
  ['The big night: planned for months, it has to be amazing','Plan the day, leave the feeling alone: book it, then drop the forecast'],
  ['The party of one: every good time built around how you feel','Bring someone into it: shared experiences are amplified']]]]},
'life-T04-open-menu.webp': {s:'FOMO grades your real evening against imaginary ones. Three illusions keep the menu open; three small acts close it.', b:[
 ['pairs', ['What keeps the menu open','What closes it'], ['r','g'], [
  ['The everyone: a few stories become "everyone is out except me"','Shrink "everyone" back to names, then picture the friends at home'],
  ['The maybe: every plan kept open, every other chat checked','Decide by a set time and send "can\'t make it, have fun"'],
  ['The borrowed hour: FOMO peaks during things you didn\'t choose','Make every no point at a specific yes']]]]},
});
Object.assign(window.LBM, {
'life-T04-solitude-skill.webp': {s:'The capacity to be alone grows with practice, and it changes how you connect.', b:[
 ['flow', [['Honor the need','Too little time alone causes real distress. Schedule it like any other need.','p'],
  ['Practice the quiet','Sit with your thoughts and the silence without reaching for noise. The urge passes.','b'],
  ['Choose people on purpose','Comfortable alone, you connect by choice, not to escape the silence.','g']], 0],
 ['p','Healthy solitude feeds you, and it sits alongside a few strong connections.','g']]},
'life-T04-process-or-avoid.webp': {s:'The same repeat can regulate you or trap you.', b:[
 ['pairs', ['Regulation','Rumination'], ['g','r'], [
  ['Feels like coming home','Feels like circling the drain'],
  ['You finish more settled and clear','You replay because stopping feels unbearable'],
  ['Helps you process something','Helps you avoid processing something'],
  ['A ritual you chose, a feeling you named','Automatic, with no sense of what you need']]]]},
'life-T04-three-ghosts.webp': {s:'Privacy is choosing who gets access. Each kind of "ghost" pays a different cost.', b:[
 ['boxes', [['The gatekeeper','Cost: negotiating every group photo.','b','Fix: say your rule once, warmly: "Post anything, just don\'t tag me."'],
  ['The reader','Cost: care that never arrives.','p','Fix: share with names. Two sentences to someone with good news.'],
  ['The stranger in the frame','Cost: missing from your own history.','o','Fix: let the camera keep you, even in a private album.']]],
 ['p','Test: how many people have a real photo of you from this year? If the answer is zero, privacy has slid into disappearance.','r']]},
'life-T05-dependency-trap.webp': {s:'Lebowitz and Omer: a loop that runs on love.', b:[
 ['flow', [['A hard task appears','A job application, a bill, a phone call.','k'],
  ['Anxiety spikes','Avoiding it feels urgent.','o'],
  ['Parents step in','Worry and guilt rise, so they rescue.','p'],
  ['Everyone feels relief','Both learn rescuing works. No new skill gets built.','r']], 'and the next hard task starts it again', 'r'],
 ['boxes', [['Four steps out','Stop the rescue, not the love · shrink the step below the fear · borrow structure before motivation · let the discomfort finish','g']]]]},
'life-T05-small-moments.webp': {s:'Deep tiredness builds slowly and lifts slowly, usually through connection and support.', b:[
 ['flow', [['Tell one person','One honest sentence about how you have really been.','b'],
  ['Get support','A doctor or therapist. Burnout and low mood are common and treatable.','p'],
  ['Rest that restores','Let one obligation go to make room for real recovery.','t'],
  ['Notice small moments','A song, a laugh, a real conversation: proof the connection is still there.','g']], 0]],
 n:'If tiredness includes thoughts of not wanting to be alive, call or text 988 in the US, or contact local emergency services or a crisis line.'},
'life-T06-home-ground.webp': {s:'The same person can be at ease at home and drained in a crowd.', b:[
 ['pairs', ['At home','In a crowded public space'], ['g','r'], [
  ['The button: you control the noise, light, company and exit','Someone else set the volume, the lights and the end time'],
  ['The home game: you do better on your own ground','Away ground, where people form their impressions of you'],
  ['A familiar room restores you','Unpredictable movement and noise to process, especially if you are sensitive']]]]},
'life-T06-foundation-wall.webp': {s:'What makes self-sufficiency a strength, and what keeps it healthy.', b:[
 ['cols', [{h:'Strengths', c:'b', i:['The scenic route: a pause before answering is often thinking (memory, planning, consequences)','The internal compass: the first question is "Did I meet my standard?", not "Who can I tell?"','Solitude as work: processing the week, connecting ideas, preparing for what is coming']},
  {h:'Habits that keep it connected', c:'g', i:['Let a few people in: one or two people with access to your inner world','Ask for help when it matters: independence is a foundation; refusing all help turns it into a wall','Name your pause: "Let me think about that" keeps silence from being misread']}]]]},
'life-T06-birthday.webp': {s:'Why some people treat their birthday like a normal day, and how to shape one that fits.', b:[
 ['pairs', ['The reason','A day that fits'], ['k','b'], [
  ['The stage: producing joy on demand while everyone watches','Tell someone the kind of day you would actually enjoy'],
  ['Lowered expectations, learned to protect your peace','Let yourself want one thing, and ask for it'],
  ['The mirror: milestones prompt taking stock','A kind look back: what went well, one hope for next year'],
  ['Hollow notifications: obligation registers as noise','Reply properly to the messages that felt chosen']]]]}
});
Object.assign(window.LBM, {
'life-T06-news-diet.webp': {s:'Whatever amount of news you choose, the difference is who does the choosing.', b:[
 ['pairs', ['Automatic','Deliberate'], ['k','g'], [
  ['Alerts decide when you check','You choose a time to check'],
  ['Whatever the feed serves','Sources you picked on purpose'],
  ['Amount set by how much there is','Amount set by your values, a lot or a little'],
  ['The fast alarm runs unnoticed','You notice and name your body\'s reaction'],
  ['Care stays on the screen','Care goes into something you can influence']]]]},
'life-T07-thermostat.webp': {s:'Nostalgia switches on when something drops, restores it, and works best with a return trip.', b:[
 ['flow', [['Something drops','Feeling lonely, unmoored, or like life lacks meaning.','r'],
  ['Nostalgia switches on','Memory and reward networks fire together.','p'],
  ['A warm memory','Usually people, usually from ages 10 to 30.','y'],
  ['Restored, then back','More connected and hopeful; return to the present and act.','g']], 'ready for the next dip', 'b'],
 ['p','Visit, warm up, come back. Five jobs: connection, continuity, meaning, comfort and fuel. It becomes a problem only when the past turns into a place you live.','b']]},
'life-T07-settling-loop.webp': {s:'Settling usually starts as a frightened, reasonable decision.', b:[
 ['flow', [['Four fears','The clock, guilt, sunk cost, "real love isn\'t for me."','o'],
  ['The decision','Saying yes to someone good, out of fear of being alone.','k'],
  ['Relief, then performance','"We\'re so lucky" outside; flatness inside.','y'],
  ['The drift','Conversations shrink to logistics, like a tide going out.','b'],
  ['The loop','"Stay or go?" The math says stay; the question keeps returning.','r'],
  ['Two honest paths','Leave, with relief and sorrow; or stay and build companionate love with real effort.','g']], 0]],
 n:'Neither path means failure. A therapist can help you choose. If there is abuse or danger, safety comes first (US: 1-800-799-7233).'},
'life-T08-crown-or-cage.webp': {s:'The traits of growing up too fast can protect you or wall you off.', b:[
 ['pairs', ['The crown','The cage'], ['g','r'], [
  ['The radar reads a room and keeps you prepared','The radar never switches off, even in safe rooms'],
  ['Emotional fluency lets people feel seen by you','Feeling everything at full volume, alone'],
  ['Strategy keeps you from being used','Every kindness gets checked for its price'],
  ['Calm in a crisis makes you the steady one','The steady one never gets asked how they are'],
  ['A sovereign self owns its life','"I don\'t need anyone" keeps help out']]]]},
'life-T08-old-software.webp': {s:'Ten quiet habits of a childhood that went unnoticed, and a small update for each.', b:[
 ['pairs', ['The old habit','A small update'], ['k','b'], [
  ['Apologizing for everything','Save "sorry" for your real mistakes'],
  ['No favorite anything','Discover preferences on your terms'],
  ['Very good at being alone','Keep it, and add connection'],
  ['Guilt when resting','Treat rest as part of building'],
  ['The family historian','Turn some attention toward yourself'],
  ['Deflecting compliments','Let one land with "thank you"'],
  ['Assuming you\'re the problem','Ask: "Me, or my old software?"'],
  ['Surprised by follow-through','Let reliable people update you'],
  ['Over-explaining','"I can\'t make it" is enough'],
  ['Not knowing how you feel','Ask two small questions each day']]],
 ['p','Each habit was a smart adaptation for a child who was paying attention. Keep what serves you; gently retire what doesn\'t.','g']]},
'life-T09-garden-gate.webp': {s:'Solitude as a place you tend, and how to keep it a sanctuary.', b:[
 ['h','Inside the garden: five words for a full solitude'],
 ['table', {h:['Word','Meaning'], r:[['Ma','The space between things'],['Wabi','Beauty in plain, quiet things'],['Kodawari','Devotion to a craft; flow'],['Yugen','Depth beneath the surface'],['Seijaku','Stillness as energy']]}],
 ['boxes', [['The wall: the paradox','Peace looks like sadness from outside, and declined invitations slowly stop coming. The wall that protects the garden can seal it.','r']]],
 ['h','The gate: three practices'],
 ['boxes', [['Ritual, not escape','Give alone time a shape: same place, same time, chosen.','g'],
  ['Take it outside','Shinrin-yoku: slow walks among trees, no phone.','g'],
  ['Ichigo ichie','One time, one meeting: when you open the gate, open it fully.','g']]]]},
'life-T09-social-budget.webp': {s:'Spend social energy where it refills you, and check honestly.', b:[
 ['cols', [{h:'Refills me: keep', c:'g', i:['The real conversation: the friend you can call at midnight','The small, chosen group: a book club, a standing walk']},
  {h:'Neutral: optional', c:'y', i:['Pleasant but forgettable: fine once in a while','Obligations with history: shrink before you drop']},
  {h:'Drains me: drop or shrink', c:'r', i:['The performance: small talk that stays small','The yes you didn\'t mean: plans made because no felt harder']}]],
 ['h','The honest check'],
 ['boxes', [['Chosen home','Engaged, creating, enjoying; walking toward something; a few real connections.','g'],
  ['Something more','Numbness, running from something, or vanished connection: talk to a doctor or counselor.','r']]]]},
'life-T09-walk.webp': {s:'What a solo walk does: a simple way to regulate yourself.', b:[
 ['flow', [['Step away','Stop focusing on the task; leave the screen behind.','k'],
  ['The backstage crew','The default mode network links ideas and tidies the day.','p'],
  ['Rhythm','The steady left-right beat settles an alert nervous system.','b'],
  ['Soft fascination','Green spaces hold attention gently and restore it.','g'],
  ['No one to manage','Alone, you notice what you actually think and feel.','t'],
  ['Clarity and calm','Answers often arrive around minute 12.','y']], 0]],
 n:'In one Stanford study, walking boosted creative thinking by about 60% compared with sitting (Oppezzo & Schwartz, 2014).'}
});
Object.assign(window.LBM, {
'life-T10-push-pull.webp': {s:'Some people want to choose what reaches them, not be fed by a feed.', b:[
 ['pairs', ['Push','Pull'], ['r','g'], [
  ['Content floods toward you, asked for or not','You search for a topic and choose what enters your mind'],
  ['Endless feeds, autoplay, notifications','Libraries, search, chosen newsletters and channels'],
  ['The algorithm decides what is interesting today','You decide what is worth your attention'],
  ['Feels like being fed','Feels like building']]]]},
'life-T10-watch-or-do.webp': {s:'Fans and non-fans meet the same human needs in different places. Neither is the wrong one.', b:[
 ['pairs', ['Watching','Doing'], ['b','g'], [
  ['Story: celebrity rises and falls, the last-minute comeback','Story: novels, history, documentaries'],
  ['Connection: parasocial bonds, a crowd of fellow fans','Connection: people who know you exist'],
  ['Excitement: an uncertain outcome you can\'t control','Excitement: a project that depends on you'],
  ['Meaning: watching excellence and drama unfold','Meaning: building, making, experiencing firsthand']]]]},
'life-T10-height-alarm.webp': {s:'The eyes and the inner ear disagree, and the brain resolves the conflict with fear.', b:[
 ['flow', [['Eyes see a drop','Vision reports a long way down.','b'],
  ['Inner ear feels still','The vestibular system senses no movement.','p'],
  ['Brain sounds the alarm','The conflict is resolved by assuming danger.','r']], 0],
 ['h','Three ways to turn the alarm down'],
 ['boxes', [['Small, controlled steps','A sturdy chair, then a balcony, then higher. Each safe experience builds a new library.','g'],
  ['Eyes on stable points','Look at the horizon or something far and steady, not the drop.','g'],
  ['Slow exhale','Deep inhale, long exhale. It turns the volume down.','g']]]],
 n:'The "urge" some people feel near an edge is usually the step-back reflex misread. Thoughts of ending your life are different: in the US, call or text 988.'},
'life-T11-shaped-by-times.webp': {s:'Each generation adapts to the conditions of its youth. Tendencies, not types.', b:[
 ['boxes', [['Greatest (1901–1927)','Depression and World War II.','k','Adaptation: keep functioning; push feelings down.'],
  ['Silent (1928–1945)','Hunger, the Dust Bowl, the McCarthy era.','b','Adaptation: stay quiet, hold things together.'],
  ['Boomers (1946–1964)','Postwar optimism, nuclear drills, Vietnam.','y','Adaptation: reinvent and pivot.'],
  ['Gen X (1965–1980)','Latchkey childhoods, layoffs, divorce.','o','Adaptation: self-reliance, pattern recognition.'],
  ['Millennials (1981–1996)','High expectations, then the 2008 crash.','p','Adaptation: questioning how work and life are set up.'],
  ['Gen Z (1997–2012)','An online childhood, lockdown drills, a pandemic.','t','Adaptation: social awareness, low patience for performance.'],
  ['Alpha (2013–)','Tablets, algorithms, AI.','g','Adaptation: still unfolding.']]],
 ['p','Everyone: ask what someone\'s formative years taught them before judging their habits.','b']],
 n:'Individuals within any generation differ far more than generations differ on average.'},
'life-T11-before-after.webp': {s:'Growing up analog and coming of age online taught two different sets of skills.', b:[
 ['pairs', ['The analog childhood taught','Coming of age online taught'], ['y','b'], [
  ['Self-reliance: handling things when nobody was home','Comfort with new technology and new tools'],
  ['Boredom is survivable','Identity is something you construct'],
  ['Plans mean showing up','An alert eye for fake authenticity'],
  ['Mistakes can stay private','Staying connected across distance']]]]},
'life-T11-scarcity-tunnel.webp': {s:'Scarcity narrows attention and taxes thinking, which keeps the pressure on.', b:[
 ['flow', [['Scarcity','Too little money for the next few weeks.','r'],
  ['Tunneling','Attention locks onto the next threat.','o'],
  ['Bandwidth tax','Background worry leaves less room for thinking.','p'],
  ['Short-term choices','Today outweighs the future; small surprises become crises.','k']], 'which feeds the scarcity: the loop', 'r'],
 ['boxes', [['Loosen it','Make money decisions in calm, scheduled check-ins · automate bills · build a tiny buffer · swap shame for plain observation ("I\'m in the tunnel")','g']]]],
 n:'General habits, not personal financial advice.'},
'life-T11-capable-parent.webp': {s:'The capable single parent looks steady; underneath, a nervous system that learned it was the only one.', b:[
 ['pairs', ['What others see','What\'s running inside'], ['k','b'], [
  ['Organized, three steps ahead','A prediction machine built because safety wasn\'t guaranteed'],
  ['Always fine','Rest that feels risky; a mind writing tomorrow\'s list'],
  ['Self-sufficient','No one to share the ordinary moments with (lost co-regulation)'],
  ['Doesn\'t need anything','Unnamed grief for the version of parenting they imagined'],
  ['Rarely checked on','A struggle that grows more invisible the more capable they seem']]]]}
});
Object.assign(window.LBM, {
'mind-T01-retrieval.webp': {s:'Recall of Swahili-English word pairs a week later (Karpicke & Roediger, 2008).', b:[
 ['bars', {max:100, i:[['Kept testing themselves after first recall',80,'g','80%'],['Kept restudying instead',35,'r','35%']]}],
 ['p','Studying again after the first correct recall added almost nothing. Students\' predictions of their own recall had no relation to how they actually did.','g']],
 n:'Approximate figures: percent recalled a week later.'},
'mind-T01-breadth.webp': {s:'Same list of interests, different results. Three principles mark the difference.', b:[
 ['pairs', ['The collector','The polymath'], ['r','g'], [
  ['Starts many things; leaves when the beginner\'s thrill fades','Stays in each field until something real exists: a project, a performance, a piece'],
  ['Keeps interests in separate boxes','Asks "where else does this apply?" and moves ideas across on purpose'],
  ['Spreads five pursuits across every week','Gives one interest a season of focus while the others rest'],
  ['Compares themselves with a specialist in each field and loses','Competes on the combination, where few others stand'],
  ['Hopes ideas will transfer by themselves','Knows far transfer is rare unless you go looking for it']]]]},
'mind-T02-web-tree-string.webp': {s:'Steven Pinker\'s picture of why clear speaking is hard.', b:[
 ['flow', [['The web','How ideas live in your head: every thought linked to several others, all present at once.','p'],
  ['The tree','The structure you build before speaking: one main point (trunk), a few supports (branches), details last.','g'],
  ['The string','What leaves your mouth: one word after another, in a single line the listener can follow.','b']]],
 ['p','All three moves build the tree first: say the point first, count your points out loud, and practice explaining when nothing is at stake.','g']]},
'mind-T02-half-split.webp': {s:'The half-split method: instead of guessing at a favorite suspect, test halfway along the chain. Example: a lamp won\'t turn on.', b:[
 ['flow', [['Power to the house','','g'],['Outlet','','g'],['Plug and cord','',''],['Switch',''],['Bulb socket',''],['Bulb','']], 0, 'k'],
 ['p','Test here, in the middle: plug a lamp you know works into the same outlet.','r'],
 ['boxes', [['It lights','The house power and the outlet are fine. The fault is in the first lamp\'s cord, switch, socket or bulb.','g'],['It doesn\'t light','The first lamp is cleared. The fault is in the outlet or the house wiring.','r']]]],
 n:'Each good test rules out about half of what\'s left. Ten such tests can narrow about a thousand possibilities to one. Technicians have been trained this way since at least the 1950s.'},
'mind-T02-signal-echo.webp': {s:'A habit for a nervous system tuned by hard years.', b:[
 ['flow', [['The alarm fires','Tension, a sense that something is wrong, the urge to scan or prepare.','r'],['Ask one question','"Is this happening now, or does it just sound like something that happened before?"','b']]],
 ['boxes', [['Happening now','Trust it and act. Your radar is often right.','g'],['An echo','Name it ("this is the old alarm") and set it down. It is information, not an order.','p']]],
 ['p','If the alarm never switches off, that is a reason to talk to a professional.','k']],
 n:'Telling present danger from past memory is a core step in trauma therapy.'},
'mind-T03-tools.webp': {s:'Lehman, Lempert & Nisbett (1988): reasoning about everyday problems, early versus later in graduate school.', b:[
 ['boxes', [['Psychology','Large gains in statistical and method reasoning about everyday life.','g'],['Medicine','Gains in statistical reasoning and some if-then logic.','g'],['Law','Gains in conditional (if-then) logic.','b'],['Chemistry','No gains in either, despite being among the hardest programs.','r']]],
 ['p','Difficulty alone did nothing. What changed people was a specific reasoning tool used again and again.','g']]},
'mind-T03-analogy.webp': {s:'Gick & Holyoak (1980): the radiation problem, solved after different preparation.', b:[
 ['bars', {max:100, u:'% solved', i:[['No story',10,'k'],['Read a similar story first',30,'y'],['Story plus a hint to use it',75,'g']]}],
 ['p','People rarely notice a useful analogy on their own; a prompt changes everything. So ask on purpose: who has already solved this shape of problem?','g']],
 n:'Approximate percentages.'},
'mind-T03-costs-sorted.webp': {s:'Each cost is the shadow of a real strength.', b:[
 ['pairs', ['The cost','The strength it shadows'], ['r','g'], [
  ['Boredom that hurts','Hunger for depth'],['The curse of knowledge','Deep expertise'],['Simple answers feel suspicious','Pattern-seeking'],['Worry in high definition','Vivid imagination'],['Doubt that grows with knowledge','Honesty about limits'],['The late first failure','Early ease'],['Solving feelings instead of feeling them','Analytical power'],['No permission for an average day','High standards'],['The inefficiency itch','Seeing better ways'],['Depth hunger','Wanting real connection']]],
 ['p','Each habit can be worked on: explain from the listener\'s side, notice when analysis becomes rumination, allow ordinary days.','g']]},
'mind-T04-solve-or-circle.webp': {s:'A loop feels like progress. One question tells you whether it is.', b:[
 ['flow', [['A thought returns','The meeting, the text, the decision you already went over.','k'],['Ask: anything new?','Has any new fact or angle appeared since the last time you thought this?','b']]],
 ['boxes', [['Yes: take one step','Do the one next action the new information suggests.','g'],['No: close the loop','Write the next step on paper and set the thought down until then.','p']]],
 ['p','At bedtime, write every open loop with a next step beside it. For small decisions, pick the first option that meets your needs.','b']]},
'mind-T04-six-aversions.webp': {s:'Each aversion points to how a brain is tuned, and to one change in your surroundings.', b:[
 ['table', {h:['','Signal','Try'], r:[['1. Small talk','A mind that runs on substance','One real question per conversation'],['2. Being watched while you work','Complex work needs full focus','Protected blocks for hard tasks'],['3. Background noise','An open sensory filter','Headphones, a quiet room, early hours'],['4. Being told what to do','A loud autonomy alarm','Judge the advice, not the tone'],['5. Mindless, repetitive tasks','A high need for thinking','Batch them or pair them with something engaging'],['6. Phone calls','Reliance on faces and timing','An agenda first, or video']]}]]},
'mind-T04-four-reasons.webp': {s:'Four reasons bright people isolate. Each hands the next one its weapon.', b:[
 ['flow', [['The translation tax','Social time is labor. People cost energy; solitude returns it.','y'],['The disappointment archive','Small moments of not being met add up to "don\'t bother."','o'],['The relief trap','Declining brings relief, which rewards avoidance and makes re-entry harder.','r'],['The identity fortress','The wound becomes a trophy: "no one is on my level."','r']]],
 ['p','The way back in: one uncompressed thought to someone who enjoys depth, and one place where your language is spoken.','g']]},
'mind-T05-lightning-rod.webp': {s:'You can\'t control the dice, but you can change how often you roll, how much you notice, and how many misses you survive.', b:[
 ['table', {h:['','What it costs you','The principle'], r:[['The tunnel','Stress narrows attention, so you only see what you\'re searching for.','Loosen your grip: note one unexpected thing each day.'],['The small world','Your closest people know what you already know.','Feed the edges: message one loose contact a week and say what you want.'],['The one ticket','One rejection becomes a verdict, and you stop trying.','Ground the strike: small, frequent attempts; go again after a near miss.']]}],
 ['p','Like a lightning rod, you can\'t summon the strike. You can stand a little higher, offer an easy path, and be grounded enough to survive it.','g']]},
});
Object.assign(window.LBM, {
'mind-T05-gauge.webp': {s:'A gauge can\'t inspect itself, so check it with habits that come from outside.', b:[
 ['cols', [{h:'Signs the gauge is stuck on full', c:'r', i:['An answer for everything: never "I\'m not sure."','Familiarity taken for understanding: one documentary, then lecturing.','The first answer is final: no two-second check.','Closing down when expert: "I already know."','Feedback bounces off: every failure has an outside culprit.']}]],
 ['h','Three outside checks'],
 ['boxes', [['The explanation test','Explain it step by step, as if to a 12-year-old. Where it stalls is the gap.','g'],['"I don\'t know" as a strength','Say it when it\'s true, then go find out.','g'],['What would change my mind?','If the honest answer is "nothing," it has become an identity, not a belief.','g']]],
 ['p','Strong opinions, held loosely, updated without drama: that\'s calibration.','g']]},
'mind-T05-three-lives.webp': {s:'Oishi & Westgate: happy, meaningful and psychologically rich are separate dimensions of a good life.', b:[
 ['table', {h:['','Built from','Feels like / predicted by','Cost'], r:[['Happy','Comfort, pleasure and satisfaction.','Ease and contentment.','Can mean fewer surprises and less change.'],['Meaningful','Purpose, contribution and belonging to something bigger.','Your life matters.','Duty can crowd out variety.'],['Psychologically rich','Varied, perspective-shifting experiences.','Predicted by openness to experience.','Discomfort, uncertainty, shallower roots.']]}],
 ['p','Rich isn\'t better, just different. The test of real richness is what you bring back from each detour.','g']]},
'mind-T06-multiplier.webp': {s:'A sharp mind amplifies whatever it is applied to.', b:[
 ['pairs', ['Ability × no steady effort','Ability × steady effort'], ['k','g'], [
  ['Engages only with what\'s fascinating right now','Picks one thing worth full effort and stays with it'],
  ['Drops tasks once they are solved in the head','Pushes through the boring middle on purpose'],
  ['Waits for perfect, so never starts','Ships "good enough," then improves it'],
  ['Result: potential that never shows up','Result: efficiency that becomes real output']]]]},
'mind-T06-ten-habits.webp': {s:'Ten habits, grouped by what they do. Each is easy to misread from the outside.', b:[
 ['cols', [{h:'Taking in', c:'b', s:'Often misread as: oversensitive, hesitant', i:['Noticing small details','Reflecting on conversations','Thinking before answering']},
  {h:'Making sense', c:'p', s:'Often misread as: difficult, picky', i:['Asking why','Appreciating clarity','Understanding other points of view']},
  {h:'Connecting', c:'g', s:'Often misread as: unfocused, distracted', i:['Getting lost in thought','Learning random things','Connecting ideas','Reflecting on life']}]],
 ['p','Use them on purpose: reflect with a question, say your pause out loud, and share the connections you notice.','g']]},
'mind-T06-energy.webp': {s:'Deep engagement spends energy; quiet restores it. In the middle: plan your recovery.', b:[
 ['flow', [['Deep engagement','Watching, listening, thinking before speaking.','b'],['Drained','Even good time with people uses up the battery.','r'],['Quiet recovery','Planned alone time: reading, a walk, a project.','p'],['Recharged','Ready to connect deeply again.','g']], 'and the cycle starts again', 'b']]},
'mind-T06-names.webp': {s:'Faces and names travel different routes in the brain.', b:[
 ['pairs', ['Faces','Names'], ['g','b'], [
  ['Fast, automatic route, with a brain region built for faces','Slower route from vision to language areas'],
  ['Connect to everything you know about the person','Connect to nothing: "Baker" the name has no neighbors'],
  ['Recognized even when you\'re busy or nervous','Lost at introductions, while you\'re preparing what to say'],
  ['No fix needed','Fix: say it back, use it twice, and give it a vivid "neighbor"']]]]},
'mind-T07-name-hook.webp': {s:'A name is almost pure surface. Give it meaning and a well-used road, and it stays.', b:[
 ['flow', [['Hear the name','"Hi, I\'m Daniel." Your mind is busy reading him.','k'],['Attach a hook','Link it to meaning: "Daniel, who builds things."','b'],['Say it early','Use it aloud in the first minute and once before you part.','b'],['Name remembered','If it slips, use a repair line and ask again.','g']]]],
 n:'Levels of processing (Craik & Lockhart, 1972): information processed for meaning lasts; surface information fades.'},
'mind-T07-handshake.webp': {s:'You don\'t have to fake interest to get through small talk.', b:[
 ['flow', [['Handshake','About 90 seconds of real warmth: a smile, one easy question, full presence.','y'],['Steer','Move from the topic to the person: "What got you into this team in the first place?"','b'],['Budget','Spend your full presence where depth is welcome. Leave early without apology.','g']]]],
 n:'Gossip and sports talk are often social grooming (Dunbar): people are trading closeness, not information.'},
'mind-T07-microscope.webp': {s:'You can see everything; you don\'t have to examine everything.', b:[
 ['boxes', [['Low zoom: file it','A small inconsistency in a friend\'s story; an odd phrase in an email.','k'],['Medium zoom: glance at it','A plan that might slip; a pattern worth watching for a week.','y'],['High zoom: examine it','A risk that could really hurt people; a decision you can\'t undo.','g']]],
 ['p','Awareness is a microscope with endless magnification. Choose the zoom, and save your energy for what truly matters.','b']]},
'mind-T07-detective-historian.webp': {s:'The same analytical mind, aimed two different ways in love.', b:[
 ['pairs', ['The detective','The historian'], ['k','g'], [
  ['Builds a case for or against the relationship','Stays curious about a person who is never finished'],
  ['Rushes to a verdict on every doubt','Writes doubts down and delays the verdict'],
  ['Explains feelings away with theories','Sits with a feeling before explaining it'],
  ['Bored once the puzzle feels solved','Keeps asking questions it doesn\'t know the answers to']]]]},
'mind-T07-bridges.webp': {s:'Go deep in a few places, then connect them.', b:[
 ['flow', [['Anchor 1','A field you go genuinely deep in','b'],['Anchor 2','A field you go genuinely deep in','g'],['Anchor 3','A field you go genuinely deep in','y']], 0, 'k'],
 ['p','The arrows are bridges you build on purpose. Bridges turn into roles:','k'],
 ['boxes', [['Translator','Converts ideas between groups that speak different professional languages.','b'],['Context reader','Sees the people, politics and fatigue a technical plan ignores.','g'],['Knowledge system','One searchable place where ideas from every interest get linked.','y']]]],
 n:'Breadth becomes valuable when it rests on two or three areas of real depth and the bridges between them are built on purpose.'},
});
Object.assign(window.LBM, {
'people-T01-six-laws.webp': {s:'Reis and Shaver: people feel close when they feel understood, validated and cared for. The six laws, sorted.', b:[
 ['boxes', [['Understood','Law 1: Ask the second question. A follow-up proves you were still listening after they finished (Huang et al., 2017).','b'],['Validated','Law 3: Say the specific thing (Zhao & Epley, 2021). Law 4: Handle their good news; ask for the story (Gable et al., 2004).','g'],['Cared for','Law 2: Warmth before credentials, judged first (Fiske). Law 5: Go first with one honest sentence (the beautiful mess effect).','r'],['Presence over time','Law 6: Show up again. Repeated, reliable presence builds liking on its own (Moreland & Beach, 1992).','p']]],
 ['p','Notice what is missing: nothing on the list is about how impressive you are.','g']]},
'people-T01-accuracy-chain.webp': {s:'Funder\'s Realistic Accuracy Model: break any link and the read fails.', b:[
 ['flow', [['Relevant','They do something that bears on the trait. A welcome smile says little about fairness; a gesture has many causes.','b'],['Available','It happens where you can see it. One scene shows one moment; look for if-then patterns.','b'],['Detected','You notice it. Listen to the voice; read the margins of people\'s spaces.','b'],['Used well','You interpret it correctly. Faces mislead, and we blame character for what the situation caused.','g']]],
 ['p','The three misreads (faces, cheat sheets, single scenes) and three fixes (voice, margins, if-then) each sit at one of these links.','k']]},
'people-T01-signal-story.webp': {s:'The half of the instrument that was never installed is the part that checks.', b:[
 ['flow', [['Line one: the signal','What actually happened. "Her replies got shorter this month."','b'],['Line two: the story','What you think it means. "She\'s tired of me." Usually a guess.','y'],['Log it','One sentence and a date. Check it in three weeks: right, wrong, or never found out.','p'],['Ask small','"You\'ve seemed quieter lately. Is it me, or is something else going on?"','g']]],
 ['p','Over time the log shows what you read well (often when something is off) and what you read poorly (often why).','g']]},
'people-T02-portrait-cycle.webp': {s:'Four stages of romanticizing someone. In the middle sits the portrait you painted.', b:[
 ['flow', [['The gap','You know almost nothing, and the blank is unbearable.','k'],['The fill','The halo turns one strong signal into a whole person.','y'],['The audition','You check them against the draft and explain away misses.','o'],['Loyalty to the portrait','You defend the draft because it is also a verdict on you.','r']], 'and round again', 'b'],
 ['p','Way out: notice a small flaw, skip the excuse, and keep loving the real person. Explaining away serious problems predicts falling satisfaction (McNulty et al., 2008).','g']]},
'people-T02-pause-vs-wall.webp': {s:'Both start with silence. The difference is whether the other person knows you are coming back.', b:[
 ['pairs', ['Stonewalling','An announced pause'], ['r','g'], [
  ['Goes silent with no word about when it ends','One sentence first: "I need some time; I\'ll come back to this tonight."'],
  ['Partner reads rejection and pushes harder; the chase-and-withdraw loop tightens','Partner knows the conversation isn\'t over and can wait'],
  ['Feelings stay held in; habitual bottling up costs closeness','Calm down (Gottman suggests at least 20 minutes), then name the feeling'],
  ['Linked to lower satisfaction and, in Gottman\'s work, to breakups','Ends in words: the repair actually happens']]]]},
'people-T02-six-mixed.webp': {s:'Each gives you something real. The feeling an hour later is the clue.', b:[
 ['table', {h:['','Gives','Leaves'], r:[['The common-enemy friend','Instant closeness.','A closeness that only works when someone is on the outside.'],['The spiral partner','Endless patience with your problems.','Closer to them, further from okay.'],['The warm underminer','Loud support.','Hope and hesitation delivered together.'],['The permanent victim','The honor of understanding them.','A debt you can never finish paying.'],['The anchor','Love for who you were.','Shrinking back to a size you outgrew.'],['The quiet scorekeeper','Help with almost everything.','Your biggest wins landing quietly.']]}],
 ['p','Swim sideways: judge by the aftermath, bring each part of you to the right person, and name a pattern once, out loud.','g']]},
'people-T03-power-ratio.webp': {s:'Emerson (1962): power over you grows with how much you want what someone controls, and shrinks with every alternative you have.', b:[
 ['boxes', [['How much you want it','The more you need what they control, the more your attention and behavior bend toward them.','r'],['How many alternatives you have','Each other option lowers their hold. Building your alternative (your BATNA) is the lever you can almost always pull.','g']]],
 ['h','Four silent concessions, and the fix for each'],
 ['boxes', [['The pause you rush to fill','Fix: count three seconds and let them speak first.','b'],['The eyes that keep checking','Fix: look at people out of curiosity, not to check whether you are in trouble.','b'],['The smile you owe','Fix: smile when you mean it, so your approval carries information.','b'],['The voice that follows','Fix: match others to put them at ease, by choice, not by drift.','b']]]]},
'people-T03-four-illusions.webp': {s:'What feels like leadership from the inside, and what works.', b:[
 ['pairs', ['The illusion','The practice'], ['r','g'], [
  ['Volume: whoever talks most is leading','Speak last and speak less'],
  ['Promotion: the best performer will be the best manager','Treat leading as a separate skill to learn'],
  ['Confidence: feeling like a good leader means you are one','Say "I don\'t know" and "I got that wrong" out loud'],
  ['Control: a quiet team is a healthy team','Thank bad-news bearers before solving anything'],
  ['(All four)','Manage your own mood first; it spreads to the team']]]]},
'people-T03-tit-for-tat.webp': {s:'Axelrod\'s tournaments: tit for tat cooperates first, then copies the other side\'s last move.', b:[
 ['flow', [['Round 1: cooperate','Open generously. Never betray first.','g'],['They take advantage','Respond calmly and clearly: match their move.','r'],['They return to decency','So do you. Forgive quickly.','g'],['Over many rounds','Nice, firm, forgiving and clear: kind without being easy to use.','b']]],
 ['p','Make kindness an opening move, not a standing policy.','g']]},
});
Object.assign(window.LBM, {
'people-T04-pyramid.webp': {s:'Alison Wood Brooks: three floors of conversation. Only the base can run out.', b:[
 ['boxes', [['Top: deep talk, endless supply','What someone wants, fears, regrets or hopes for. "What has been taking up most of your head space lately?"','p'],['Middle: tailored talk, grows with every answer','Built from what this person just said. "What made you decide to move back?"','b'],['Base: small talk, about eight topics','Weather, traffic, work, the weekend. The entrance, not the room. "How was your weekend?"','k']]],
 ['p','Move up one floor earlier than feels safe. Ask about decisions, not facts: decisions come with a story, and stories contain more doors.','g']]},
'people-T04-third-reply.webp': {s:'Each disguise of disrespect is built to pull one of two replies. The calm third reply avoids both.', b:[
 ['table', {h:['','Fold','Fight','The third reply'], r:[['The joke: "Oh look, the CEO has joined us."','Laugh along','Snap back','"Traffic was brutal! What did I miss?"'],['The skip: talked over; your idea repeated by someone else','Go quiet','"Can I finish?" with an edge','"One second, I\'m almost done."'],['The small liberty: a favor asked as if yes is obvious','"No worries, it\'s fine."','A lecture','"Let me check and get back to you." Then your terms.']]}],
 ['p','For harassment, threats or abuse, the answer is documentation, support from people you trust and outside help, not a clever reply.','r']]},
'people-T04-three-exits.webp': {s:'Listeners don\'t need to be hypnotized; they need fewer reasons to leave.', b:[
 ['table', {h:['','What it sounds like','The move that closes it'], r:[['The runway','"So, a bit of background first..."','Open the gap: start with what\'s at stake.'],['The fog','"We need better alignment across teams."','Give them something to see: one person, place or moment per point.'],['The flat line','The key sentence in the same voice as all the rest.','Let your voice follow the meaning, and pause on purpose before the key word.']]}],
 ['p','Each exit protects the speaker: from seeming hasty, from being wrong, from caring too visibly. Closing them takes a little courage.','g']]},
'people-T05-liking-wanting.webp': {s:'They can move in opposite directions in the same person on the same night.', b:[
 ['pairs', ['Liking','Wanting'], ['k','b'], [
  ['An evaluation: the verdict someone reaches about you','A motivation: the pull toward you'],
  ['Earned by impressive, finished achievements','Grows from expansion: who they become with you'],
  ['Judged on a shared, universal scale','Unique to the two people; agreement fades as they get to know each other'],
  ['Boosted by agreeing and auditioning','Boosted by selective interest and attention that clearly wasn\'t automatic'],
  ['Produces approval: "You\'re such a catch"','Produces craving: the person they think about at midnight']]]]},
'people-T05-extinction.webp': {s:'Drawing on Bouton: when reaching out stops paying off, a new layer forms on top of the old learning instead of erasing it.', b:[
 ['boxes', [['The "stay still" layer','Built from many unrewarded attempts: not here, not now, not worth it. Reaching out goes quiet.','b'],['The wanting','Still fully intact underneath. Attraction still fires; the drive is untouched.','r']]],
 ['h','Three ways the reaching returns'],
 ['boxes', [['Spontaneous recovery','With time.','g'],['Renewal','A new setting.','g'],['Reinstatement','One unexpected warm contact.','g']]],
 ['p','None of the three routes depends on forcing yourself. They change the conditions the "stay still" layer was learned in.','g']]},
'people-T06-dark-core.webp': {s:'Three traits, one shared core, and how to make yourself a less useful target.', b:[
 ['boxes', [['Narcissism','Hunger for admiration; belief in your own superiority.','k'],['Machiavellianism','A cold, strategic view of people as tools.','k'],['Psychopathy','Impulsivity and thrill-seeking with little empathy or fear.','k']]],
 ['flow', [['The dark core','Maximizing your own benefit while accepting harm to others, plus beliefs that justify it automatically.','r']]],
 ['h','Three protections'],
 ['boxes', [['Judge the pattern, not the apology','Count what repeats; keep a written record.','g'],['Stop feeding the machine','Stay warm and boring; share nothing that can be stored.','g'],['Leave without a negotiation','Reduce contact; don\'t explain or defend it.','g']]]],
 n:'Traits on a spectrum, not a diagnosis (Paulhus & Williams, 2002; Moshagen et al., 2018). Where there are threats or abuse, involve trusted people and outside help.'},
'people-T06-check-the-story.webp': {s:'Most real lies are found through evidence and other people, so check the story when it matters.', b:[
 ['flow', [['Default to truth','Most people are honest most of the time. Believing them is usually right.','g'],['Invite more story','"Walk me through it." Notice which details could be checked.','b'],['Hold what you know','Ask open questions before revealing any evidence, then compare.','b'],['Check the big bills','Save checking for high stakes or a clear mismatch.','y']]],
 ['p','Use these for things that matter: a broken promise, a serious betrayal, your safety. Not to trap people you love over small things.','k']]},
'people-T07-five-reasons.webp': {s:'Name the reason before you pull back, then give it what it actually needs.', b:[
 ['table', {h:['','What happens','It needs'], r:[['1. Attachment anxiety','Pulling back before they can leave.','Evidence that this person is consistent.'],['2. Overstimulation','Being present is work; distance is repair.','Rest, and timing visits for when you have energy.'],['3. Identity','Other people\'s moods become yours.','Time to find your own edges again.'],['4. Control','Distance is one thing you can manage.','Stability in other parts of life.'],['5. Grief','Closeness reminds you of what you lost.','Acknowledging the loss.']]}],
 ['p','The check: is this person someone who hurt you, or someone who only resembles them?','b']]},
'people-T07-access-levels.webp': {s:'A filter has levels. A wall has only two settings.', b:[
 ['flow', [['Inner circle','The few who passed. Maintain them on purpose: messages, visits, an open door.','g'],['Occasional','A coffee every couple of months instead of a weekly obligation.','b'],['Small talk only','Polite and friendly, nothing personal shared.','y'],['Cutoff','Reserved for people who truly earn it, after one honest line has been said.','r']]],
 ['p','Before moving anyone down a level, say one honest sentence about the pattern. If they adjust, you saved the relationship; if not, your decision rests on clear evidence.','g']]},
'people-T07-four-withdrawals.webp': {s:'The reason matters, because each one asks for something different.', b:[
 ['boxes', [['The boundary','Cutting off specific people who kept hurting you.','b','Needs: freedom from guilt.'],['The empty tank','Running out of energy for everyone.','y','Needs: rest before reconnecting.'],['The freeze','Closeness itself feels dangerous.','p','Needs: slow, safe evidence that connection can be okay.'],['The fog','Everything heavy and far away.','r','Needs: attention and support from a doctor or counselor.']]],
 ['p','The way back: open a crack (one small message), let relief and loss both be true, and leave one door unlocked. In a crisis in the US, call or text 988.','g']]},
});
Object.assign(window.LBM, {
'people-T08-four-switches.webp': {s:'Each switch lets a situation override your values. Each has a flip that puts you back in charge.', b:[
 ['pairs', ['The switch','The flip'], ['r','g'], [
  ['Anonymity: no one can see the real you, so your conscience stops watching','Refuse to disappear: would I do this if everyone I love could see my face?'],
  ['Passing off the blame: "Don\'t worry, it\'s on me."','Take it back: my hands are still my hands.'],
  ['Turning people into things: a face becomes a label','Look for the face: find the person under the label.'],
  ['The slow step: each small step makes the next feel normal','Guard the first step: say no while it is still small.']]]]},
'people-T08-old-rule.webp': {s:'A quiet online life can start with a childhood lesson about the cost of being seen.', b:[
 ['flow', [['The childhood lesson','"Watch me!" met with silence, or "we don\'t air our business." Being seen costs something.','y'],['The adult signs','A private camera roll, watching but never posting, milestone posts drafted three times.','b'],['What keeps it going','Loss aversion: a sting feels bigger than a like. The spotlight effect: we think far more people are watching.','r'],['The choice again','Ask: is this silence a choice, or an old rule? Either answer is fine, as long as it\'s yours.','g']]],
 ['p','Quiet in public often comes with openness in private: the people who earned trust get the whole version.','g']]},
'people-T08-four-strengths.webp': {s:'What hard experiences can build, and what they can cost.', b:[
 ['table', {h:['','Builds','Cost'], r:[['Steadiness','Less thrown by the next hard thing.','People stop checking on you.'],['Range','Holding it together, then letting yourself feel it.','Switching modes takes energy.'],['A pull toward others\' pain','Quick to help someone who is hurting.','Giving until you are empty.'],['Depth','A sharper sense of what matters.','Heaviness, if the dark is all you trust.']]}],
 ['h','Three ways to carry it'],
 ['boxes', [['Beside it, not inside it','Picture a memory set down in front of you, like a chapter to read.','g'],['Let thinking build something','Ask "What did this teach me? What do I need now?"','g'],['Let yourself be carried','Let one person be steady for you. Trauma-focused therapy can help.','g']]],
 ['p','If you have thoughts of hurting yourself or not wanting to live, reach out now: in the US, call or text 988.','r']]},
'people-T09-two-rulers.webp': {s:'Goals chosen for you drain motivation; goals you choose build well-being.', b:[
 ['pairs', ['Their ruler','Your ruler'], ['k','g'], [
  ['"What will make them proud?"','"What do I actually want?"'],
  ['Measured against an imaginary perfect child who never existed','Measured against your own definition of a good life'],
  ['Worth rises and falls with approval','Worth stays steady while goals change'],
  ['Impressive goals reached, flat inside','Self-chosen goals, higher well-being']]]]},
'people-T09-only-child.webp': {s:'The same upbringing can build both.', b:[
 ['pairs', ['Gifts','Costs'], ['g','y'], [
  ['A rich inner world: rehearsing, imagining, deciding alone','Self-sufficiency that becomes a wall against help'],
  ['Sharp observation from years of watching adults','A single spotlight: every family hope lands on you'],
  ['Comfort with long stretches of deep focus','No backup, so rest has to be earned'],
  ['An inner life not built by committee','Guilt for needing anything at all']]]]},
'people-T09-last-frame.webp': {s:'Others see the cut-off. The years before it, and the grief after, stay invisible.', b:[
 ['flow', [['Years of trying','Hoping, lowering the bar, rehearsing conversations in the car.','b'],['The cut-off','The only moment most people see, so they work backward to a label.','r'],['Ambiguous loss','Grief for people still alive, and for the family that should have existed.','p'],['A self forming','The role is gone; the body settles; the people who stay are chosen.','g']]],
 ['p','Decisions about contact are personal. A therapist can help you think them through, and safety comes first where there is abuse.','k']]},
'people-T09-smart-kid.webp': {s:'How the smart-kid label stalls people, and the way out.', b:[
 ['flow', [['Praised for being smart','Smart becomes who you are.','y'],['Effort feels like failure','If it\'s hard, maybe I\'m not smart.','o'],['Avoid or self-handicap','Excuses protect the label.','r'],['Skills never get built','A skill gap reads as a flaw in who you are.','r']], 'each lap makes the label feel truer and the gap wider', 'r'],
 ['p','The exit is practicing struggle on purpose: measure effort, and be bad at something new long enough to get good at it.','g']]},
'people-T10-yes-loop.webp': {s:'Why the habit of saying yes keeps getting stronger.', b:[
 ['flow', [['A request','"Can you cover my shift?"','k'],['The alarm','The brain reads a possible no as a social threat.','r'],['"Yes"','Said before you have decided.','y'],['Relief','The tension drops, which teaches the brain to say yes again.','o']], 'and the next request finds the loop stronger', 'r'],
 ['p','Two exits: the delay ("Let me check and get back to you") gives your thinking brain time, and a calm no with a period, practiced on small requests, teaches your nervous system that saying no is safe.','g']]},
});
Object.assign(window.LBM, {
'people-T10-sorry-buckets.webp': {s:'The apology audit sorts reflex apologies, then saves real ones for real harm.', b:[
 ['boxes', [['Preemptive','"Sorry, quick question..." Replace with: "Quick question:"','y'],['Reflex','Sorry for tension that isn\'t yours. Replace with a neutral word, or nothing.','y'],['Hedge','"Sorry, but I think..." Replace with: "I think..."','y'],['Real harm: the formula','Name what you did. Acknowledge the impact. Say what you\'ll change. Stop talking.','g']]],
 ['p','Sympathy ("I\'m sorry you\'re dealing with that") is not the sorry tax. The tax is apologizing for taking up space.','b']]},
'people-T10-armor-machine.webp': {s:'Five habits built to prevent rejection end up producing it.', b:[
 ['boxes', [['Silent tests',''],['Earning your place',''],['Reading rejection into neutral signals',''],['Leaving first',''],['Shrinking to stay easy to keep','']].map(x => [x[0], x[1], 'r'])],
 ['flow', [['A machine that produces rejection','Fewer invitations, shallower friendships, no one checking in: "See, I knew it."','r']]],
 ['h','The way out'],
 ['boxes', [['Signal, not verdict','"I\'m having the feeling that I\'m unwanted." Then check what happened.','g'],['Honest bids','Send the message instead of running a silent test.','g'],['The unperformed you','One true answer to "How are you?" One small favor asked.','g']]],
 ['p','Being liked is not the same as being known. If feeling unwanted is constant or heavy, talk to someone you trust or a therapist; in the US, call or text 988 in a crisis.','k']]},
'people-T11-moving-ruler.webp': {s:'We measure ourselves against the people closest to us (Festinger). Four ways jealousy tries to close the gap.', b:[
 ['table', {h:['','It sounds like','Instead'], r:[['1. Shrinking the win','"Must be nice."','Thank them once and share your wins with people who celebrate.'],['2. Rewriting the story','"You got lucky."','Say "it was hard for me" once. You can\'t argue someone out of a story that holds them together.'],['3. Going quiet','Slower replies, shorter calls.','Stop auditing yourself for something you didn\'t do.'],['4. Talking in other rooms','"They think they\'re better than us."','Keep living well; don\'t shrink to win them back.']]}],
 ['p','The one move that never works: making yourself smaller.','r']]},
'people-T11-seven-moves.webp': {s:'Your reaction is the prize. Each move removes a different kind of fuel.', b:[
 ['cols', [{h:'In the moment', c:'b', i:['1. Pause before you react: three seconds and a slow breath let the alarm fade.','2. Become boring on purpose: short, flat answers for people you can\'t avoid. Not for living with abuse.']},
  {h:'In the meaning', c:'y', i:['3. Translate the attack: "This person is in pain," not "I am worthless."','4. Refuse to catch the mood: ask "whose feeling is this?" Then reset with your body.']},
  {h:'In the relationship', c:'g', i:['5. Quit the rescue mission: offer help once or twice, then stop.','6. Act, don\'t give speeches: "I\'ll continue this when things are calm." Then leave.','7. Control the dose: shorter visits, group settings, slower replies.']}]],
 ['p','Threats, harassment or abuse call for documentation, people you trust and outside help, not a technique.','r']]},
'people-T11-driver-seat.webp': {s:'Schema therapy\'s household of modes (Jeffrey Young).', b:[
 ['boxes', [['In the driver\'s seat: the healthy adult','Calms the vulnerable child, sets limits on the angry and impulsive ones, keeps promises, owns mistakes.','g']]],
 ['h','In the back seat: the child modes'],
 ['boxes', [['Vulnerable child','Feels small and unlovable.','b'],['Angry child','Lashes out when frustrated.','r'],['Impulsive child','Wants relief right now.','o'],['Happy child','Wants to play. Worth keeping.','y']]],
 ['p','When the adult\'s seat is empty, the loudest child takes the wheel. Build the adult by widening the gap between feeling and reaction, naming the mode, and giving yourself the steady words you didn\'t get.','g']]},
'people-T11-old-new-rules.webp': {s:'What the "essential friend" pattern learned, and the small experiences that rewrite it.', b:[
 ['pairs', ['Old rule','New rule'], ['k','g'], [
  ['Earn your place by being useful','You\'re allowed to be known before you\'ve proven yourself'],
  ['Give everything right away','Leave room for people to move toward you'],
  ['Needing something is risky','Ask for one small thing you want'],
  ['Uncertainty feels like love','Check whether the pull is interest or an old map'],
  ['Make yourself impossible to leave','Take up more space']]]]},
'life-T01-solitude-isolation.webp': {s:'They can look identical from outside. Ask why you are alone, and how you come back.', b:[
 ['pairs', ['Isolation that drains','Solitude that feeds'], ['r','g'], [
  ['Chosen to avoid fear, judgment or effort','Chosen for what it gives: calm, ideas, rest'],
  ['Aches: connection you want is missing (loneliness)','Calms you: high-energy feelings settle'],
  ['You return more withdrawn, or not at all','You return more able to connect'],
  ['A circle shrinking by drift','A small circle, kept close on purpose']]]]},
'life-T01-rarity-math.webp': {s:'Top 15% on each trait, assuming the traits are independent.', b:[
 ['bars', {c:'p', max:1975, i:[['1 trait',7,'p','about 1 in 7: someone in every classroom'],['2 traits',44,'p','about 1 in 44'],['3 traits',296,'p','about 1 in 296'],['4 traits',1975,'p','about 1 in 1,975']]}],
 ['p','The catch: real traits are often linked, so combinations are less rare than this. And with dozens of traits to choose from, almost everyone is top 15% on some combination. A rare combination is common: nearly everyone has one.','b']]},
});
Object.assign(window.LBM, {
'steady-T01-control-switch.webp': {s:'Maier & Seligman (2016): shutdown is the default response to long stress you can\'t escape. A sense of control is what switches it off.', b:[
 ['flow', [['A hard blow','A loss, a betrayal, a failure. Pain you can\'t escape right away.','r'],['Automatic shutdown','The brainstem response that holds back action. Unlearned, in everyone.','r'],['The smallest lever','Make the bed, send one email, walk to the corner. Something that responds to you.','y'],['Proof that you have control','Your action changed something, however small.','g'],['The switch flips','The brain\'s "control detector" turns the shutdown down. Repeat until it is quick.','g'],['Faster resets','Not a mind that never falls, but a shorter stay on the floor.','b']]],
 ['p','Each small action shows your brain that what you do matters. Ask for support along the way: other people are among the strongest resilience factors.','g']]},
'steady-T01-reappraise-suppress.webp': {s:'James Gross\'s two strategies. From the outside both look calm.', b:[
 ['pairs', ['Suppression','Reappraisal'], ['r','g'], [
  ['Lets the emotion fire at full strength, then clamps down on the outside','Changes what the event means before the emotion builds: "he\'s typing between meetings"'],
  ['The feeling is still there, often stronger','Less negative emotion inside'],
  ['Face locked; "I can never tell what you\'re thinking"','Face relaxed; still readable'],
  ['Linked to worse mood and weaker connection','Linked to better well-being and closer relationships'],
  ['In one experiment, the partner\'s blood pressure rose','The other person stays at ease']]]]},
'steady-T01-ember-bellows.webp': {s:'Why a four-second comment can cost a seven-hour evening.', b:[
 ['boxes', [['The ember','A ten-word message. On its own, it would go out.','r']]],
 ['h','Four bellows that keep it burning'],
 ['boxes', [['Replaying','Re-arguing at 11 p.m.','o'],['Self-audit','"Were they right?" raises its importance.','o'],['Shelter','Being wronged feels like motion.','o'],['Venting','Rehearsing it out loud, heart racing.','o']]],
 ['p','Let it go out, body first: long exhales for two minutes, sit, do nothing for ten. Think about it later, in the third person. Raise it only if the person really matters.','g']],
 n:'Calming activities reduce anger and venting does not (Kjaervik & Bushman, 2024); importance and rumination set how long emotions last (Verduyn & Lavrijsen, 2015).'},
'steady-T02-worth-domains.webp': {s:'Where is your sense of worth held? Bases of self-worth run from external to internal.', b:[
 ['spec', {l:'External', r:'Internal', lc:'r', rc:'g', p:[[5,'Approval','A neutral reply reads as rejection'],[15,'Appearance','Auditing every window and photo'],[25,'Output','One evening of relief, then unease'],[35,'Comparison','A peer\'s news moves your score'],[65,'Honesty','Telling the truth when it costs you'],[75,'Kindness','How you treat people who can do nothing for you'],[85,'Craft','Doing the work properly, applause or not'],[95,'Your values','One good act nobody will ever see']]}],
 ['p','External: the verdict is issued by others, on their schedule. Internal: you can meet it in an empty room.','g']],
 n:'Crocker & Wolfe (2001): external bases of worth go with bigger emotional swings and more stress.'},
'steady-T02-borrowed-care.webp': {s:'Where your care gets borrowed, and the principle that takes it back.', b:[
 ['pairs', ['Borrowed','Taken back'], ['r','g'], [
  ['Fights: outrage between strangers, built to spread (Rathje et al., 2021)','Cut off the lenders: mute, unfollow, switch off (Allcott et al., 2020: an hour a day back)'],
  ['Scoreboards: money, image, status, scored by others (Kasser & Ryan)','Name your few: the handful of people and pursuits you would drop everything for'],
  ['Urgency: deadlines that pretend to be important (Zhu, Yang & Hsee, 2018)','The ten-year question: will this matter then? If yes, act this week']]]]},
'steady-T02-entry-fee.webp': {s:'What unconfident people require before they act.', b:[
 ['pairs', ['The fee you charge yourself','The cheaper move'], ['r','g'], [
  ['Approval: collect four blessings before raising the idea','Bring it at 70%; feedback after, not signatures before'],
  ['Certainty: wait until you know it will work','Start small enough that being wrong is cheap'],
  ['Readiness: wait to feel ready','Begin; readiness is built by doing'],
  ['A verdict: decide first whether you are "that kind of person"','Ask what someone doing this would do in the next 20 minutes, then do it']]]]},
'steady-T03-wall-or-land.webp': {s:'Why the same remark can wreck one person\'s evening and barely register with another. The remark: "Huh, still at that job?"', b:[
 ['boxes', [['A narrow self: one pillar, a tall wall','All your worth rests on "being the smart one." Every comment hits the wall.','r'],['A wide self: many parts, no single pillar','Work, family, friends, a skill, faith, health. The same comment lands mid-field.','g']]],
 ['p','The goal isn\'t thinner skin, which you can\'t order, but more of you: invest in several parts of life that could never all collapse on the same day.','g']],
 n:'Self-affirmation research suggests reminders of the wider self reduce defensiveness.'},
'steady-T03-double-standard.webp': {s:'What people tend to say to a friend after a mistake, and what they say to themselves.', b:[
 ['pairs', ['To yourself','To a friend'], ['r','g'], [
  ['"You always do this."','"One moment doesn\'t define you."'],
  ['"How could you be so stupid?"','"Everyone makes mistakes."'],
  ['"This proves what you really are."','"You\'re more than your worst day."'],
  ['Result: more shame, rumination and avoidance','Result in studies: more effort to improve (Breines & Chen, 2012)']]]]},
'steady-T04-three-jobs.webp': {s:'A sturdier mind is built from evidence, tested forecasts and a load spread across many supports.', b:[
 ['cols', [{h:'Collect evidence', c:'g', s:'Mastery experience is the strongest source of confidence (Bandura).', i:['1. Keep the receipts','2. Take the smallest real rep','3. Keep the promise at reduced size']},
  {h:'Test predictions', c:'b', s:'About 91% of logged worries did not come true (LaFreniere & Newman).', i:['4. Write the worry as a dated prediction','5. Run a premortem','6. Seek the feedback you avoid','7. Use your own name']},
  {h:'Spread the load', c:'y', s:'Treat arousal as energy, and separate facts from the meanings you add.', i:['8. Read the body as data','9. Never rest worth on one outcome','10. Name the fact before the meaning']}]],
 ['p','Each habit adds to the "file" your mind opens when something goes wrong: hard things survived, predictions that proved wrong, feedback asked for and lived through.','g']]},
'steady-T04-three-moments.webp': {s:'Small stressors grow at three points. Each has a fix.', b:[
 ['flow', [['Before: the preview','Grading the day as bad at breakfast. Fix: treat the forecast as a guess; ask what the first task is.','y'],['During: the spike','A big reaction to a small event. Fix: move your body; ask whether this fight will matter in a week.','r'],['After: the echo','Carrying a short argument for days. Fix: protect small good moments; let it go once it is over.','p']]]],
 n:'Bigger spikes and longer echoes predicted more distress and more chronic health problems about ten years later (Charles et al., 2013; Leger et al., 2018).'},
'steady-T05-three-dials.webp': {s:'Three things stack in people who feel everything deeply.', b:[
 ['table', {h:['','How it runs','What helps'], r:[['Threshold: lower','A neutral tone, a two-second pause or a shorter reply registers at full brightness.','Design the room: recovery windows, better timing, fewer stacked intense events.'],['Intensity: bigger','Once a feeling crosses the line, it arrives at full size, joy included.','Spend it on purpose: more time in the relationships and places that feed you.'],['Return to baseline: slower','The feeling keeps sounding after others have stopped, like a piano with light dampers.','Give it a shape, not a verdict: where it is, what it feels like, when it started.']]}],
 ['p','Muffling the dials turns down joy at the same rate as pain. Working with them keeps the range and lowers the cost.','p']]},
});
Object.assign(window.LBM, {
'steady-T05-with-vs-for.webp': {s:'Klimecki and Singer trained the same people in empathy, then in compassion.', b:[
 ['pairs', ['Feeling with (empathy)','Feeling for (compassion)'], ['r','g'], [
  ['You take on their distress','You care about their distress'],
  ['Negative emotion went up after training','Negative emotion went down after training'],
  ['Pain-related brain regions more active','Warmth and caregiving networks switched on'],
  ['Two people panicking, no helper','One steady person able to help'],
  ['"This is unbearable."','"I hope you find your way through this."']]]]},
'steady-T05-four-silences.webp': {s:'Why deep thinkers go quiet when hurt, and the smaller, truer move for each.', b:[
 ['pairs', ['The silence','The move'], ['k','b'], [
  ['The precision trap: every sentence fails inspection, so "I\'m fine"','Name it: "That hurt." Two words are enough'],
  ['The pre-run conversation: it already failed in your head','Have the real one; people can surprise you'],
  ['Analyzing the wound instead of feeling it','Speak at 70%: "I don\'t have the words yet, but it stung"'],
  ['The silent audit: their access quietly drops','Send a signal with a timestamp: "I\'ll come back to this tomorrow"']]]]},
'steady-T06-cover-ups.webp': {s:'An insecurity is kept alive by what you do to protect it.', b:[
 ['pairs', ['Three cover-ups','Three ways out'], ['r','g'], [
  ['The hide: conceal it. The mind keeps returning to what you hide.','Drop the safety behavior. Only then can you learn the fear was wrong.'],
  ['The check: ask "Was that okay?" again and again. Relief fades fast.','Let your guard down. People often see you more positively without the cover.'],
  ['The overcorrection: display the very quality you doubt.','Confide. Telling one trusted person lightens a secret.']]],
 ['p','Why cover-ups last: when the feared outcome doesn\'t happen, you credit the cover-up and never learn it wouldn\'t have happened anyway (Salkovskis).','r']]},
'steady-T06-three-crowds.webp': {s:'The laugh track you may be timing your life to.', b:[
 ['table', {h:['','What it says','The fix'], r:[['The echo','"People will think I\'m trying too hard." It thinks exactly what you think.','Find the author: finish the sentence out loud. Is that word yours? Do you believe it?'],['The majority nobody belongs to','Everyone looks fine, so you must be the only one confused.','Be the first hand up: ask the question. Others were waiting for someone to go first.'],['The hanging judge','After a blunder, everyone saw who you really are.','Prefer, don\'t demand: swap "I must be approved of" for "I\'d prefer it."']]}],
 ['p','Every time you obey a crowd that isn\'t there, you become part of someone else\'s.','b']]},
'steady-T06-engine.webp': {s:'How steady giving can turn into being nobody\'s first choice. The way out of the middle: show one need.', b:[
 ['flow', [['Steady giving','You remember, reach out first and hold space.','g'],['It feels guaranteed','Others stop feeling any urgency to show up.','y'],['Less effort back','The relationship runs on you alone.','o'],['Needs shrink, watchfulness grows','You please, scan for signs of being dropped, and give more.','r']], 'back to steady giving, harder', 'b'],
 ['p','Breaking the loop: notice one-way relationships, ask for one small thing, and invest more in people who reach back.','g']]},
'steady-T07-two-silences.webp': {s:'From the outside they look identical. The difference is the aim.', b:[
 ['pairs', ['The silent treatment','Protective silence'], ['r','b'], [
  ['Aimed at someone','No target'],
  ['Used to punish, control or win','Used to stay steady when it is too much'],
  ['Says: "You will feel my absence"','Says: "My words are not available right now"'],
  ['Helped by: naming it and stopping it','Helped by: explaining it ahead of time, a pause script, and one line afterward']]]]},
'steady-T07-shutdown-thaw.webp': {s:'Quiet anger moves through three phases, and each one needs something different.', b:[
 ['flow', [['Flooding','Stress overloads the brain. Words and logic go offline; static, cotton, buzzing.','r'],['Shutdown','The body goes still to protect you. Help: a signal like "I\'m flooded, not ignoring you."','b'],['Thaw','Hours of tears, trembling, exhaustion and shame. Help: a thaw plan, rest, then one sentence of repair.','g']]],
 ['p','The shame after the thaw is a body breathing out after holding its breath too long, not proof that something is wrong with you.','g']]},
'steady-T07-tears.webp': {s:'Most tears are the body\'s release valve. Some are a sign to get support.', b:[
 ['pairs', ['Crying as release','Crying as a signal'], ['g','y'], [
  ['Comes with a moving or stressful moment','Comes most days, often without a clear reason'],
  ['Afterward you feel calmer','Afterward you feel the same or worse'],
  ['Fits a sensitive, deeply feeling system','Comes with lasting low mood, hopelessness or trouble functioning'],
  ['What helps: name the feeling, stop apologizing','What helps: talk to a doctor or therapist']]]]},
'steady-T07-queue.webp': {s:'Under high stakes, the brain functions first and feels later.', b:[
 ['flow', [['The big moment','A loss, a crisis, even a success. You stay calm and capable, and feel almost nothing.','b'],['The queue','Feelings are saved for later. Sometimes the freeze response adds a deeper stillness.','p'],['They arrive','Hours or weeks later, at a quiet moment: a song, a shower, a parking lot.','y'],['Help them land','Body check-ins, a short list of feeling words, and quiet time after big events.','g']]],
 ['p','Numbing has no separate volume controls: turning down pain also turns down joy. If numbness lasts or follows trauma, a therapist can help.','k']]},
'steady-T08-five-jobs.webp': {s:'The same inner machinery runs rehearsal, regret, social practice, comfort and prediction.', b:[
 ['boxes', [['Rehearsal','Practicing a hard moment before it happens.','b','Ask: what will I say?'],['Regret as diagnosis','"If only I had..." after a setback.','y','Ask: what is the rule for next time?'],['Social practice','Testing how people might react.','p','Ask: is this worth saying for real?'],['Comfort','Scenes where you are understood or safe.','g','Ask: is this soothing me, or replacing my life?'],['Prediction','The simulator that also builds your sense of reality, running with the corrections off.','r']]],
 ['p','Rule of thumb: a scenario is a rehearsal room. Visit it on purpose; don\'t move in. Label the scene, pull one useful step out of it, then come back to the room.','g']]},
});
Object.assign(window.LBM, {
'steady-T08-open-files.webp': {s:'Imagined arguments usually circle a conversation that never got resolved.', b:[
 ['flow', [['Notice','Catch yourself mid-argument in the shower, the car, at 3 a.m.','k'],['Name it','"This is really about ___." Which wound is it circling?','b'],['Choose a close','Have the real talk · write the unsent letter · rehearse once on purpose · tell a safe person','p'],['Let it rest','The replays shrink once the file has somewhere to go.','g']]],
 ['p','If replays keep you awake most nights or feel impossible to interrupt, a therapist can help with rumination.','k']]},
'steady-T08-five-voices.webp': {s:'Self-talk is a tool. The voice that heckles can be handed a better script.', b:[
 ['boxes', [['Sticky note','Repeating a number or list to keep it alive. "4-1-7, 4-1-7."','b'],['Searchlight','Saying what you are looking for helps your eyes find it. "Keys, keys, keys."','y'],['Coach','Short instructions or encouragement during a task. "Slow down. Point first."','g'],['Fire extinguisher','Talking to yourself by name or "you" lowers stress. "Sam, you have prepared for this."','r'],['Rehearsal studio','Playing both sides of a conversation before it happens.','p']]],
 ['p','A better script: talk to yourself the way you would talk to someone you like.','g']]},
'steady-T09-quiet-strengths.webp': {s:'Each strength helps when it leads somewhere, and costs you when it is the only tool.', b:[
 ['pairs', ['The strength','Its shadow side'], ['g','r'], [
  ['Restraint: catching the hurtful reply','Never saying the important thing'],
  ['Thinking in outcomes before acting','Waiting so long the moment passes'],
  ['Processing pain on your own','Carrying everything alone'],
  ['Reading people closely','Acting on a read you never checked'],
  ['Knowing your limit','Leaving without explaining']]]]},
'steady-T09-push-away-loop.webp': {s:'An old alarm that does not check the date.', b:[
 ['flow', [['Trigger','A comment or a moment of feeling misunderstood.','y'],['Threat reading','It lands like a wound. Closeness feels risky.','o'],['Walls go up','"I\'m fine." "I need space." Short answers.','r'],['Shame blocks the return','"How do I even explain this?"','r']], 'and the next trigger finds the walls already up', 'r'],
 ['p','Whether the other person pulls back ("see, they didn\'t care") or pursues ("too much, I need out"), the fear feels confirmed.','k'],
 ['p','The exit: a repair sentence prepared while calm. "I went quiet because I was hurt. I\'m back, and I want to talk."','g']]},
'steady-T09-deep-well.webp': {s:'You can\'t logic a tear duct shut, but tears and truth can take turns.', b:[
 ['flow', [['Name the wave','"I\'m feeling this strongly."','b'],['Claim a pause','"Give me a moment and I\'ll finish my point." Let it pass for about 20 seconds.','p'],['Return','Pick up your point where you left it. No apology needed.','g']]],
 ['p','Replace "I\'m sorry for crying" with "This matters to me, so my eyes are showing it." And choose the rooms where your depth is safe.','g']]},
'steady-T09-stacked-tears.webp': {s:'Why a small moment can release everything you held back.', b:[
 ['cols', [{h:'Holding it all in', c:'r', i:['A comment you swallowed at work','A friendship that ended without closure','A conversation that never got resolved','Something said to you at fifteen','Weeks of stress you never named','Then a small trigger: everything comes out at once']},
  {h:'Letting small feelings out', c:'g', i:['A feeling named: released in a two-minute check-in','A hard day: told to one safe person','A small hurt: said out loud the same week','Then a small trigger: a small reaction']}]],
 ['p','Held-back feelings don\'t disappear; they pile up. Small, regular releases keep the stack low.','g']]},
'steady-T09-gap-or-blunting.webp': {s:'Feeling later is a style; not feeling at all is a signal.', b:[
 ['pairs', ['Natural non-reactor','Emotional blunting'], ['b','y'], [
  ['The feeling is there, rich and real','Little or nothing, like feeling through anesthesia'],
  ['It shows later or in private: the drive home, days later','Numbness everywhere, alone or not'],
  ['A way of processing','A symptom of depression, trauma, anxiety or medication side effects'],
  ['Translate yourself: "I\'m taking that in."','Talk to a doctor, especially after a medication change']]]]},
});
