/* Game Closet "Versions": every classic game has more than one way to play it.
   This file holds the list of versions for each game, and draws the "Versions" button and picker.
   A game page loads it before its own script, then calls
     ClosetVersions.get('war')                  -> the version id to play now
     ClosetVersions.mount({ game: 'war', onPick: id => {...} })   -> adds the button under the title
   The index page reads ClosetVersions.LIST to show how many versions each game has. */
(function () {
'use strict';

const LIST = {
  'reversi': { title: 'Reversi', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Flip discs to your color. When nobody can play, the most discs wins.', d: ['Most discs wins', 'Corners can never be flipped'] },
    { id: 'fewest', name: 'Fewest Wins', tag: 'Upside down', p: 'You still have to flip discs every turn, but the player with the FEWEST discs at the end wins!', d: ['Fewest discs wins', 'Now corners are bad news'] },
    { id: 'rocks', name: 'Rock Garden', tag: 'New board every time', p: 'Four rocks sit on the board in new places every game. Nobody can play on a rock, and lines cannot go through one.', d: ['4 rocks block the way', 'Most discs wins'] }
  ] },
  'dice-dash': { title: 'Dice Dash', v: [
    { id: 'classic', name: 'Ten Alike', tag: 'Classic', p: 'Pick any number you like and get all ten dice to match it. You can switch numbers whenever you want.', d: ['All 10 dice the same', 'You choose the number'] },
    { id: 'split', name: 'Two Teams', tag: 'Trickier', p: 'Get five dice of one number and five of another. Changed your mind? Tap a kept number to let it go.', d: ['5 of one, 5 of another', 'You choose both numbers'] },
    { id: 'called', name: 'Called Number', tag: 'Same for everyone', p: 'The game calls out one number, and everybody races to get ten of it.', d: ['The number is picked for you', 'No switching'] }
  ] },
  'snack-snake': { title: 'Snack Snake', v: [
    { id: 'classic', name: 'Garden Fence', tag: 'Classic', p: "Eat snacks and grow. Don't hit the fence or your tail.", d: ['The fence ends the game'] },
    { id: 'open', name: 'No Fence', tag: 'Easier', p: 'Slither off one side and pop out on the other. Only your own tail can stop you.', d: ['Edges connect', 'Great for beginners'] },
    { id: 'rocks', name: 'Rocky Garden', tag: 'Harder', p: 'Rocks in the garden! A new one pops up after every 5 snacks.', d: ['Starts with 3 rocks', 'One more every 5 snacks'] }
  ] },
  'mystery-word': { title: 'Mystery Word', v: [
    { id: 'classic', name: 'Five Letters', tag: 'Classic', p: 'One secret word with five letters.', d: ['6 tries on Medium'] },
    { id: 'little', name: 'Little Words', tag: 'For younger kids', p: 'The secret word has only four letters.', d: ['4-letter words', '6 tries on Medium'] },
    { id: 'double', name: 'Double Mystery', tag: 'Harder', p: 'Two secret words at once! Every guess counts for both of them.', d: ['2 words at the same time', '2 extra tries'] }
  ] },
  'firework-echo': { title: 'Firework Echo', v: [
    { id: 'classic', name: 'Echo', tag: 'Classic', p: 'Watch the pattern, then tap it in the same order. One more firework every round.', d: ['Same order', 'Grows by one each round'] },
    { id: 'backward', name: 'Backward', tag: 'Brain twister', p: 'Watch the pattern, then tap it from the last one to the first!', d: ['Last one first', 'Harder than it sounds'] },
    { id: 'addone', name: 'Add One', tag: '2 players', p: 'Take turns on one screen. Repeat the whole pattern, then add a new firework on the end for the other player.', d: ['Pass the device or sit side by side', 'First to miss loses'] }
  ] },
  'holiday-heaps': { title: 'Holiday Heaps', v: [
    { id: 'classic', name: 'Classic Race', tag: 'Classic', p: 'Your 6 piles stay face down. Pick one up, swap cards with the 4 in the middle, and make 6 sets of 4 before the computers do.', d: ['4 cards in the middle', 'Piles stay face down, so remember them', 'Tap HEAPS! when all 6 are done'] },
    { id: 'open', name: 'Open Piles', tag: 'Easier', p: 'Same race, but the top card of every one of your piles stays face up, so you can see what each pile is collecting.', d: ['Your piles show their top card', 'Great for learning', 'Computers play the same'] },
    { id: 'chaos', name: 'Chaos', tag: 'Wild', p: 'One extra set goes in the deck and 8 cards sit in the middle. More to grab, more to watch!', d: ['8 cards in the middle', 'One more set in the deck', 'Faster and crazier'] }
  ] },
  'piles': { title: 'Piles', v: [
    { id: 'team', name: 'Team Piles', tag: 'Classic, 4 players', p: 'You and a computer partner sit across from each other against two computers. 10 cards each, 12 cards in the castle.', d: ['4 players in 2 teams', 'Partners help each other build piles', 'Each player plays 10 cards'] },
    { id: 'duel', name: 'Head to Head', tag: '2 players', p: 'Just you against the computer. When you both run out of your first 10 cards, the rest of the deck is dealt and you keep going.', d: ['You against 1 computer', '20 cards each, dealt in two hands', 'Longer game, more piles to fight over'] }
  ] },
  'spades': { title: 'Spades', v: [
    { id: 'classic', name: 'Classic Spades', tag: 'Classic', p: 'Bid with your partner and play to 500. Nil bids are allowed, and every 10 extra tricks (bags) costs your team 100 points.', d: ['Play to 500', 'Nil = +100 or −100', '10 bags = −100', 'A team at −200 loses'] },
    { id: 'quick', name: 'Quick Spades', tag: 'Shorter, easier', p: 'Play to 250 and forget about bags. Extra tricks are just 1 point each. Great for learning.', d: ['Play to 250', 'No bag penalty', 'Nil still allowed'] },
    { id: 'mirror', name: 'Mirror Spades', tag: 'No guessing', p: 'Nobody guesses! Every player bids exactly the number of spades in their hand. No spades means a Nil bid.', d: ['Bid = how many spades you hold', 'Play to 300', 'Bags count like Classic'] }
  ] },
  'war': { title: 'War', v: [
    { id: 'classic', name: 'Classic War', tag: 'Classic', p: 'Higher card wins both. A tie means WAR: 3 cards face down, then flip one more.', d: ['Ace is high', '3 face-down cards in a war'] },
    { id: 'quick', name: 'Quick War', tag: 'Faster wars', p: 'The same game, but a war only puts 1 card face down before the flip. Wars go faster and swing less.', d: ['1 face-down card in a war', 'Games move along quicker'] },
    { id: 'peace', name: 'Peace', tag: 'Upside down', p: 'The LOWER card wins! A tie means PEACE: put down one card for each letter of P-E-A-C-E (4 down, 1 up), and the lower card takes them all.', d: ['Lowest card wins', '2 beats everything, Ace is the weakest', '4 face-down cards in a tie'] }
  ] },
  'crazy-eights': { title: 'Crazy Eights', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Match the suit or the number. Eights are wild. Can\'t play? Draw until you can.', d: ['Draw until you can play', 'Eights are wild'] },
    { id: 'drawone', name: 'Draw One', tag: 'Faster', p: 'Can\'t play? Draw just one card. If it fits you may play it, if not your turn is over.', d: ['Draw only 1 card', 'Hands stay smaller, games go faster'] },
    { id: 'action', name: 'Action Cards', tag: 'More surprises', p: 'Some cards do something! Play a 2 and the next player draws 2. A Queen skips the next player. An Ace turns the play around.', d: ['2 = next player draws 2', 'Queen = skip the next player', 'Ace = reverse the direction', 'Eights are still wild'] }
  ] },
  'go-fish': { title: 'Go Fish', v: [
    { id: 'fours', name: 'Sets of Four', tag: 'Classic', p: 'Collect all four cards of the same number to make a set. Most sets wins.', d: ['Sets of 4', '7 cards each (5 with 4 players)'] },
    { id: 'pairs', name: 'Go Fish for Pairs', tag: 'For little kids', p: 'Make pairs instead! Any two cards of the same number make a pair. Most pairs wins.', d: ['Pairs of 2', 'Lots more matches, very quick'] }
  ] },
  'speed': { title: 'Speed', v: [
    { id: 'classic', name: 'Classic Speed', tag: 'Classic', p: 'Play a card one higher or one lower than a middle pile. Ace and King connect, so you can go round the corner.', d: ['One up or one down', 'K, A, 2 wraps around'] },
    { id: 'nowrap', name: 'No Corners', tag: 'Harder', p: 'Same race, but Ace and King do NOT connect. Ace is only next to 2, King is only next to Queen.', d: ['One up or one down', 'No wrapping from King to Ace'] },
    { id: 'match', name: 'Same or Next', tag: 'Easier', p: 'You may also play a card that matches the number on a pile, as well as one up or one down.', d: ['Same number counts too', 'Fewer stuck moments'] }
  ] },
  'solitaire': { title: 'Solitaire', v: [
    { id: 'klondike', name: 'Klondike', tag: 'Classic', p: 'The usual game: face-down cards under each column, and you can go through the deck as often as you like.', d: ['Draw 1 or 3 from the panel', 'Unlimited trips through the deck'] },
    { id: 'open', name: 'Open Deal', tag: 'Easier', p: 'Every card in the columns is dealt face up, so you can see what is hiding and plan ahead. They still unlock one at a time.', d: ['All column cards visible', 'Great for learning'] },
    { id: 'threepass', name: 'Three Passes', tag: 'Challenge', p: 'You can only go through the deck three times. Plan ahead!', d: ['Only 3 trips through the deck', 'Draw 1 or 3 from the panel'] }
  ] },
  'golf': { title: 'Golf', v: [
    { id: 'six', name: 'Six-Card Golf', tag: 'Classic', p: 'Six cards in two rows, two turned up to start. A matching pair in a column scores zero.', d: ['6 cards, 2 rows of 3', 'Pairs in a column cancel'] },
    { id: 'four', name: 'Four-Card Golf', tag: 'Quick', p: 'Only four cards in a 2 by 2 square. Flip two to start. Pairs in a column still cancel.', d: ['4 cards, 2 rows of 2', 'Short, fast holes'] }
  ] },
  'hand-and-foot': { title: 'Hand and Foot', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'To go out you need one clean book (no wilds) and one dirty book (with wilds).', d: ['1 clean + 1 dirty book to go out'] },
    { id: 'easy', name: 'Easy Out', tag: 'Shorter', p: 'You only need any two books of seven to go out, clean or dirty.', d: ['Any 2 books to go out', 'Good for learning'] },
    { id: 'long', name: 'Long Game', tag: 'Harder', p: 'You need two clean books and one dirty book before you can go out.', d: ['2 clean + 1 dirty book to go out', 'Bigger scores'] }
  ] },
  'line-em-up': { title: "Line 'Em Up", v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Jacks of diamonds and clubs are wild. Jacks of spades and hearts take away a chip.', d: ['Wild Jacks and take-away Jacks', 'Star corners count for everybody'] },
    { id: 'nojacks', name: 'No Jacks', tag: 'Simple', p: 'Jacks are just regular cards that can go on any empty space. Nothing gets taken away.', d: ['Every Jack goes anywhere', 'No chips get removed'] },
    { id: 'fourrow', name: 'Four in a Row', tag: 'Quicker', p: 'Only four chips in a row needed to make a line.', d: ['Lines of 4 instead of 5', 'Games end sooner'] }
  ] },
  'tic-tac-toe': { title: 'Tic-Tac-Toe', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Get three in a row (four on the bigger boards) to win.', d: ['Line up your marks to win'] },
    { id: 'misere', name: 'Toe-Tac-Tic', tag: 'Upside down', p: 'Make a line and you LOSE! Try to force the other player to finish a line.', d: ['A line of your marks loses', 'Fill the board without a line to tie'] }
  ] },
  'dots-and-boxes': { title: 'Dots & Boxes', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Join two dots on your turn. Close a box to claim it and go again. Most boxes wins.', d: ['Most boxes wins', 'Close a box, go again'] },
    { id: 'swedish', name: 'Swedish Board', tag: 'Border drawn', p: 'The outside border is already drawn when you start, so boxes on the edge come quicker.', d: ['Outside lines start drawn', 'Most boxes wins'] },
    { id: 'misere', name: 'Fewest Boxes', tag: 'Upside down', p: 'Closing a box is bad news! You still must go again. Fewest boxes wins.', d: ['Fewest boxes wins', 'Close a box, you still go again'] }
  ] },
  'connect-four': { title: 'Connect Four', v: [
    { id: 'classic', name: 'Four in a Row', tag: 'Classic', p: 'Drop discs and get four in a row before the other player.', d: ['4 in a row wins'] },
    { id: 'five', name: 'Five in a Row', tag: 'Harder', p: 'You need five in a row. Best on the big board.', d: ['5 in a row wins', 'Big 9 by 7 board is best'] },
    { id: 'misere', name: "Don't Connect", tag: 'Upside down', p: 'Four in a row LOSES. Make the other player finish a line!', d: ['Your own 4 in a row loses', 'A full board is a tie'] }
  ] },
  'checkers': { title: 'Checkers', v: [
    { id: 'american', name: 'American Checkers', tag: 'Classic', p: 'Pieces move forward on the diagonal. Kings move one square either way.', d: ['Kings move 1 square', 'Jumping rule from the panel'] },
    { id: 'flying', name: 'Flying Kings', tag: 'International style', p: 'Kings can fly any distance along a diagonal, and jump from far away.', d: ['Kings move any distance', 'Kings jump from far away'] },
    { id: 'giveaway', name: 'Giveaway', tag: 'Upside down', p: 'Lose all your pieces to win! Jumps are a must, so trick the other player into taking yours.', d: ['First to lose every piece wins', 'Or have no moves left', 'Jumping is a must'] }
  ] },
  'battleship': { title: 'Battleship', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'One shot a turn. Sink the whole fleet to win.', d: ['1 shot each turn'] },
    { id: 'salvo', name: 'Salvo', tag: 'Big turns', p: 'Fire one shot for each of your ships still afloat, all in one turn. Lose ships, lose shots!', d: ['1 shot per ship still floating', 'Fire them all, then hand over'] }
  ] },
  'mancala': { title: 'Mancala', v: [
    { id: 'kalah', name: 'Kalah', tag: 'Classic', p: 'Land in your store to go again. Land in an empty pit on your side to capture the pit across.', d: ['Extra turn in your store', 'Capture across from an empty pit'] },
    { id: 'nocapture', name: 'Simple Sowing', tag: 'For beginners', p: 'Just sow and count. You still go again from your store, but nothing gets captured.', d: ['Extra turn in your store', 'No captures'] },
    { id: 'relay', name: 'Keep Sowing', tag: 'Wild', p: 'If your last stone lands in a pit that already had stones, pick them all up and keep going!', d: ['Land on stones? Keep sowing', 'Ends in a store or an empty pit'] }
  ] },
  'hangman': { title: 'Hangman', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Guess the letters before the drawing is done.', d: ['Usual number of misses'] },
    { id: 'gentle', name: 'Extra Chances', tag: 'Easier', p: 'Four extra misses before the game ends. Good for little ones.', d: ['4 more misses allowed'] },
    { id: 'sudden', name: 'Sudden Death', tag: 'Hard', p: 'Only three misses and you are out!', d: ['Only 3 misses'] }
  ] },
  'minesweeper': { title: 'Minesweeper', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Your first tap is always safe and opens up some space.', d: ['Safe first tap'] },
    { id: 'wrap', name: 'Wrap-Around', tag: 'Tricky', p: 'The edges connect! Squares on the left edge touch squares on the right edge, and the top touches the bottom.', d: ['Edges touch each other', 'Numbers count across the edges'] }
  ] },
  '2048': { title: '2048', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Two tiles with the same number join: 2 and 2 make 4, 4 and 4 make 8. Make 2048 to win.', d: ['Same numbers join', 'Board size from the Level buttons'] },
    { id: 'fib', name: 'Fibonacci', tag: 'Brain twister', p: 'Tiles go 1, 2, 3, 5, 8, 13, 21... Two tiles join when they are next to each other in that list (1 and 1, 1 and 2, 2 and 3, 3 and 5...). The new tile is the two added together.', d: ['Neighbors in 1, 2, 3, 5, 8... join', 'Goal: 987 on Medium'] }
  ] },
  'sudoku': { title: 'Sudoku', v: [
    { id: 'classic', name: 'Classic', tag: 'Classic', p: 'Every row, column and box has each number once.', d: ['Rows, columns and boxes'] },
    { id: 'diagonal', name: 'Diagonal Sudoku', tag: 'Extra rule', p: 'Both long diagonals must also have each number once. The diagonals are shaded.', d: ['Both diagonals count too', 'Works on every size'] }
  ] },
  'chess': { title: 'Chess', v: [
    { id: 'classic', name: 'Classic Chess', tag: 'Classic', p: 'Checkmate the king to win.', d: ['Usual starting setup'] },
    { id: 'shuffle', name: 'Shuffle Chess', tag: 'Fischer Random style', p: 'The back-row pieces start in a random order (the same for both sides). Bishops are on different colors and the king is between the rooks. No castling.', d: ['Random back row, mirrored', 'No castling'] },
    { id: 'pawns', name: 'Pawn Battle', tag: 'Learn pawns', p: 'Only kings and pawns. Get a pawn to the far side to make a queen, then checkmate!', d: ['Kings and 8 pawns each', 'Great for learning'] },
    { id: 'hill', name: 'King of the Hill', tag: 'Race to the middle', p: 'Win by checkmate OR by walking your king onto one of the four middle squares.', d: ['King on a center square wins', 'Checkmate still wins'] }
  ] }
};

