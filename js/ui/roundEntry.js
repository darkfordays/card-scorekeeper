// roundEntry.js — enter scores for the next round. Pure (state, ctx) => HTMLElement.
// main.js re-renders the whole app on every state change, so this returns a FRESH
// element each call and never subscribes to the store. CRITICAL: we never dispatch
// on keystroke (that would re-render mid-typing and lose focus) — in-progress values
// live in the local `draft` closure object and we only dispatch on the submit click.

import { el } from '../utils/dom.js';

/**
 * RoundEntry view.
 * @param {object} state - read-only app state ({ players, rounds, ... })
 * @param {object} ctx   - { dispatch, actions, game, games }
 * @returns {HTMLElement} a fresh <section class="round-entry"> (or .empty)
 */
export function RoundEntry(state, ctx) {
  const { players, rounds } = state;
  const { game } = ctx;

  // Not enough players to score yet — show an empty-state placeholder.
  if (players.length < game.minPlayers) {
    return el(
      'div',
      { class: 'empty' },
      el('div', { class: 'empty__icon' }, '👥'),
      el(
        'div',
        { class: 'empty__text' },
        `Add at least ${game.minPlayers} players to start scoring.`,
      ),
    );
  }

  // Local, per-render scratch space for in-progress (raw string) values. Mutated
  // by onInput WITHOUT dispatching, so typing never triggers a re-render.
  const draft = {};

  // The error element is captured so the submit handler can write into it.
  const errorEl = el('div', { class: 'round-entry__error' });

  const columns = players.map((player) => {
    const input = el('input', {
      class: 'round-entry__input',
      type: 'number',
      inputmode: 'numeric',
      'aria-label': `Score for ${player.name}`,
      onInput: (e) => {
        // Store the RAW string so the game's validate can detect empty/NaN.
        draft[player.id] = e.currentTarget.value;
      },
    });

    return el(
      'div',
      { class: 'round-entry__player' },
      el('label', { class: 'round-entry__label' }, player.name),
      input,
    );
  });

  const submit = () => {
    // Build the raw draft map (strings, possibly undefined) for validation.
    const rawMap = {};
    for (const player of players) {
      rawMap[player.id] = draft[player.id];
    }

    const result = game.validate(rawMap, players);
    if (!result.ok) {
      errorEl.textContent = result.message;
      return;
    }

    // Validation passed — convert to numbers and dispatch.
    const numericMap = {};
    for (const player of players) {
      numericMap[player.id] = Number(draft[player.id]);
    }
    ctx.dispatch(ctx.actions.addRound(numericMap));
  };

  const addBtn = el(
    'button',
    {
      type: 'button',
      class: 'btn btn--primary',
      onClick: submit,
    },
    'Add Round',
  );

  return el(
    'section',
    { class: 'round-entry' },
    el('h2', { class: 'round-entry__title' }, `Add round #${rounds.length + 1}`),
    el('div', { class: 'round-entry__grid' }, columns),
    el('p', { class: 'round-entry__hint' }, game.hint),
    errorEl,
    el('div', { class: 'round-entry__actions' }, addBtn),
  );
}
