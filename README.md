# 🃏 Card Keeper

> A pretty, offline, zero-dependency score keeper for your favorite card games.

Card Keeper is a static, vanilla-JavaScript web app (built with native ES modules — **no framework, no build step**) that keeps score for card games. Open `index.html`, pick a game, add your players, and start tracking rounds. Everything is saved to your browser automatically, works completely offline, and deploys to GitHub Pages with a single push.

---

## ✨ Features

- 🎲 **Multiple games** — six built-in scoring profiles, plus a free-form generic mode.
- 📊 **Per-round scoreboard** — a clean table tracking every player's score, round by round.
- 🏅 **Live standings with medals** — rankings update instantly, with 🥇🥈🥉 for the top three.
- 🎉 **Winner banner with confetti** — celebrate the champion when a game reaches its target.
- 💾 **Offline + autosave** — state persists in `localStorage`; close the tab and pick up right where you left off.
- 📱 **Responsive & mobile-friendly** — designed to work great on phones at the table.
- ⚡ **No build, no dependencies** — runs straight from `index.html`; ships as plain HTML, CSS, and JS.

---

## 🎮 Supported games

| Game           | Emoji | Who wins      | Target |
| -------------- | :---: | ------------- | -----: |
| Any Card Game  | 🃏    | Free-form     |   —    |
| Hearts         | ♥️    | Lowest score  |   100  |
| Golf           | ⛳    | Lowest score  |   —    |
| Spades         | ♠️    | Highest score |   500  |
| Rummy          | 🀄    | Lowest score  |   100  |
| Uno            | 🔴    | Highest score |   500  |

---

## 🚀 Getting started

Card Keeper is a fully static app, but because it uses native ES modules it must be served over **HTTP** (opening the file directly with `file://` won't load the modules). Spin up any local static server:

```bash
# Using Node (no install needed)
npx serve

# …or with Python 3
python -m http.server 8000
```

Then open the printed URL (e.g. `http://localhost:3000` or `http://localhost:8000`) in your browser and start scoring. 🎉

To run the test suite:

```bash
npm test
```

> **Deploying:** push to GitHub and enable GitHub Pages for the repository — no build configuration required.

---

## 🧱 Architecture

Card Keeper is built from small, focused **micro-modules** — every file stays **under 400 lines**. The app follows a simple unidirectional data flow:

```
store → reducer → subscribe → main.js re-renders pure (state, ctx) => HTMLElement views
```

- **`store.js`** holds the single source of truth and notifies subscribers on change.
- **`actions.js`** is a pure reducer describing every state transition and the state shape.
- **`main.js`** subscribes to the store and, on each change, rebuilds the UI by calling pure view functions of the form `(state, ctx) => HTMLElement`.
- **`ctx`** carries shared helpers and the dispatch function down into the views.

### Directory tree

```
card-keeper/
├── index.html                  # App shell + module entry point
├── css/
│   ├── reset.css               # Normalize / reset
│   ├── theme.css               # Colors, tokens, typography
│   ├── layout.css              # Page structure & grid
│   ├── components.css          # Buttons, tables, cards
│   └── animations.css          # Confetti & transitions
└── js/
    ├── main.js                 # Wires store + ctx + render loop
    ├── utils/
    │   ├── dom.js              # el() element builder
    │   ├── id.js               # Unique id generation
    │   └── format.js           # Number / label formatting
    ├── state/
    │   ├── store.js            # Subscribable store
    │   ├── actions.js          # Reducer + state shape
    │   └── persistence.js      # localStorage load/save
    ├── models/
    │   └── scoring.js          # Standings, winner & ranking logic
    ├── games/
    │   ├── index.js            # Game registry
    │   ├── registry.js         # Registry helpers / lookup
    │   ├── generic.js          # Any Card Game (free-form)
    │   ├── hearts.js
    │   ├── golf.js
    │   ├── spades.js
    │   ├── rummy.js
    │   └── uno.js
    └── ui/
        ├── header.js
        ├── gameSelector.js
        ├── playerSetup.js
        ├── roundEntry.js
        ├── controls.js
        ├── scoreboard.js
        ├── standings.js
        └── winnerBanner.js
```

---

## ➕ Adding a new game

Each game is a small pluggable module that implements a single definition interface. To add one:

1. **Copy** `js/games/generic.js` to a new file (e.g. `js/games/pinochle.js`).
2. **Fill in the definition interface:**

   ```js
   export default {
     id: 'pinochle',        // unique slug
     name: 'Pinochle',      // display name
     emoji: '🎴',           // shown in the game selector
     blurb: 'Trick-taking with melds.',
     minPlayers: 2,
     maxPlayers: 4,
     objective: 'high',     // 'low' | 'high'
     targetScore: 1500,     // score that ends the game (or null)
     hint: 'Enter each player's round total.',
     validate(scoreMap, players) {
       // return null if valid, or an error string
       return null;
     },
   };
   ```

3. **Register it** in `js/games/index.js`:

   ```js
   import pinochle from './pinochle.js';
   // add `pinochle` to the exported registry
   ```

That's it — the new game appears in the selector automatically, and the scoring engine handles standings and the winner using `objective` and `targetScore`.

---

## 🧪 Tests

Tests run on the **Node.js built-in test runner** — no dependencies, no test framework to install:

```bash
npm test
```

---

## 📄 License

[MIT](LICENSE) — free to use, modify, and share. Have fun keeping score! 🃏
