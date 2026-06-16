// scoring.js — pure derivations over state. No DOM, no store; easy to unit-test.

/**
 * Sum each player's scores across all rounds.
 * @returns {{ [playerId: string]: number }}
 */
export function computeTotals(state) {
  const totals = {};
  for (const p of state.players) totals[p.id] = 0;
  for (const round of state.rounds) {
    for (const [pid, val] of Object.entries(round.scores)) {
      if (pid in totals) totals[pid] += Number(val) || 0;
    }
  }
  return totals;
}

/**
 * Ranked standings. `objective` is 'low' (lowest total wins) or 'high'.
 * @returns {Array<{ id, name, total, rank }>} sorted best-first, with ties sharing a rank.
 */
export function standings(state, objective = 'high') {
  const totals = computeTotals(state);
  const rows = state.players.map((p) => ({ id: p.id, name: p.name, total: totals[p.id] }));
  rows.sort((a, b) => (objective === 'low' ? a.total - b.total : b.total - a.total));

  let rank = 0;
  let prev = null;
  rows.forEach((row, i) => {
    if (prev === null || row.total !== prev) rank = i + 1;
    row.rank = rank;
    prev = row.total;
  });
  return rows;
}

/**
 * The current leader(s). Returns [] if there are no rounds yet or no players.
 * @returns {Array<{ id, name, total, rank }>} all players tied at rank 1.
 */
export function leaders(state, objective = 'high') {
  if (!state.players.length || !state.rounds.length) return [];
  const ranked = standings(state, objective);
  return ranked.filter((r) => r.rank === 1);
}

/** Has any player hit/passed the target score? */
export function reachedTarget(state, targetScore) {
  if (!targetScore) return false;
  const totals = computeTotals(state);
  return Object.values(totals).some((t) => t >= targetScore);
}
