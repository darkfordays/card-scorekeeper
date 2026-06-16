// playerSetup.js — manage the roster of players. Pure (state, ctx) => HTMLElement.
// main.js re-renders the whole app on every state change, so this returns a
// FRESH element each call and never subscribes to the store. We never dispatch
// on keystroke (that would re-render mid-typing and lose focus) — instead we
// read input.value on blur / Enter / button click.

import { el } from '../utils/dom.js';

/**
 * One player row: editable name + remove button.
 * @param {{id: string, name: string}} player
 * @param {object} ctx
 */
function PlayerChip(player, ctx) {
  const commitRename = (input) => {
    const value = input.value.trim();
    // Only dispatch when the name actually changed and isn't empty.
    if (value && value !== player.name) {
      ctx.dispatch(ctx.actions.renamePlayer(player.id, value));
    } else {
      // Revert visual to canonical name (no state change needed).
      input.value = player.name;
    }
  };

  const nameInput = el('input', {
    class: 'player-chip__name',
    type: 'text',
    value: player.name,
    'aria-label': `Name for ${player.name}`,
    onBlur: (e) => commitRename(e.currentTarget),
    onKeydown: (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.currentTarget.blur(); // triggers commitRename via onBlur
      }
    },
  });

  const removeBtn = el(
    'button',
    {
      type: 'button',
      class: 'player-chip__remove',
      'aria-label': `Remove ${player.name}`,
      onClick: () => ctx.dispatch(ctx.actions.removePlayer(player.id)),
    },
    '×',
  );

  return el('li', { class: 'player-chip' }, nameInput, removeBtn);
}

/**
 * The "add a player" row. Reads its value on click / Enter, never per keystroke.
 * @param {boolean} disabled - true when max players reached
 * @param {object} ctx
 */
function PlayerAdd(disabled, ctx) {
  const submit = () => {
    if (disabled) return;
    const value = input.value.trim();
    if (value) {
      ctx.dispatch(ctx.actions.addPlayer(value));
      // No need to clear input.value — the re-render replaces this element.
    }
  };

  const input = el('input', {
    class: 'player-add__input',
    type: 'text',
    placeholder: 'Add a player…',
    'aria-label': 'New player name',
    disabled: disabled || null,
    onKeydown: (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submit();
      }
    },
  });

  const addBtn = el(
    'button',
    {
      type: 'button',
      class: 'btn btn--primary',
      disabled: disabled || null,
      onClick: submit,
    },
    'Add',
  );

  return el('div', { class: 'player-add' }, input, addBtn);
}

/**
 * PlayerSetup view.
 * @param {object} state - read-only app state ({ players, ... })
 * @param {object} ctx   - { dispatch, actions, game, games }
 * @returns {HTMLElement} a fresh <section class="players">
 */
export function PlayerSetup(state, ctx) {
  const { players } = state;
  const { minPlayers, maxPlayers } = ctx.game;
  const atMax = players.length >= maxPlayers;

  const chips = players.map((p) => PlayerChip(p, ctx));

  return el(
    'section',
    { class: 'players' },
    el(
      'h2',
      { class: 'players__title' },
      'Players ',
      el('span', { class: 'muted' }, `(${players.length})`),
    ),
    el('ul', { class: 'players__list' }, chips),
    PlayerAdd(atMax, ctx),
    atMax && el('p', { class: 'muted' }, 'Max players reached'),
    el(
      'p',
      { class: 'muted' },
      `Needs ${minPlayers}–${maxPlayers} players`,
    ),
  );
}
