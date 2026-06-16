// controls.js — game-level action buttons (finish / clear / new game).
// Pure (state, ctx) => HTMLElement. main.js re-renders the whole app on every state
// change, so this returns a FRESH element each call and never subscribes. These are
// click-only actions, so dispatching here is safe (no in-progress input to lose).

import { el } from '../utils/dom.js';

/**
 * Controls view.
 * @param {object} state - read-only app state ({ players, rounds, ... })
 * @param {object} ctx   - { dispatch, actions, game, games }
 * @returns {HTMLElement} a fresh <section class="controls"> (or empty <div>)
 */
export function Controls(state, ctx) {
  const { players, rounds } = state;
  const hasRounds = rounds.length > 0;

  // Nothing meaningful to show until there's at least one player or round.
  if (players.length === 0 && !hasRounds) {
    return el('div');
  }

  // "Finish game" — only when there is at least one round to finish.
  const finishBtn =
    hasRounds &&
    el(
      'button',
      {
        type: 'button',
        class: 'btn btn--gold',
        onClick: () => ctx.dispatch(ctx.actions.finish()),
      },
      'Finish game',
    );

  // "Clear scores" — only when there are rounds to clear.
  const clearBtn =
    hasRounds &&
    el(
      'button',
      {
        type: 'button',
        class: 'btn btn--ghost',
        onClick: () => {
          if (window.confirm('Clear all rounds?')) {
            ctx.dispatch(ctx.actions.resetScores());
          }
        },
      },
      'Clear scores',
    );

  // "New game" — always available (clears players and scores).
  const newGameBtn = el(
    'button',
    {
      type: 'button',
      class: 'btn btn--danger',
      onClick: () => {
        if (
          window.confirm('Start a new game? This clears players and scores.')
        ) {
          ctx.dispatch(ctx.actions.newGame());
        }
      },
    },
    'New game',
  );

  return el(
    'section',
    { class: 'controls' },
    el('div', { class: 'controls__bar' }, finishBtn, clearBtn, newGameBtn),
  );
}
