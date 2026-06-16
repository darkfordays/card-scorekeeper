// generic.js — the reference game. Any card game: just type a number per player each round.
// Copy this shape to add a new game (see registry.js for the full interface).

/** @type {import('./registry.js')} game definition */
const generic = {
  id: 'generic',
  name: 'Any Card Game',
  emoji: '🃏',
  blurb: 'Free-form score keeping for any game — just enter points each round.',
  minPlayers: 2,
  maxPlayers: 12,
  objective: 'high',
  targetScore: null,
  hint: 'Enter each player’s points for this round. Negative numbers are allowed.',

  validate(scoreMap, players) {
    for (const p of players) {
      const v = scoreMap[p.id];
      if (v === '' || v == null || Number.isNaN(Number(v))) {
        return { ok: false, message: `Enter a number for ${p.name}.` };
      }
    }
    return { ok: true };
  },
};

export default generic;
