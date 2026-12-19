// Picture sets for Holiday Heaps and Memory Match.
// Pictures are emoji drawn with the free Noto Color Emoji font (loaded in tv.html and index.html), so they are sharp at any size.
// Each style: name, felt colors for the table, card back colors, and [name, emoji] items.
export const ART = {
  christmas: {
    name: 'Christmas', felt: ['#1f7a4d', '#155f3b', '#0e4529'], rim: '#b8302a', back: ['#c8352d', '#d8463c'], mark: '❄',
    items: [['Tree', '🎄'], ['Present', '🎁'], ['Santa', '🎅'], ['Mrs. Claus', '🤶'], ['Snowman', '⛄'], ['Reindeer', '🦌'], ['Bell', '🔔'], ['Candle', '🕯️'], ['Cookie', '🍪'], ['Milk', '🥛'], ['Stocking', '🧦'], ['Snowflake', '❄️'], ['Star', '🌟'], ['Bow', '🎀'], ['Candy', '🍬'], ['Sled', '🛷'], ['Teddy bear', '🧸'], ['Scarf', '🧣'], ['Mittens', '🧤'], ['Cocoa', '☕'], ['Angel', '👼'], ['Lollipop', '🍭'], ['Pie', '🥧'], ['Sheep', '🐑'], ['Trumpet', '🎺'], ['Ice skate', '⛸️']]
  },
  clothes: {
    name: 'Clothes', felt: ['#6a4fb3', '#56409a', '#3d2d73'], rim: '#f2a93b', back: ['#7d5bd6', '#9070e6'], mark: '👕',
    items: [['T-shirt', '👕'], ['Jeans', '👖'], ['Dress', '👗'], ['Socks', '🧦'], ['Gloves', '🧤'], ['Scarf', '🧣'], ['Sneaker', '👟'], ['Cap', '🧢'], ['Sun hat', '👒'], ['Top hat', '🎩'], ['Shirt & tie', '👔'], ['Shorts', '🩳'], ['Boot', '🥾'], ['Coat', '🧥'], ['Kimono', '👘'], ['Blouse', '👚'], ['Glasses', '👓'], ['Sunglasses', '🕶️'], ['Purse', '👜'], ['Backpack', '🎒'], ['Flip-flop', '🩴'], ['Dress shoe', '👞'], ['Lab coat', '🥼'], ['Safety vest', '🦺'], ['Ballet shoes', '🩰'], ['Crown', '👑']]
  },
  sports: {
    name: 'Sports', felt: ['#2f9a4c', '#257d3d', '#18592b'], rim: '#f5f5f5', back: ['#1f5fbf', '#2b6fd6'], mark: '🏆',
    items: [['Soccer', '⚽'], ['Basketball', '🏀'], ['Football', '🏈'], ['Baseball', '⚾'], ['Softball', '🥎'], ['Tennis', '🎾'], ['Volleyball', '🏐'], ['Rugby', '🏉'], ['Hockey', '🏒'], ['Ping pong', '🏓'], ['Badminton', '🏸'], ['Boxing', '🥊'], ['Golf', '⛳'], ['Trophy', '🏆'], ['Gold medal', '🥇'], ['Skateboard', '🛹'], ['Ice skate', '⛸️'], ['Bowling', '🎳'], ['Archery', '🏹'], ['Frisbee', '🥏'], ['Darts', '🎯'], ['Roller skate', '🛼'], ['Biking', '🚴'], ['Swimming', '🏊'], ['Skiing', '⛷️'], ['Surfing', '🏄'], ['Karate', '🥋']]
  },
  space: {
    name: 'Space Battle', felt: ['#1b2350', '#121838', '#080b1f'], rim: '#59d7ff', back: ['#20295e', '#2b3678'], mark: '✦',
    items: [['Rocket', '🚀'], ['Flying saucer', '🛸'], ['Ringed planet', '🪐'], ['Moon', '🌕'], ['Star', '⭐'], ['Comet', '☄️'], ['Galaxy', '🌌'], ['Robot', '🤖'], ['Alien', '👽'], ['Space monster', '👾'], ['Satellite', '🛰️'], ['Telescope', '🔭'], ['Astronaut', '🧑‍🚀'], ['Shooting star', '🌠'], ['Laser sword', '🗡️'], ['Dark moon', '🌑'], ['Sun', '☀️'], ['Robot arm', '🦾'], ['Radar dish', '📡'], ['Shield', '🛡️'], ['Earth', '🌍'], ['Crescent moon', '🌙'], ['Lightning', '⚡'], ['Space rock', '🪨']]
  },
  heroes: {
    name: 'Superheroes', felt: ['#b3262e', '#8f1d24', '#5e1218'], rim: '#ffd23f', back: ['#1f4fbf', '#2b5fd6'], mark: '★',
    items: [['Superhero', '🦸'], ['Villain', '🦹'], ['Shield', '🛡️'], ['Lightning', '⚡'], ['Hammer', '🔨'], ['Spider', '🕷️'], ['Web', '🕸️'], ['Bat', '🦇'], ['Ant', '🐜'], ['Muscles', '💪'], ['Power gem', '💎'], ['Fire', '🔥'], ['Ice', '🧊'], ['Tornado', '🌪️'], ['Bow', '🏹'], ['Eagle', '🦅'], ['Black cat', '🐈‍⬛'], ['Robot', '🤖'], ['Mask', '🎭'], ['Magnet', '🧲'], ['Magic wand', '🪄'], ['Portal', '🌀'], ['Boom', '💥'], ['City', '🏙️'], ['Helicopter', '🚁'], ['Hourglass', '⏳'], ['Potion', '🧪']]
  },
  fairy: {
    name: 'Fairy Tales', felt: ['#c2569b', '#a3437f', '#73295a'], rim: '#ffe08a', back: ['#7b4fc9', '#8e62dc'], mark: '✿',
    items: [['Castle', '🏰'], ['Crown', '👑'], ['Princess', '👸'], ['Prince', '🤴'], ['Fairy', '🧚'], ['Mermaid', '🧜‍♀️'], ['Genie', '🧞'], ['Unicorn', '🦄'], ['Dragon', '🐉'], ['Magic wand', '🪄'], ['Apple', '🍎'], ['Mouse', '🐭'], ['Pumpkin', '🎃'], ['Rose', '🌹'], ['Frog', '🐸'], ['Wizard', '🧙'], ['Lion', '🦁'], ['Elephant', '🐘'], ['Balloon', '🎈'], ['Wishing star', '🌟'], ['Fish', '🐠'], ['Duck', '🦆'], ['Bear', '🐻'], ['Mirror', '🪞'], ['Key', '🗝️'], ['Broom', '🧹'], ['Teapot', '🫖']]
  }
};
export const ART_IDS = Object.keys(ART);
export const ART_OPTS = ART_IDS.map(k => [k, ART[k].name]);
export const artOf = id => ART[id] || ART.christmas;
// sets the table and card-back colors for a style on an element (the TV or phone game area)
export const artVars = id => { const a = artOf(id); return `--f1:${a.felt[0]};--f2:${a.felt[1]};--f3:${a.felt[2]};--rim:${a.rim};--b1:${a.back[0]};--b2:${a.back[1]};--mark:'${a.mark}'`; };
