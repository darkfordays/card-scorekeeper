// gameSelector.js — game picker grid. Pure (state, ctx) => HTMLElement.
// main.js re-renders the whole app on every state change, so this returns a
// FRESH element each call and never subscribes to the store.

import { el } from '../utils/dom.js';

/**
 * Build a single game tile (a real <button> for keyboard/a11y).
 * @param {object} def   - a game definition from ctx.games
 * @param {boolean} active - whether this is the currently selected game
 * @param {(id: string) => void} onPick - called with def.id on click
 */
function GameCard(def, active, onPick) {
  const objectiveText =
    def.objective === 'low' ? 'low score wins' : 'high score wins';
  const meta =
    `${def.minPlayers}–${def.maxPlayers} players · ${objectiveText}` +
    (def.targetScore ? ` · to ${def.targetScore}` : '');

  return el(
    'button',
    {
      type: 'button',
      class: 'game-card' + (active ? ' game-card--active' : ''),
      'aria-pressed': active ? 'true' : 'false',
      onClick: () => onPick(def.id),
    },
    el('span', { class: 'game-card__emoji', 'aria-hidden': 'true' }, def.emoji),
    el('span', { class: 'game-card__name' }, def.name),
    el('span', { class: 'game-card__blurb' }, def.blurb),
    el('span', { class: 'game-card__meta' }, meta),
  );
}

/**
 * GameSelector view.
 * @param {object} state - read-only app state ({ gameId, ... })
 * @param {object} ctx   - { dispatch, actions, game, games }
 * @returns {HTMLElement} a fresh <section class="game-select">
 */
export function GameSelector(state, ctx) {
  const onPick = (id) => ctx.dispatch(ctx.actions.setGame(id));

  const tiles = ctx.games.map((def) =>
    GameCard(def, def.id === state.gameId, onPick),
  );

  return el(
    'section',
    { class: 'game-select' },
    el('h2', { class: 'game-select__title' }, 'Choose a game'),
    el('div', { class: 'game-select__grid', role: 'group' }, tiles),
  );
}
