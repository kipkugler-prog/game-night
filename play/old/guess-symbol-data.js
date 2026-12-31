/* Guess the Symbol: the symbols and what they stand for, in topics.
   Shared by The Game Closet page and the Game Night TV game. Each item: [symbol, answer, fact, also accepted (|-separated)].
   Flags are made from two-letter country codes. f = the font family to draw the symbols with. */
(function () {
'use strict';
const flag = cc => String.fromCodePoint(...[...cc].map(c => 0x1F1E6 + c.charCodeAt(0) - 65));
const FLAGS = [['US', 'United States', '', 'usa|america'], ['CA', 'Canada'], ['MX', 'Mexico'], ['BR', 'Brazil'], ['AR', 'Argentina'], ['CL', 'Chile'], ['CO', 'Colombia'], ['PE', 'Peru'], ['JM', 'Jamaica'], ['CU', 'Cuba'],
  ['GB', 'United Kingdom', '', 'uk|britain|great britain|england'], ['IE', 'Ireland'], ['FR', 'France'], ['DE', 'Germany'], ['IT', 'Italy'], ['ES', 'Spain'], ['PT', 'Portugal'], ['NL', 'Netherlands', '', 'holland'], ['BE', 'Belgium'], ['CH', 'Switzerland'],
  ['AT', 'Austria'], ['SE', 'Sweden'], ['NO', 'Norway'], ['DK', 'Denmark'], ['FI', 'Finland'], ['IS', 'Iceland'], ['PL', 'Poland'], ['UA', 'Ukraine'], ['GR', 'Greece'], ['TR', 'Turkey', '', 'turkiye'],
  ['RU', 'Russia'], ['CN', 'China'], ['JP', 'Japan'], ['KR', 'South Korea', '', 'korea'], ['IN', 'India'], ['PK', 'Pakistan'], ['VN', 'Vietnam'], ['TH', 'Thailand'], ['PH', 'Philippines'], ['ID', 'Indonesia'],
  ['AU', 'Australia'], ['NZ', 'New Zealand'], ['EG', 'Egypt'], ['ZA', 'South Africa'], ['NG', 'Nigeria'], ['KE', 'Kenya'], ['MA', 'Morocco'], ['IL', 'Israel'], ['SA', 'Saudi Arabia'], ['NP', 'Nepal', 'The only country flag that is not a rectangle.'],
  ['CY', 'Cyprus', 'One of only two flags with a map of the country on it.'], ['LB', 'Lebanon', 'It has a cedar tree on it.'], ['KH', 'Cambodia', 'It shows a famous temple, Angkor Wat.'], ['BT', 'Bhutan', 'It has a white dragon on it.'], ['CA', 'Canada', 'The maple leaf has 11 points.']]
  .filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i);
const TOPICS = [
  { id: 'flags', name: 'Flags of the world', em: '🌍', f: 'emoji', items: FLAGS.map(([cc, n, fact, also]) => [flag(cc), n, fact || '', also || '']) },
  { id: 'signs', name: 'Signs & safety', em: '⚠️', f: 'emoji', items: [
    ['♻️', 'Recycle', 'The three arrows stand for reduce, reuse and recycle.', 'recycling'], ['☢️', 'Radiation', 'It warns that something is radioactive.', 'radioactive|nuclear'], ['☣️', 'Biohazard', 'It warns about germs that can make you sick.', 'biological hazard'],
    ['⚠️', 'Warning', 'A triangle sign means be careful.', 'caution'], ['⛔', 'No entry', 'Do not go in here.', 'do not enter'], ['🚸', 'Children crossing', 'Watch for kids crossing the road.', 'school crossing|kids crossing'],
    ['♿', 'Wheelchair access', 'This place is easy to get into with a wheelchair.', 'accessible|handicapped|disabled'], ['🚻', 'Restroom', 'A bathroom for everyone.', 'bathroom|toilet|restrooms'], ['🚼', 'Baby changing', 'A place to change a baby.', 'baby'],
    ['🚭', 'No smoking', '', ''], ['🚯', 'No littering', 'Put your trash in the can.', 'do not litter'], ['🚱', 'Not drinking water', 'Don\'t drink this water.', 'non potable water|do not drink'],
    ['📵', 'No phones', 'Phones off here.', 'no cell phones|no mobile phones'], ['🚳', 'No bikes', '', 'no bicycles'], ['🚷', 'No walking', 'People on foot can\'t go here.', 'no pedestrians'],
    ['⚡', 'High voltage', 'Danger: electricity.', 'electricity|electric'], ['⚕️', 'Medicine', 'A snake on a staff is a very old sign for healing.', 'medical|health|doctor'], ['🆘', 'SOS', 'The help signal. In Morse code it is dot dot dot, dash dash dash, dot dot dot.', 'help'],
    ['🔰', 'Beginner driver', 'In Japan new drivers put this on their car.', 'new driver|beginner'], ['🛂', 'Passport control', 'Where they check your passport at an airport.', 'passport check'], ['🛃', 'Customs', 'Where they check what you bring into a country.', ''],
    ['🛅', 'Left luggage', 'A place to leave your bags.', 'baggage storage|luggage storage'], ['🏧', 'ATM', 'A machine for cash.', 'cash machine'], ['🚰', 'Drinking water', '', 'water fountain|potable water'],
    ['🚮', 'Put litter in the bin', '', 'trash can|litter bin|throw trash away'], ['☮️', 'Peace', 'It was made in 1958 for a peace march in England.', 'peace sign'], ['☯️', 'Yin and yang', 'Two opposite halves that fit together.', 'yin yang']] },
  { id: 'money', name: 'Money symbols', em: '💲', f: 'text', items: [
    ['$', 'Dollar', 'Used in the US, Canada, Australia and many more.', ''], ['€', 'Euro', 'Used in about 20 countries in Europe.', ''], ['£', 'Pound', 'The British pound. The £ comes from an old L for "libra".', 'pound sterling|british pound'],
    ['¥', 'Yen', 'Japan\'s money. China\'s yuan uses the same sign.', 'yuan'], ['₹', 'Rupee', 'The money of India.', 'indian rupee'], ['¢', 'Cent', 'One hundredth of a dollar.', 'cents|penny'],
    ['₩', 'Won', 'The money of South Korea.', 'korean won'], ['₽', 'Ruble', 'The money of Russia.', 'rouble'], ['₿', 'Bitcoin', 'Money that only lives on computers.', ''],
    ['₪', 'Shekel', 'The money of Israel.', 'new shekel'], ['₺', 'Lira', 'The money of Turkey.', 'turkish lira'], ['₱', 'Peso', 'The Philippine peso.', 'philippine peso'],
    ['₫', 'Dong', 'The money of Vietnam.', 'vietnamese dong'], ['฿', 'Baht', 'The money of Thailand.', ''], ['₦', 'Naira', 'The money of Nigeria.', ''], ['₴', 'Hryvnia', 'The money of Ukraine.', ''],
    ['CHF', 'Swiss franc', 'Short for Confoederatio Helvetica, the Latin name of Switzerland.', 'franc'], ['R$', 'Real', 'The money of Brazil.', 'brazilian real']] },
  { id: 'keys', name: 'Keyboard symbols', em: '⌨️', f: 'text', items: [
    ['&', 'Ampersand', 'It started as the letters e and t: "et" means "and" in Latin.', 'and sign'], ['@', 'At sign', 'In some countries it is called a snail or a monkey tail.', 'at'], ['#', 'Hashtag', 'Also called the pound sign or number sign. Its fancy name is octothorpe.', 'pound sign|number sign|octothorpe|hash'],
    ['*', 'Asterisk', 'Its name means "little star" in Greek.', 'star'], ['~', 'Tilde', 'In Spanish it sits on top of the ñ.', ''], ['^', 'Caret', 'Editors use it to show where to add words.', 'hat'],
    ['|', 'Pipe', 'Also called a vertical bar.', 'vertical bar|bar'], ['\\', 'Backslash', 'It leans the other way from a slash.', 'back slash'], ['/', 'Slash', 'Also called a forward slash.', 'forward slash'],
    ['%', 'Percent', 'Out of 100.', 'percent sign|per cent'], ['©', 'Copyright', '', 'copyright sign'], ['®', 'Registered trademark', 'This name is officially registered.', 'registered'], ['™', 'Trademark', '', 'trade mark'],
    ['¶', 'Pilcrow', 'It marks a new paragraph.', 'paragraph mark|paragraph sign|paragraph'], ['§', 'Section sign', 'Used in laws to point to a section.', 'section'], ['†', 'Dagger', 'Used for a footnote, after the asterisk.', 'obelisk|cross'],
    ['…', 'Ellipsis', 'Three dots that mean something was left out…', 'dot dot dot'], ['_', 'Underscore', '', 'underline|low line'], ['{', 'Curly bracket', 'Also called a brace.', 'brace|curly brace'], ['«', 'Guillemet', 'French quotation marks.', 'angle quotes|french quotes'],
    ['‽', 'Interrobang', 'A question mark and an exclamation mark at once!?', ''], ['⌘', 'Command key', 'On a Mac keyboard. It\'s based on a sign for castles in Sweden.', 'command|cmd'], ['⇧', 'Shift', '', 'shift key'], ['⌫', 'Backspace', 'Delete to the left.', 'delete']] },
  { id: 'math', name: 'Math symbols', em: '➗', f: 'math', items: [
    ['π', 'Pi', 'About 3.14159. The distance around a circle divided by the distance across.', ''], ['∞', 'Infinity', 'Goes on forever.', 'forever'], ['√', 'Square root', '', 'root|radical'],
    ['≠', 'Not equal', '', 'not equal to|does not equal'], ['≈', 'About equal', 'Close enough!', 'approximately equal|approximately|almost equal'], ['÷', 'Divide', 'It is called an obelus.', 'division|divided by|obelus'],
    ['×', 'Times', '', 'multiply|multiplication|multiplied by'], ['±', 'Plus or minus', '', 'plus minus'], ['≥', 'Greater than or equal', '', 'greater than or equal to'], ['<', 'Less than', 'The alligator eats the bigger number!', ''],
    ['Σ', 'Sum', 'The Greek letter sigma. Add them all up.', 'sigma|summation'], ['Δ', 'Change', 'The Greek letter delta. It means "how much it changed".', 'delta'], ['∠', 'Angle', '', ''], ['⊥', 'Perpendicular', 'Two lines meeting at a right angle.', ''],
    ['∥', 'Parallel', 'Lines that never meet.', ''], ['°', 'Degree', '', 'degrees'], ['∴', 'Therefore', 'Three dots in a triangle.', 'so'], ['∵', 'Because', 'The upside-down "therefore".', 'since'],
    ['∅', 'Empty set', 'A set with nothing in it.', 'empty|null set'], ['∈', 'Is in', 'Is a member of a set.', 'element of|member of|belongs to'], ['∑', 'Sum', 'Add up a list of numbers.', 'sigma|summation'], ['∫', 'Integral', 'A big S for "sum" in calculus.', ''],
    ['%', 'Percent', '', ''], ['‰', 'Per thousand', 'Like percent, but out of 1,000.', 'per mille|permille'], ['!', 'Factorial', '5! means 5×4×3×2×1 = 120.', ''], ['∝', 'Proportional to', '', 'proportional|varies with']]
    .filter((x, i, a) => a.findIndex(y => y[1] === x[1]) === i) },
  { id: 'music', name: 'Music symbols', em: '🎼', f: 'music', items: [
    ['𝄞', 'Treble clef', 'Also called the G clef. It curls around the line for G.', 'g clef'], ['𝄢', 'Bass clef', 'Also called the F clef. Its two dots are around the F line.', 'f clef'], ['𝄡', 'Alto clef', 'Also called the C clef. Violas use it.', 'c clef'],
    ['♯', 'Sharp', 'Play the note a little higher.', ''], ['♭', 'Flat', 'Play the note a little lower.', ''], ['♮', 'Natural', 'Cancel the sharp or flat.', ''],
    ['𝄐', 'Fermata', 'Hold this note as long as you like. Some call it a bird\'s eye.', 'hold|pause|birds eye'], ['𝄇', 'Repeat', 'Go back and play it again.', 'repeat sign|end repeat'], ['𝄋', 'Segno', 'Italian for "sign". Jump back to here.', 'sign'],
    ['𝄌', 'Coda', 'Jump to the ending.', ''], ['𝄽', 'Quarter rest', 'One beat of silence.', 'crotchet rest'], ['𝄾', 'Eighth rest', 'Half a beat of silence.', 'quaver rest'],
    ['𝅝', 'Whole note', 'Four beats.', 'semibreve'], ['𝅗𝅥', 'Half note', 'Two beats.', 'minim'], ['♩', 'Quarter note', 'One beat.', 'crotchet'], ['♪', 'Eighth note', 'Half a beat.', 'quaver'],
    ['♫', 'Beamed eighth notes', 'Two eighth notes joined together.', 'eighth notes|two eighth notes'], ['𝄪', 'Double sharp', 'Two steps higher.', ''], ['𝄫', 'Double flat', 'Two steps lower.', ''], ['𝆏', 'Piano', 'Italian for "soft". Play quietly.', 'soft|p'],
    ['𝆑', 'Forte', 'Italian for "strong". Play loudly.', 'loud|f'], ['𝆒', 'Crescendo', 'Get louder little by little.', 'getting louder'], ['𝆓', 'Decrescendo', 'Get softer little by little.', 'diminuendo|getting softer']] },
  { id: 'elements', name: 'Science: element symbols', em: '⚗️', f: 'text', items: [
    ['H', 'Hydrogen', 'The lightest element, and the most common in the universe.', ''], ['He', 'Helium', 'It makes balloons float and voices squeaky.', ''], ['C', 'Carbon', 'Diamonds and pencil "lead" are both carbon.', ''],
    ['N', 'Nitrogen', 'Most of the air we breathe is nitrogen.', ''], ['O', 'Oxygen', '', ''], ['Na', 'Sodium', 'From its Latin name, natrium. Half of table salt.', ''], ['K', 'Potassium', 'From kalium. Bananas have lots of it.', ''],
    ['Fe', 'Iron', 'From the Latin ferrum.', ''], ['Cu', 'Copper', 'From cuprum. The Statue of Liberty is copper.', ''], ['Ag', 'Silver', 'From the Latin argentum.', ''], ['Au', 'Gold', 'From the Latin aurum.', ''],
    ['Pb', 'Lead', 'From the Latin plumbum, which also gave us "plumber".', ''], ['Hg', 'Mercury', 'From hydrargyrum, "water silver". It is a metal that is liquid.', 'quicksilver'], ['Sn', 'Tin', 'From the Latin stannum.', ''],
    ['Ca', 'Calcium', 'Your bones and teeth are full of it.', ''], ['Cl', 'Chlorine', 'It keeps swimming pools clean.', ''], ['Ne', 'Neon', 'It glows in bright signs.', ''], ['Si', 'Silicon', 'Computer chips are made from it.', ''],
    ['Al', 'Aluminum', 'Soda cans are made from it.', 'aluminium'], ['Zn', 'Zinc', '', ''], ['U', 'Uranium', 'Used in nuclear power plants.', ''], ['W', 'Tungsten', 'From its German name, wolfram.', 'wolfram'],
    ['Mg', 'Magnesium', 'It burns with a very bright white light.', ''], ['P', 'Phosphorus', 'It is on the tip of a match.', ''], ['S', 'Sulfur', 'It smells like rotten eggs.', 'sulphur'], ['Ti', 'Titanium', '', ''],
    ['Pt', 'Platinum', '', ''], ['I', 'Iodine', '', ''], ['Sb', 'Antimony', 'From the Latin stibium.', ''], ['Li', 'Lithium', 'In the batteries of phones.', '']] },
  { id: 'space', name: 'Space & science signs', em: '🪐', f: 'sym', items: [
    ['☉', 'Sun', '', ''], ['☾', 'Moon', '', ''], ['☿', 'Mercury', 'The planet closest to the Sun.', ''], ['♀', 'Venus', 'Also the sign for female.', 'female'], ['♁', 'Earth', '', ''],
    ['♂', 'Mars', 'Also the sign for male.', 'male'], ['♃', 'Jupiter', '', ''], ['♄', 'Saturn', '', ''], ['⛢', 'Uranus', '', ''], ['♆', 'Neptune', 'The trident of the sea god.', ''],
    ['☄', 'Comet', '', ''], ['⚛', 'Atom', '', ''], ['Ω', 'Ohm', 'The unit for electrical resistance.', 'omega'], ['µ', 'Micro', 'One millionth.', 'mu|micron'], ['λ', 'Wavelength', 'The Greek letter lambda.', 'lambda'],
    ['℃', 'Degrees Celsius', '', 'celsius|centigrade'], ['℉', 'Degrees Fahrenheit', '', 'fahrenheit'], ['🜂', 'Fire', 'An old alchemy sign.', ''], ['🜄', 'Water', 'An old alchemy sign.', '']] }
];
window.GUESS_SYMBOLS = { TOPICS, FONTS: { emoji: "'Noto Color Emoji',system-ui,sans-serif", text: "Nunito,system-ui,sans-serif", math: "'Noto Sans Math','Noto Sans Symbols 2',serif", music: "'Noto Music','Noto Sans Symbols 2',serif", sym: "'Noto Sans Symbols','Noto Sans Symbols 2','Noto Sans Math',serif" },
  FONT_LINK: 'https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&family=Noto+Music&family=Noto+Sans+Math&family=Noto+Sans+Symbols&family=Noto+Sans+Symbols+2&display=swap' };
})();