const KEY = 'closet-versions';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
function get(game) {
  const g = LIST[game]; if (!g) return null;
  const v = read()[game];
  return g.v.some(x => x.id === v) ? v : g.v[0].id;
}
function set(game, id) { const s = read(); s[game] = id; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

const CSS = `
.cvbtn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid #7a52c7;background:#f1eafc;color:#4b2d86;font:800 16px Nunito,system-ui,sans-serif;cursor:pointer;justify-self:start;-webkit-tap-highlight-color:transparent}
.cvbtn:hover{background:#e6dbfa}
.cvbtn small{font-weight:700;opacity:.8;font-size:14px}
.cvrow{display:flex;flex-wrap:wrap;gap:8px;justify-self:start;align-items:center}
.cvbox{position:fixed;inset:0;z-index:2147483200;display:grid;place-items:center;padding:14px;background:rgba(16,12,30,.6)}
.cvbox .bx{width:min(100%,540px);max-height:calc(100vh - 28px);overflow:auto;background:#fffdf8;color:#1d2330;border-radius:18px;padding:18px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6);display:grid;gap:12px;font:16px/1.5 Nunito,system-ui,sans-serif}
.cvbox .hd{display:flex;justify-content:space-between;align-items:center;gap:10px}
.cvbox h2{margin:0;font:400 32px/1.05 'Patrick Hand',cursive}
.cvbox .x{border:0;background:none;font:700 15px Nunito,sans-serif;color:#5a6476;cursor:pointer;min-height:40px;padding:0 6px;text-decoration:underline}
.cvbox .sub{margin:-6px 0 0;color:#5a6476;font-weight:600}
.cvbox .it{border:2px solid #e2dcef;border-radius:14px;padding:12px 14px;display:grid;gap:6px;background:#fff}
.cvbox .it.on{border-color:#7a52c7;background:#f7f2ff}
.cvbox .it h3{margin:0;font:800 19px Nunito,sans-serif;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.cvbox .it h3 span{font:800 12px Nunito,sans-serif;padding:2px 8px;border-radius:999px;background:#eee8f7;color:#5b3fa0}
.cvbox .it h3 em{font-style:normal;font:800 12px Nunito,sans-serif;padding:2px 8px;border-radius:999px;background:#1d7a46;color:#fff}
.cvbox .it p{margin:0}
.cvbox .it ul{margin:0;padding-left:20px;color:#4a5262;font-size:15px}
.cvbox .it button{justify-self:start;min-height:44px;padding:0 18px;border-radius:12px;border:0;background:#7a52c7;color:#fff;font:800 16px Nunito,sans-serif;cursor:pointer}
.cvbox .it.on button{background:#e6dbfa;color:#4b2d86}
.cvtoast{position:fixed;left:50%;bottom:22px;translate:-50% 0;z-index:2147483200;background:#2b1d4d;color:#fff;font:800 16px Nunito,sans-serif;padding:10px 18px;border-radius:999px;box-shadow:0 10px 24px -8px rgba(0,0,0,.5);pointer-events:none}
`;
let styled = false;
function style() { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function toast(t) { const el = document.createElement('div'); el.className = 'cvtoast'; el.setAttribute('role', 'status'); el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2200); }

/* o: { game, onPick(id), anchor: element to put the button after (default: the teach button or the page title), disabled(): true to refuse a change right now } */
function mount(o) {
  const g = LIST[o.game]; if (!g) return null;
  style();
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'cvbtn';
  const label = () => { const cur = g.v.find(x => x.id === get(o.game)); btn.innerHTML = `<span aria-hidden="true">🔀</span> Versions <small>· ${esc(cur.name)}</small>`; btn.setAttribute('aria-label', `Versions of ${g.title}. Now playing: ${cur.name}. ${g.v.length} versions.`); };
  label();
  const place = () => {
    const a = o.anchor || document.querySelector('.teachbtn') || document.querySelector('.main h1, main h1, h1');
    if (!a) { btn.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000'; document.body.appendChild(btn); return; }
    if (a.classList && a.classList.contains('teachbtn')) {
      let row = a.parentElement.classList.contains('cvrow') ? a.parentElement : null;
      if (!row) { row = document.createElement('div'); row.className = 'cvrow'; a.insertAdjacentElement('beforebegin', row); row.appendChild(a); }
      row.appendChild(btn);
    } else a.insertAdjacentElement('afterend', btn);
  };
  /* the teach button is added by the game's own script; wait a tick so the two sit side by side */
  if (o.anchor) place(); else setTimeout(place, 0);

  let el = null, back = null;
  const close = () => { if (!el) return; el.remove(); el = null; if (back && back.isConnected) back.focus({ preventScroll: true }); };
  const open = () => {
    if (el) return; back = document.activeElement;
    const cur = get(o.game);
    el = document.createElement('div'); el.className = 'cvbox';
    el.innerHTML = `<div class="bx" role="dialog" aria-modal="true" aria-labelledby="cvT"><div class="hd"><h2 id="cvT">${g.v.length} ways to play ${esc(g.title)}</h2><button class="x" type="button" data-a="x">Close</button></div>
      <p class="sub">Pick a version. Starting one begins a new game.</p>
      ${g.v.map(v => `<div class="it${v.id === cur ? ' on' : ''}"><h3>${esc(v.name)} <span>${esc(v.tag)}</span>${v.id === cur ? '<em>Playing now</em>' : ''}</h3><p>${esc(v.p)}</p><ul>${v.d.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <button type="button" data-v="${v.id}">${v.id === cur ? 'Keep playing this one' : 'Play this version'}</button></div>`).join('')}</div>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => {
      if (e.target === el || e.target.closest('[data-a="x"]')) { close(); return; }
      const b = e.target.closest('button[data-v]'); if (!b) return;
      const id = b.dataset.v; close();
      if (id === get(o.game)) return;
      if (o.disabled && o.disabled()) { toast('Versions can only change on the main screen'); return; }
      set(o.game, id); label();
      toast(`Now playing: ${g.v.find(x => x.id === id).name}`);
      if (o.onPick) o.onPick(id);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    (el.querySelector('.it.on button') || el.querySelector('button[data-v]')).focus({ preventScroll: true });
  };
  btn.addEventListener('click', open);
  return { open, close, button: btn, refresh: label };
}

window.ClosetVersions = { LIST, get, set, mount, name: (game, id) => { const g = LIST[game]; const v = g && g.v.find(x => x.id === (id || get(game))); return v ? v.name : ''; } };
})();
