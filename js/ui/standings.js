// standings.js — ranked leaderboard with medals for the top three.

import { el } from '../utils/dom.js';
import { standings } from '../models/scoring.js';
import { ordinal } from '../utils/format.js';

const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' };

/**
 * Standings view. Pure function: returns a fresh element on every call.
 * @param {object} state - read-only app state
 * @param {object} ctx - { dispatch, actions, game, games }
 * @returns {HTMLElement}
 */
export function Standings(state, ctx) {
  // Hidden when there is nothing meaningful to rank yet.
  if (state.rounds.length === 0 || state.players.length === 0) {
    return el('div');
  }

  const rows = standings(state, ctx.game.objective);

  const list = el(
    'div',
    { class: 'standings__list', role: 'list' },
    rows.map(Standee)
  );

  return el(
    'section',
    { class: 'standings' },
    el('h2', { class: 'standings__title' }, 'Standings'),
    list
  );
}

function Standee(row) {
  const cls = 'standee' + (row.rank === 1 ? ' standee--leader' : '');

  return el(
    'div',
    { class: cls, role: 'listitem' },
    RankBadge(row.rank),
    el('span', { class: 'standee__name' }, row.name),
    el('span', { class: 'standee__total' }, row.total)
  );
}

function RankBadge(rank) {
  const medal = MEDALS[rank];
  if (medal) {
    return el('span', { class: 'standee__medal', 'aria-label': ordinal(rank) }, medal);
  }
  return el('span', { class: 'standee__rank' }, ordinal(rank));
}
