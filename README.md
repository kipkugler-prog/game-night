# Game Night

TV party games played with your phones. Open `tv.html` on the TV, then everyone joins on their phone at the site address with the 4-letter room code (up to 20 players).

Games: Trivia Showdown (Stick of Joseph, Money Smarts, Big World), Name That Idea (PsychToons study books), Fake Out, Quip Off, Doodle Dash, Sound Mash, Hand and Foot, Spades, Crazy Eights, Go Fish, Golf, War, Line 'Em Up, Speed and more.
The newer card games live in `cardgames.js`.

- All questions live in `content.js`. Edit it and push to change them.
- `?dev=1` on either page uses a local test server instead of the live database.
- The TV gets a new 4-letter room code every time it is opened. Refreshing the same tab keeps the code for up to 30 minutes.

## App icon
`manifest.webmanifest` + `appicon/` let people add Game Night to a phone or computer as an app that opens `index.html`.
`app-install.js` runs the "Get the Game Night app" button on the join page. The PNGs are rendered from `appicon/icon.svg`.

## Playing without internet
`sw.js` + `offline.js` save the game shelf on the device, so its games work offline after one visit. **After changing anything
in `play/`, `appicon/` or the join page, run `node tools/offline-list.js`** and commit `offline-files.json`, so saved copies update.
The TV games always need the internet.

## Game shelf (`play/`)
Copies of the Game Closet games (minus the family-only ones) that run on their own in any browser:
card games, quick games, chess, the trivia and study-book games, Lightbulb and more. `play/index.html`
is the shelf. Linked from the phone join page and the TV lobby ("Game shelf").
