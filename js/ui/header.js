// header.js — top brand bar. Pure view: (state, ctx) => HTMLElement.
// Renders on the dark felt; CSS uses light ink for contrast.

import { el } from '../utils/dom.js';

/**
 * App header showing the brand, the active game, and a live round count.
 * @param {object} state - read-only app state.
 * @param {object} ctx - { dispatch, actions, game, games }.
 * @returns {HTMLElement} a fresh <header> element.
 */
export function Header(state, ctx) {
  const game = ctx.game;
  const roundCount = state.rounds.length;
  const roundLabel = `${roundCount} round${roundCount === 1 ? '' : 's'}`;

  return el(
    'header',
    { class: 'header' },
    el(
      'div',
      { class: 'header__brand' },
      el('span', { class: 'header__logo', 'aria-hidden': 'true' }, '🃏'),
      el(
        'div',
        { class: 'header__titles' },
        el('h1', { class: 'header__title' }, 'Card Keeper'),
        el(
          'p',
          { class: 'header__subtitle' },
          el('span', { class: 'header__game' }, `${game.emoji} ${game.name}`),
        ),
      ),
    ),
    el(
      'span',
      {
        class: 'header__rounds',
        role: 'status',
        'aria-label': roundLabel,
      },
      roundLabel,
    ),
  );
}
