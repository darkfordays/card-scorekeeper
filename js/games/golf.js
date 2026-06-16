// golf.js — Golf card game. Lowest total wins.
// Copy generic.js to add a new game (see registry.js for the full interface).

/** @type {import('./registry.js')} game definition */
const golf = {
  id: 'golf',
  name: 'Golf',
  emoji: '⛳',
  blurb: 'Make the lowest hand each deal — like golf, the lowest score wins.',
  minPlayers: 2,
  maxPlayers: 8,
  objective: 'low',
  targetScore: 100,
  hint:
    'Lowest score wins. Enter this deal’s points for each player ' +
    '(the value of their face-up cards). Negative scores are allowed.',

  validate(scoreMap, players) {
    for (const p of players) {
      const raw = scoreMap[p.id];
      if (raw === '' || raw == null || Number.isNaN(Number(raw))) {
        return { ok: false, message: `Enter a number for ${p.name}.` };
      }
    }
    // Negatives are allowed; only empty/NaN entries are rejected.
    return { ok: true };
  },
};

export default golf;
