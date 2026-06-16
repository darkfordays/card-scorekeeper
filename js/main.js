// main.js — bootstrap: wire the store, build ctx, and re-render pure views on every change.
import { createStore } from './state/store.js';
import { reducer, actions, initialState } from './state/actions.js';
import { load, persist } from './state/persistence.js';
import { getGame, allGames } from './games/index.js';

import { el, mount } from './utils/dom.js';
import { Header } from './ui/header.js';
import { GameSelector } from './ui/gameSelector.js';
import { PlayerSetup } from './ui/playerSetup.js';
import { RoundEntry } from './ui/roundEntry.js';
import { Controls } from './ui/controls.js';
import { Scoreboard } from './ui/scoreboard.js';
import { Standings } from './ui/standings.js';
import { WinnerBanner } from './ui/winnerBanner.js';

// --- store -------------------------------------------------------------
const saved = load();
const store = createStore(reducer, saved ? { ...initialState, ...saved } : initialState);
persist(store);

// --- context handed to every view --------------------------------------
function buildCtx(state) {
  return {
    dispatch: (action) => store.dispatch(action),
    actions,
    game: getGame(state.gameId),
    games: allGames(),
  };
}

// --- render ------------------------------------------------------------
const root = document.getElementById('app');
root.classList.add('app');

function render(state) {
  const ctx = buildCtx(state);
  const views = [Header(state, ctx)];

  if (state.finished) {
    views.push(
      WinnerBanner(state, ctx),
      Scoreboard(state, ctx),
      Standings(state, ctx),
      Controls(state, ctx)
    );
  } else {
    views.push(
      GameSelector(state, ctx),
      PlayerSetup(state, ctx),
      RoundEntry(state, ctx),
      Standings(state, ctx),
      Scoreboard(state, ctx),
      Controls(state, ctx)
    );
  }

  mount(root, el('div', { class: 'container stack' }, views));
}

store.subscribe(render);
render(store.getState());
