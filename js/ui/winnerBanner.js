// winnerBanner.js — celebration card shown when a game is finished.
// Pure view: (state, ctx) => HTMLElement. Returns a fresh element every call.

import { el } from '../utils/dom.js';
import { leaders } from '../models/scoring.js';

const CONFETTI_PIECES = 14;

/**
 * Winner celebration banner. Renders nothing visible until the game is
 * finished and there is at least one leader (defensive — main.js also gates).
 * @param {object} state - read-only app state.
 * @param {object} ctx - { dispatch, actions, game, games }.
 * @returns {HTMLElement} a fresh element.
 */
export function WinnerBanner(state, ctx) {
  const winners = leaders(state, ctx.game.objective);

  if (!state.finished || winners.length === 0) {
    return el('div');
  }

  const isTie = winners.length > 1;
  const names = winners.map((w) => w.name).join(' & ');
  const total = winners[0].total;
  const sub = isTie ? `It's a tie at ${total}!` : `Final score: ${total}`;

  const confetti = el(
    'div',
    { class: 'winner__confetti', 'aria-hidden': 'true' },
    Array.from({ length: CONFETTI_PIECES }, () => el('span')),
  );

  return el(
    'section',
    { class: 'winner', role: 'status', 'aria-live': 'polite' },
    confetti,
    el('div', { class: 'winner__crown', 'aria-hidden': 'true' }, '👑'),
    el('h2', { class: 'winner__name' }, names),
    el('p', { class: 'winner__sub' }, sub),
    el(
      'div',
      { class: 'winner__actions' },
      el(
        'button',
        {
          class: 'btn btn--primary',
          type: 'button',
          onClick: () => ctx.dispatch(ctx.actions.newGame()),
        },
        'Play again',
      ),
    ),
  );
}
