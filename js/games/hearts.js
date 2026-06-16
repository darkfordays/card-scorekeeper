// hearts.js — Hearts trick-taking game. Lowest total wins.
// Copy generic.js to add a new game (see registry.js for the full interface).

/** @type {import('./registry.js')} game definition */
const hearts = {
  id: 'hearts',
  name: 'Hearts',
  emoji: '♥',
  blurb: 'Avoid hearts and the Queen of Spades — the lowest score wins.',
  minPlayers: 3,
  maxPlayers: 6,
  objective: 'low',
  targetScore: 100,
  hint:
    'Each hand deals 26 points: 13 hearts (1 each) + Q♠ (13). Enter the points ' +
    'each player took this hand. Shooting the moon = 26 to everyone else (or 0 to you).',

  validate(scoreMap, players) {
    for (const p of players) {
      const raw = scoreMap[p.id];
      if (raw === '' || raw == null) {
        return { ok: false, message: `Enter a number for ${p.name}.` };
      }
      const v = Number(raw);
      if (Number.isNaN(v)) {
        return { ok: false, message: `Enter a number for ${p.name}.` };
      }
      if (v < 0) {
        return { ok: false, message: `${p.name}: points can’t be negative.` };
      }
      if (v > 26) {
        return { ok: false, message: `${p.name}: a hand is at most 26 points.` };
      }
    }
    // House rules vary, so the per-hand sum is not hard-enforced (lenient).
    return { ok: true };
  },
};

export default hearts;
