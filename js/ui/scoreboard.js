// scoreboard.js — round-by-round score table with running totals and leader highlight.

import { el } from '../utils/dom.js';
import { computeTotals } from '../models/scoring.js';
import { signed } from '../utils/format.js';

/**
 * Scoreboard view. Pure function: returns a fresh element on every call.
 * @param {object} state - read-only app state
 * @param {object} ctx - { dispatch, actions, game, games }
 * @returns {HTMLElement}
 */
export function Scoreboard(state, ctx) {
  const { players, rounds } = state;

  const title = el('h2', { class: 'scoreboard__title' }, 'Scoreboard');

  // No players or no rounds -> show the empty state.
  if (players.length === 0 || rounds.length === 0) {
    return el('section', { class: 'scoreboard' }, title, EmptyState());
  }

  const totals = computeTotals(state);
  const leaderTotal = bestTotal(totals, players, ctx.game.objective);

  const table = el(
    'table',
    { class: 'scoreboard__table' },
    Head(players),
    Body(rounds, players, ctx),
    Foot(players, totals, leaderTotal)
  );

  const scroll = el('div', { class: 'scoreboard__scroll' }, table);
  return el('section', { class: 'scoreboard' }, title, scroll);
}

/** Best (leading) total: min for 'low' objective, max otherwise. */
function bestTotal(totals, players, objective) {
  const values = players.map((p) => totals[p.id] ?? 0);
  return objective === 'low' ? Math.min(...values) : Math.max(...values);
}

function EmptyState() {
  return el(
    'div',
    { class: 'empty' },
    el('div', { class: 'empty__icon', 'aria-hidden': true }, '🃏'),
    el('div', { class: 'empty__text' }, 'No rounds yet — add your first round below.')
  );
}

function Head(players) {
  return el(
    'thead',
    { class: 'scoreboard__head' },
    el(
      'tr',
      {},
      el('th', { class: 'scoreboard__rlabel', scope: 'col' }, 'Round'),
      players.map((p) => el('th', { class: 'scoreboard__cell', scope: 'col' }, p.name))
    )
  );
}

function Body(rounds, players, ctx) {
  return el(
    'tbody',
    {},
    rounds.map((round, i) => Row(round, i, players, ctx))
  );
}

function Row(round, i, players, ctx) {
  const label = `R${i + 1}`;
  const del = el(
    'button',
    {
      type: 'button',
      class: 'scoreboard__delete',
      'aria-label': `Delete round ${i + 1}`,
      title: `Delete round ${i + 1}`,
      onClick: () => ctx.dispatch(ctx.actions.deleteRound(round.id)),
    },
    '×'
  );

  const rlabel = el('th', { class: 'scoreboard__rlabel', scope: 'row' }, label, del);

  const cells = players.map((p) =>
    el('td', { class: 'scoreboard__cell' }, signed(round.scores[p.id] ?? 0))
  );

  return el('tr', { class: 'scoreboard__row' }, rlabel, cells);
}

function Foot(players, totals, leaderTotal) {
  const cells = players.map((p) => {
    const value = totals[p.id] ?? 0;
    const isLeader = value === leaderTotal;
    const cls = 'scoreboard__total' + (isLeader ? ' scoreboard__leader' : '');
    return el('td', { class: cls }, value);
  });

  const row = el(
    'tr',
    { class: 'scoreboard__total-row' },
    el('th', { class: 'scoreboard__rlabel', scope: 'row' }, 'Total'),
    cells
  );

  return el('tfoot', {}, row);
}
